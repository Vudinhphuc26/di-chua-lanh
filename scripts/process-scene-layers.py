#!/usr/bin/env python3
"""
Deterministic high-res multi-layer scene processor for Di Chua Lanh (M's Farm 1:1).
Outputs crisp 1920x1080 assets into apps/web/public/assets/backdrops/:
- bg_home_sky_rooftops.jpg      (1920x1080 JPEG 4:4:4 Q95)
- bg_home_hanoi_room.png        (1920x1080 RGBA lossless PNG, chroma window cutout)
- bg_airport_exterior.jpg       (1920x1080 JPEG 4:4:4 Q95)
- bg_airport_interior.png       (1920x1080 RGBA lossless PNG, chroma panes cutout)
- bg_bridge_sky_mountains.jpg   (1920x1080 JPEG 4:4:4 Q95)
- bg_bridge_deck_hands.png      (1920x1080 RGBA lossless PNG, chroma sky/valley cutout)
"""

from __future__ import annotations

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

TARGET_SIZE = (1920, 1080)
INK_RGB = np.array([88.0, 43.0, 38.0], dtype=np.float32)  # #582b26

BRAIN_DIR = Path("/Users/phucvu/.gemini/antigravity/brain/8973a5b4-8b6a-4d75-9f8a-523797fcc3e9")
HOME_SKY_SRC = BRAIN_DIR / "ms_home_sky_1795844333094.jpg"
HOME_ROOM_SRC = BRAIN_DIR / "home_room_classic_v3_chroma_1795845882744.jpg"
AIRPORT_EXT_SRC = BRAIN_DIR / "ms_airport_exterior_1795844315043.jpg"
AIRPORT_INT_SRC = BRAIN_DIR / "bg_airport_interior_chroma_1795839352571.jpg"
BRIDGE_SKY_SRC = BRAIN_DIR / "ms_bridge_sky_mountains_v2_1795844333151.jpg"
BRIDGE_DECK_SRC = BRAIN_DIR / "ms_bridge_deck_hands_chroma_1795844321463.jpg"

OUT_DIR = Path("apps/web/public/assets/backdrops")
SCRATCH_DIR = BRAIN_DIR / "scratch"


def fit_1920x1080(src_path: Path) -> Image.Image:
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        target_ratio = TARGET_SIZE[0] / TARGET_SIZE[1]
        cur_ratio = w / h
        if abs(cur_ratio - target_ratio) > 0.004:
            if cur_ratio > target_ratio:
                new_w = int(round(h * target_ratio))
                left = (w - new_w) // 2
                im = im.crop((left, 0, left + new_w, h))
            else:
                new_h = int(round(w / target_ratio))
                top = (h - new_h) // 2
                im = im.crop((0, top, w, top + new_h))
        return im.resize(TARGET_SIZE, Image.Resampling.LANCZOS)


def sharpen_rgb(im: Image.Image) -> Image.Image:
    return im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=80, threshold=2))


def sharpen_rgba_keep_alpha(im: Image.Image) -> Image.Image:
    r, g, b, a = im.split()
    rgb_sharp = Image.merge("RGB", (r, g, b)).filter(
        ImageFilter.UnsharpMask(radius=1.0, percent=80, threshold=2)
    )
    sr, sg, sb = rgb_sharp.split()
    return Image.merge("RGBA", (sr, sg, sb, a))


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


def key_chroma_regions(im_rgb: Image.Image, border_seed_top: bool = False) -> Image.Image:
    """
    Remove pure flat hot magenta (#FF00FF) panes cleanly while preserving lavender blossoms
    and interior pastel colors, with 2px warm #582b26 ink outline despill.
    """
    rgb = np.array(im_rgb, dtype=np.float32)
    h_img, w_img, _ = rgb.shape
    hue, sat, val = rgb_to_hsv_np(rgb)

    g_excess = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    strict_magenta = (hue >= 288.0) & (hue <= 332.0) & (sat >= 0.30) & (val >= 0.38) & (g_excess > 36.0)
    if border_seed_top:
        # Catch thin desaturated magenta pockets inside far center railing bars (above lower flowers)
        upper_zone = np.zeros((h_img, w_img), dtype=bool)
        upper_zone[:535, :] = True
        strict_magenta = strict_magenta | (
            upper_zone & (hue >= 284.0) & (hue <= 345.0) & (sat >= 0.16) & (val >= 0.38) & (g_excess > 16.0)
        )

    if border_seed_top:
        soft_magenta = (hue >= 285.0) & (hue <= 332.0) & (sat >= 0.28) & (val >= 0.36) & (g_excess > 32.0)
        bg_mask = np.zeros((h_img, w_img), dtype=bool)
        q: deque[tuple[int, int]] = deque()
        for x in range(w_img):
            if soft_magenta[0, x] and not bg_mask[0, x]:
                bg_mask[0, x] = True
                q.append((0, x))
        for y in range(h_img):
            for x in (0, w_img - 1):
                if soft_magenta[y, x] and not bg_mask[y, x]:
                    bg_mask[y, x] = True
                    q.append((y, x))
        while q:
            cy, cx = q.popleft()
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h_img and 0 <= nx < w_img and not bg_mask[ny, nx]:
                    if soft_magenta[ny, nx]:
                        bg_mask[ny, nx] = True
                        q.append((ny, nx))
        bg_mask = bg_mask | strict_magenta
    else:
        bg_mask = strict_magenta

    fg_mask = ~bg_mask
    alpha = np.where(fg_mask, 255.0, 0.0)

    padded_bg = np.pad(bg_mask, 1, mode="constant", constant_values=False)
    touches_1 = fg_mask & (
        padded_bg[:-2, 1:-1] | padded_bg[2:, 1:-1] | padded_bg[1:-1, :-2] | padded_bg[1:-1, 2:] |
        padded_bg[:-2, :-2] | padded_bg[:-2, 2:] | padded_bg[2:, :-2] | padded_bg[2:, 2:]
    )
    padded_t1 = np.pad(touches_1 | bg_mask, 1, mode="constant", constant_values=False)
    touches_2 = fg_mask & (~touches_1) & (
        padded_t1[:-2, 1:-1] | padded_t1[2:, 1:-1] | padded_t1[1:-1, :-2] | padded_t1[1:-1, 2:]
    )

    spill = np.clip(g_excess / 105.0, 0.0, 1.0)
    f1 = touches_1 & (spill > 0.04)
    b1 = np.clip(spill * 1.6, 0.0, 1.0)[..., None]
    rgb[f1] = rgb[f1] * (1.0 - b1[f1]) + INK_RGB * b1[f1]
    alpha[f1] = np.where(spill[f1] > 0.40, 96.0, 224.0)

    f2 = touches_2 & (spill > 0.08)
    b2 = np.clip(spill * 1.05, 0.0, 0.9)[..., None]
    rgb[f2] = rgb[f2] * (1.0 - b2[f2]) + INK_RGB * b2[f2]

    rgb[alpha <= 0.5] = 0.0
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 255)]).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def build_hanoi_sky_framed() -> Image.Image:
    """
    Frame Hanoi sunlit sky & Old Quarter rooftops cleanly behind the upper room window opening
    while still keeping warm sky and pitched terracotta roofs right in view.
    """
    src = fit_1920x1080(HOME_SKY_SRC).convert("RGB")
    band = src.crop((0, 0, 1920, 920)).resize((1920, 720), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", TARGET_SIZE, (248, 232, 200))
    canvas.paste(band, (0, 0))
    # Fill lower hidden region with warm pastel rooftops continuation
    lower = src.crop((0, 720, 1920, 1080)).resize((1920, 360), Image.Resampling.LANCZOS)
    canvas.paste(lower, (0, 720))
    return sharpen_rgb(canvas)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Home Layers
    home_sky = build_hanoi_sky_framed()
    home_sky.save(OUT_DIR / "bg_home_sky_rooftops.jpg", format="JPEG", quality=95, subsampling=0, optimize=True)
    home_room_rgba = sharpen_rgba_keep_alpha(
        key_chroma_regions(fit_1920x1080(HOME_ROOM_SRC), border_seed_top=False)
    )
    home_room_rgba.save(OUT_DIR / "bg_home_hanoi_room.png", format="PNG", optimize=True)

    # 2. Airport Layers
    air_ext = sharpen_rgb(fit_1920x1080(AIRPORT_EXT_SRC))
    air_ext.save(OUT_DIR / "bg_airport_exterior.jpg", format="JPEG", quality=95, subsampling=0, optimize=True)
    air_int_rgba = sharpen_rgba_keep_alpha(
        key_chroma_regions(fit_1920x1080(AIRPORT_INT_SRC), border_seed_top=False)
    )
    air_int_rgba.save(OUT_DIR / "bg_airport_interior.png", format="PNG", optimize=True)

    # 3. Golden Bridge Layers
    bridge_sky = sharpen_rgb(fit_1920x1080(BRIDGE_SKY_SRC))
    bridge_sky.save(OUT_DIR / "bg_bridge_sky_mountains.jpg", format="JPEG", quality=95, subsampling=0, optimize=True)
    bridge_deck_rgba = sharpen_rgba_keep_alpha(
        key_chroma_regions(fit_1920x1080(BRIDGE_DECK_SRC), border_seed_top=True)
    )
    bridge_deck_rgba.save(OUT_DIR / "bg_bridge_deck_hands.png", format="PNG", optimize=True)

    # 4. Save visual composite previews + measure window / airport / bathroom bounding boxes
    alpha_win = np.array(home_room_rgba)[..., 3] < 64
    ys, xs = np.where(alpha_win)
    if len(xs) > 0:
        print(f"[home window] bbox x={xs.min()}..{xs.max()}, y={ys.min()}..{ys.max()}")

    air_alpha = np.array(air_int_rgba)[..., 3]
    # Find scale dark-teal screen bbox (x ~ 1050..1350, y ~ 400..650) and beacon orange bbox (x ~ 1450..1800, y ~ 360..490)
    air_rgb = np.array(air_int_rgba)[..., :3]
    scr = (air_rgb[420:620, 1080:1320, 0] < 90) & (air_rgb[420:620, 1080:1320, 1] > 70) & (air_rgb[420:620, 1080:1320, 2] > 80)
    sy, sx = np.where(scr)
    if len(sx) > 0:
        print(f"[airport scale screen] cx={1080 + int(sx.mean())}, cy={420 + int(sy.mean())}")

    comp_home = home_sky.convert("RGBA")
    comp_home.alpha_composite(home_room_rgba)
    comp_home.convert("RGB").save(SCRATCH_DIR / "preview_home_layered.jpg", format="JPEG", quality=95, subsampling=0)

    comp_air = air_ext.convert("RGBA")
    comp_air.alpha_composite(air_int_rgba)
    comp_air.convert("RGB").save(SCRATCH_DIR / "preview_airport_layered.jpg", format="JPEG", quality=95, subsampling=0)

    comp_bridge = bridge_sky.convert("RGBA")
    comp_bridge.alpha_composite(bridge_deck_rgba)
    comp_bridge.convert("RGB").save(SCRATCH_DIR / "preview_bridge_layered.jpg", format="JPEG", quality=95, subsampling=0)

    print("[scene-layers] Built all 6 high-res M's Farm layer assets + 3 composite previews.")


if __name__ == "__main__":
    main()
