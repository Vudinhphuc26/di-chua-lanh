#!/usr/bin/env python3
"""
Deterministic Chibi Character & NPC Sprite Cutter (35100cfd.jpeg proportions + #582b26 ink).
Outputs RGBA lossless PNGs into apps/web/public/assets/characters/:
- 6 headless Chibi bodies (320x320, neck centered at x=160, y=58..92, feet baseline at y=302):
  body_ao_dai_vn.png, body_denim_overalls.png, body_aloha_beach.png,
  body_hoodie_street.png, body_chill_cafe.png, body_vip_chic.png
- 4 full-body Airport Traveler NPCs (320x380, feet baseline at y=366):
  npc_traveler_1.png .. npc_traveler_4.png
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BRAIN_DIR = Path("/Users/phucvu/.gemini/antigravity/brain/8973a5b4-8b6a-4d75-9f8a-523797fcc3e9")
SHEET_A = BRAIN_DIR / "chibi_bodies_sheet_a_chroma_1795845884610.jpg"
SHEET_B = BRAIN_DIR / "chibi_bodies_sheet_b_chroma_1795845883704.jpg"
NPCS_SHEET = BRAIN_DIR / "airport_npcs_sheet_chroma_1795845885680.jpg"

OUT_DIR = Path("apps/web/public/assets/characters")
SCRATCH_DIR = BRAIN_DIR / "scratch"
INK_RGB = np.array([88.0, 43.0, 38.0], dtype=np.float32)  # #582b26


def rgb_to_hsv_np(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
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
    return h, s, cmax


def key_magenta_rgba(im: Image.Image) -> Image.Image:
    rgb = np.array(im.convert("RGB"), dtype=np.float32)
    hue, sat, val = rgb_to_hsv_np(rgb)
    g_excess = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]

    bg = (hue >= 286.0) & (hue <= 332.0) & (sat >= 0.28) & (val >= 0.38) & (g_excess > 34.0)
    fg = ~bg
    alpha = np.where(fg, 255.0, 0.0)

    p1 = np.pad(bg, 1, mode="constant", constant_values=False)
    t1 = fg & (p1[:-2, 1:-1] | p1[2:, 1:-1] | p1[1:-1, :-2] | p1[1:-1, 2:] | p1[:-2, :-2] | p1[:-2, 2:] | p1[2:, :-2] | p1[2:, 2:])
    p2 = np.pad(bg | t1, 1, mode="constant", constant_values=False)
    t2 = fg & (~t1) & (p2[:-2, 1:-1] | p2[2:, 1:-1] | p2[1:-1, :-2] | p2[1:-1, 2:])

    spill = np.clip(g_excess / 95.0, 0.0, 1.0)
    f1 = t1 & (spill > 0.04)
    b1 = np.clip(spill * 1.65, 0.0, 1.0)[..., None]
    rgb[f1] = rgb[f1] * (1.0 - b1[f1]) + INK_RGB * b1[f1]
    alpha[f1] = np.where(spill[f1] > 0.36, 92.0, 224.0)

    f2 = t2 & (spill > 0.08)
    b2 = np.clip(spill * 1.1, 0.0, 0.9)[..., None]
    rgb[f2] = rgb[f2] * (1.0 - b2[f2]) + INK_RGB * b2[f2]

    rgb[alpha <= 0.5] = 0.0
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 255)]).astype(np.uint8)
    out = Image.fromarray(rgba, mode="RGBA")
    r, g, b, a = out.split()
    sharp_rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=0.8, percent=70, threshold=2))
    sr, sg, sb = sharp_rgb.split()
    return Image.merge("RGBA", (sr, sg, sb, a))


def find_slice_splits(rgba: Image.Image, n_parts: int) -> list[tuple[int, int]]:
    arr = np.array(rgba)[..., 3] > 32
    col_sums = arr.sum(axis=0)
    w = arr.shape[1]
    splits = [0]
    for i in range(1, n_parts):
        center = int(round(w * i / n_parts))
        lo = max(0, center - int(w * 0.08))
        hi = min(w, center + int(w * 0.08))
        split_x = lo + int(np.argmin(col_sums[lo:hi]))
        splits.append(split_x)
    splits.append(w)
    return [(splits[i], splits[i + 1]) for i in range(n_parts)]


def tight_bbox(cell: Image.Image) -> tuple[int, int, int, int]:
    a = np.array(cell)[..., 3] > 48
    ys, xs = np.where(a)
    if len(xs) == 0:
        return (0, 0, cell.width, cell.height)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def normalize_body(cell: Image.Image) -> Image.Image:
    bbox = tight_bbox(cell)
    cropped = cell.crop(bbox)
    cw, ch = cropped.size
    # Trim excess upper neck nub (top 6% if slim neck) or center by top-band centroid (pure neck!)
    ca = np.array(cropped)[..., 3] > 64
    top_band_h = max(6, int(ch * 0.10))
    _, neck_xs = np.where(ca[:top_band_h, :])
    neck_cx = float(neck_xs.mean()) if len(neck_xs) > 0 else cw / 2.0

    # Target chubby 35100cfd.jpeg proportions: height=232, slightly plump width ratio
    target_h = 232
    scale_y = target_h / ch
    target_w = int(round(cw * scale_y * 1.06))
    resized = cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (320, 320), (0, 0, 0, 0))
    scaled_neck_cx = neck_cx * (target_w / cw)
    paste_x = int(round(160 - scaled_neck_cx))
    paste_y = 304 - target_h  # fixed feet baseline at y=304, neck top at y=72!
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas


def normalize_npc(cell: Image.Image) -> Image.Image:
    bbox = tight_bbox(cell)
    cropped = cell.crop(bbox)
    cw, ch = cropped.size
    target_h = 336
    scale = target_h / ch
    target_w = int(round(cw * scale))
    if target_w > 296:
        scale = 296 / cw
        target_w = 296
        target_h = int(round(ch * scale))
    resized = cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (320, 380), (0, 0, 0, 0))
    paste_x = (320 - target_w) // 2
    paste_y = 366 - target_h
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas


WALK_SPLIT_PARAMS: dict[str, tuple[int, int]] = {
    "body_ao_dai_vn": (270, 164),
    "body_denim_overalls": (262, 164),
    "body_aloha_beach": (258, 163),
    "body_hoodie_street": (260, 171),
    "body_chill_cafe": (272, 160),
    "body_vip_chic": (264, 161),
}


def split_body_for_walking(body_im: Image.Image, y_cut: int, x_mid: int) -> tuple[Image.Image, Image.Image, Image.Image]:
    """
    Split a 320x320 normalized body sprite cleanly into:
    - upper: y < y_cut + 3 (keeps hem cleanly overlapping leg tops)
    - leg_l: x < x_mid, y >= y_cut - 10 (10px hidden overlap behind hem so striding never shows a gap)
    - leg_r: x >= x_mid, y >= y_cut - 10
    """
    arr = np.array(body_im)
    h, w, _ = arr.shape

    upper_arr = arr.copy()
    upper_arr[y_cut + 3 :, :, :] = 0

    leg_l_arr = arr.copy()
    leg_l_arr[: max(0, y_cut - 10), :, :] = 0
    leg_l_arr[:, x_mid:, :] = 0

    leg_r_arr = arr.copy()
    leg_r_arr[: max(0, y_cut - 10), :, :] = 0
    leg_r_arr[:, :x_mid, :] = 0

    return (
        Image.fromarray(upper_arr, mode="RGBA"),
        Image.fromarray(leg_l_arr, mode="RGBA"),
        Image.fromarray(leg_r_arr, mode="RGBA"),
    )


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)

    bodies_spec = [
        (SHEET_A, ["body_ao_dai_vn", "body_denim_overalls", "body_aloha_beach"]),
        (SHEET_B, ["body_hoodie_street", "body_chill_cafe", "body_vip_chic"]),
    ]

    preview_bodies = Image.new("RGBA", (320 * 6, 320), (248, 240, 224, 255))
    preview_walk = Image.new("RGBA", (320 * 6, 320), (248, 240, 224, 255))
    idx = 0
    for src_path, names in bodies_spec:
        rgba = key_magenta_rgba(Image.open(src_path))
        ranges = find_slice_splits(rgba, 3)
        for (x0, x1), name in zip(ranges, names):
            cell = rgba.crop((x0, 0, x1, rgba.height))
            out_im = normalize_body(cell)
            out_im.save(OUT_DIR / f"{name}.png", format="PNG", optimize=True)
            preview_bodies.alpha_composite(out_im, (idx * 320, 0))

            y_cut, x_mid = WALK_SPLIT_PARAMS[name]
            upper_im, leg_l_im, leg_r_im = split_body_for_walking(out_im, y_cut, x_mid)
            upper_im.save(OUT_DIR / f"{name}_upper.png", format="PNG", optimize=True)
            leg_l_im.save(OUT_DIR / f"{name}_leg_l.png", format="PNG", optimize=True)
            leg_r_im.save(OUT_DIR / f"{name}_leg_r.png", format="PNG", optimize=True)

            # Compose stride test preview (left leg stepped right/forward, right leg stepped back/up)
            cell_walk = Image.new("RGBA", (320, 320), (0, 0, 0, 0))
            cell_walk.alpha_composite(leg_l_im, (10, -4))
            cell_walk.alpha_composite(leg_r_im, (-10, 0))
            cell_walk.alpha_composite(upper_im, (0, -2))
            preview_walk.alpha_composite(cell_walk, (idx * 320, 0))
            idx += 1

    preview_bodies.save(SCRATCH_DIR / "preview_chibi_bodies.png", format="PNG")
    preview_walk.save(SCRATCH_DIR / "preview_chibi_walk_parts.png", format="PNG")

    npcs_rgba = key_magenta_rgba(Image.open(NPCS_SHEET))
    npc_ranges = find_slice_splits(npcs_rgba, 4)
    preview_npcs = Image.new("RGBA", (320 * 4, 380), (248, 240, 224, 255))
    for i, (x0, x1) in enumerate(npc_ranges, start=1):
        cell = npcs_rgba.crop((x0, 0, x1, npcs_rgba.height))
        out_im = normalize_npc(cell)
        out_im.save(OUT_DIR / f"npc_traveler_{i}.png", format="PNG", optimize=True)
        preview_npcs.alpha_composite(out_im, ((i - 1) * 320, 0))

    preview_npcs.save(SCRATCH_DIR / "preview_airport_npcs.png", format="PNG")
    print("[chibi-sprites] Exported 6 bodies + 18 walking layer parts + 4 airport NPCs cleanly.")


if __name__ == "__main__":
    main()
