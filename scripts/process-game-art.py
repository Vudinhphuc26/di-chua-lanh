#!/usr/bin/env python3
"""
Deterministic game art processor for Di Chua Lanh (M's Farm style).
- Normalizes 3 backdrops to 1920x1080 JPEG (quality 92)
- Slices suitcase & item sprite sheets into 256x256 RGBA PNGs
- Uses border flood-fill + interior high-sat magenta hole keying + 2px edge despill
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image


TARGET_BACKDROP_SIZE = (1920, 1080)
TARGET_PROP_SIZE = 256
INNER_PROP_MAX = 224
INK_RGB = np.array([74.0, 40.0, 29.0], dtype=np.float32)  # #4a281d M's Farm chocolate ink


def rgb_to_hsv_np(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Vectorized RGB (0..255 float32) -> H (0..360), S (0..1), V (0..1)."""
    r = rgb[..., 0] / 255.0
    g = rgb[..., 1] / 255.0
    b = rgb[..., 2] / 255.0
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin

    h = np.zeros_like(cmax)
    mask = delta > 1e-5

    rm = mask & (cmax == r)
    gm = mask & (cmax == g)
    bm = mask & (cmax == b)

    h[rm] = 60.0 * (((g[rm] - b[rm]) / delta[rm]) % 6.0)
    h[gm] = 60.0 * (((b[gm] - r[gm]) / delta[gm]) + 2.0)
    h[bm] = 60.0 * (((r[bm] - g[bm]) / delta[bm]) + 4.0)

    s = np.where(cmax > 1e-5, delta / np.maximum(cmax, 1e-5), 0.0)
    v = cmax
    return h, s, v


def normalize_backdrop(src_path: Path, dst_path: Path) -> None:
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        target_ratio = TARGET_BACKDROP_SIZE[0] / TARGET_BACKDROP_SIZE[1]
        cur_ratio = w / h

        if abs(cur_ratio - target_ratio) > 0.005:
            if cur_ratio > target_ratio:
                new_w = int(round(h * target_ratio))
                left = (w - new_w) // 2
                im = im.crop((left, 0, left + new_w, h))
            else:
                new_h = int(round(w / target_ratio))
                top = (h - new_h) // 2
                im = im.crop((0, top, w, top + new_h))

        im = im.resize(TARGET_BACKDROP_SIZE, Image.Resampling.LANCZOS)
        im.save(dst_path, format="JPEG", quality=92, optimize=True, progressive=True)
    print(f"[backdrop] {src_path.name} -> {dst_path} ({TARGET_BACKDROP_SIZE[0]}x{TARGET_BACKDROP_SIZE[1]})")


def extract_clean_sprite(cell_im: Image.Image) -> Image.Image:
    rgb = np.array(cell_im.convert("RGB"), dtype=np.float32)
    h_img, w_img, _ = rgb.shape
    hue, sat, val = rgb_to_hsv_np(rgb)

    # Sample border median color for adaptive magenta distance
    border_pixels = np.concatenate([rgb[0, :], rgb[-1, :], rgb[:, 0], rgb[:, -1]], axis=0)
    bg_rgb = np.median(border_pixels, axis=0)

    # Broad magenta mask for outer border flood fill
    dist_bg = np.linalg.norm(rgb - bg_rgb, axis=-1)
    is_magenta_band = (hue >= 272.0) & (hue <= 332.0) & (sat >= 0.25) & (val >= 0.35)
    outer_candidate = is_magenta_band | (dist_bg <= 65.0)

    bg_mask = np.zeros((h_img, w_img), dtype=bool)
    queue: deque[tuple[int, int]] = deque()

    for x in range(w_img):
        for y in (0, h_img - 1):
            if outer_candidate[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                queue.append((y, x))
    for y in range(h_img):
        for x in (0, w_img - 1):
            if outer_candidate[y, x] and not bg_mask[y, x]:
                bg_mask[y, x] = True
                queue.append((y, x))

    while queue:
        cy, cx = queue.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h_img and 0 <= nx < w_img and not bg_mask[ny, nx]:
                if outer_candidate[ny, nx]:
                    bg_mask[ny, nx] = True
                    queue.append((ny, nx))

    # Interior enclosed holes (scissors loops, handle arch, buckles) — strict pure magenta only
    interior_magenta = (hue >= 282.0) & (hue <= 324.0) & (sat >= 0.52) & (val >= 0.55)
    bg_mask = bg_mask | interior_magenta

    # Smooth transition & anti-halo fringe decontamination in a 2px band around bg_mask
    fg_mask = ~bg_mask
    alpha = np.where(fg_mask, 255.0, 0.0)

    # Identify 1px & 2px boundary pixels touching background
    padded_bg = np.pad(bg_mask, 1, mode="constant", constant_values=True)
    touches_bg_1 = fg_mask & (
        padded_bg[:-2, 1:-1] | padded_bg[2:, 1:-1] | padded_bg[1:-1, :-2] | padded_bg[1:-1, 2:] |
        padded_bg[:-2, :-2] | padded_bg[:-2, 2:] | padded_bg[2:, :-2] | padded_bg[2:, 2:]
    )

    padded_t1 = np.pad(touches_bg_1 | bg_mask, 1, mode="constant", constant_values=True)
    touches_bg_2 = fg_mask & (~touches_bg_1) & (
        padded_t1[:-2, 1:-1] | padded_t1[2:, 1:-1] | padded_t1[1:-1, :-2] | padded_t1[1:-1, 2:]
    )

    # Compute magenta spill strength: high R & B vs low G
    magenta_spill = np.clip((np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]) / 120.0, 0.0, 1.0)

    # Replace magenta tint in edge fringe with dark chocolate outline (#4a281d) and taper alpha if very pink
    fringe_1 = touches_bg_1 & (magenta_spill > 0.08)
    blend_1 = np.clip(magenta_spill * 1.4, 0.0, 1.0)[..., None]
    rgb[fringe_1] = rgb[fringe_1] * (1.0 - blend_1[fringe_1]) + INK_RGB * blend_1[fringe_1]
    alpha[fringe_1] = np.where(magenta_spill[fringe_1] > 0.52, 95.0, 215.0)

    fringe_2 = touches_bg_2 & (magenta_spill > 0.12)
    blend_2 = np.clip(magenta_spill * 0.9, 0.0, 0.85)[..., None]
    rgb[fringe_2] = rgb[fringe_2] * (1.0 - blend_2[fringe_2]) + INK_RGB * blend_2[fringe_2]

    # Clamp zero-alpha RGB cleanly to 0
    rgb[alpha <= 0.5] = 0.0
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 255)]).astype(np.uint8)
    out = Image.fromarray(rgba, mode="RGBA")

    # Tight crop to opaque content
    alpha_channel = rgba[..., 3]
    ys, xs = np.where(alpha_channel > 20)
    if len(xs) == 0 or len(ys) == 0:
        raise RuntimeError("Extracted sprite is empty after chroma-keying!")

    pad = 4
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(w_img, int(xs.max()) + 1 + pad)
    y1 = min(h_img, int(ys.max()) + 1 + pad)
    cropped = out.crop((x0, y0, x1, y1))

    cw, ch = cropped.size
    scale = min(INNER_PROP_MAX / cw, INNER_PROP_MAX / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (TARGET_PROP_SIZE, TARGET_PROP_SIZE), (0, 0, 0, 0))
    ox = (TARGET_PROP_SIZE - nw) // 2
    oy = (TARGET_PROP_SIZE - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def slice_grid_sheet(src_path: Path, cols: int, rows: int, names: list[str], out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        cell_w = w / cols
        cell_h = h / rows

        idx = 0
        for r in range(rows):
            for c in range(cols):
                if idx >= len(names):
                    break
                x0 = int(round(c * cell_w))
                y0 = int(round(r * cell_h))
                x1 = int(round((c + 1) * cell_w))
                y1 = int(round((r + 1) * cell_h))
                cell = im.crop((x0, y0, x1, y1))
                sprite = extract_clean_sprite(cell)
                dst = out_dir / f"{names[idx]}.png"
                sprite.save(dst, format="PNG", optimize=True)
                print(f"[prop] {names[idx]} -> {dst} (256x256 RGBA)")
                idx += 1


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--home-bg", type=Path, required=True)
    parser.add_argument("--airport-bg", type=Path, required=True)
    parser.add_argument("--bridge-bg", type=Path, required=True)
    parser.add_argument("--suitcases-sheet", type=Path, required=True)
    parser.add_argument("--items-a-sheet", type=Path, required=True)
    parser.add_argument("--items-b-sheet", type=Path, required=True)
    parser.add_argument("--out-dir", type=Path, default=Path("apps/web/public/assets"))
    args = parser.parse_args()

    backdrops_dir = args.out_dir / "backdrops"
    props_dir = args.out_dir / "props"

    normalize_backdrop(args.home_bg, backdrops_dir / "bg_home_hanoi.jpg")
    normalize_backdrop(args.airport_bg, backdrops_dir / "bg_airport_noibai.jpg")
    normalize_backdrop(args.bridge_bg, backdrops_dir / "bg_golden_bridge.jpg")

    slice_grid_sheet(
        args.suitcases_sheet,
        cols=2,
        rows=1,
        names=["prop_suitcase_closed", "prop_suitcase_open"],
        out_dir=props_dir,
    )
    slice_grid_sheet(
        args.items_a_sheet,
        cols=3,
        rows=2,
        names=[
            "item_cccd",
            "item_ao_hoa_chuoi",
            "item_ao_khoac_gio",
            "item_ao_ba_lo",
            "item_ao_len_cuu",
            "item_quan_bo_thung",
        ],
        out_dir=props_dir,
    )
    slice_grid_sheet(
        args.items_b_sheet,
        cols=3,
        rows=2,
        names=[
            "item_kem_chong_nang",
            "item_keo_cat_ga",
            "item_nuoc_mam_500ml",
            "item_sau_rieng_ri6",
            "item_cuc_da_3kg",
            "item_dep_to_ong",
        ],
        out_dir=props_dir,
    )


if __name__ == "__main__":
    main()
