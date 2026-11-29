#!/usr/bin/env python3
"""
Deterministic 4K (3840x2160) 2D-Illustration Upscaler & Chroma-Safe Processor.
Restores crisp hand-drawn AI backdrops directly from raw source assets with:
1. Native 16:9 aspect crop + chroma-key alpha extraction & ink decontamination
2. Inpainting of masked transparent areas prior to resampling (zero magenta/black halo)
3. Edge-preserving bilateral JPEG/grain denoising at native resolution
4. 2-stage progressive Lanczos4 upscale to 3840x2160 (4K UHD)
5. CIE LAB luminance-only dual-scale sharpening with asymmetric halo clamp + ink crispening
6. Export as WebP Q95 (RGB for sky layers, RGBA lossless-alpha WebP for cutout foregrounds)
"""

from __future__ import annotations

from collections import deque
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

TARGET_4K = (3840, 2160)
INK_RGB = np.array([74.0, 37.0, 27.0], dtype=np.float32)  # #4a251b

BRAIN_DIR = Path("/Users/phucvu/.gemini/antigravity/brain/8973a5b4-8b6a-4d75-9f8a-523797fcc3e9")
HOME_SKY_SRC = BRAIN_DIR / "ms_home_sky_1795844333094.jpg"
HOME_ROOM_SRC = BRAIN_DIR / "home_room_classic_v3_chroma_1795845882744.jpg"
AIRPORT_EXT_SRC = BRAIN_DIR / "ms_airport_exterior_1795844315043.jpg"
AIRPORT_INT_SRC = BRAIN_DIR / "bg_airport_interior_chroma_1795839352571.jpg"
BRIDGE_SKY_SRC = BRAIN_DIR / "ms_bridge_sky_mountains_v2_1795844333151.jpg"
BRIDGE_DECK_SRC = BRAIN_DIR / "real_golden_bridge_through_palms_chroma_v2_1795858450134.jpg"

OUT_DIR = Path("apps/web/public/assets/backdrops")
SCRATCH_DIR = BRAIN_DIR / "scratch"


def crop_16_9_native(src_path: Path) -> np.ndarray:
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        target_ratio = 16.0 / 9.0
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
        return np.array(im, dtype=np.uint8)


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


def extract_clean_chroma_and_inpaint(
    rgb_u8: np.ndarray, border_seed_top: bool = False
) -> tuple[np.ndarray, np.ndarray]:
    """
    Extract crisp hot-magenta chroma alpha at native resolution, despill border pixels
    into warm #4A251B ink, and inpaint transparent areas in RGB so 4K Lanczos4 + LAB
    sharpening produces zero pink haloing along window/glass edges.
    """
    rgb = rgb_u8.astype(np.float32)
    h_img, w_img, _ = rgb.shape
    hue, sat, val = rgb_to_hsv_np(rgb)
    g_excess = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]

    if border_seed_top:
        # Strict #FF00FF anywhere + slightly softer threshold in sky/upper railing zone while preserving lavender flowers
        cutoff_y = int(round(h_img * (680.0 / 1080.0)))
        upper_zone = np.zeros((h_img, w_img), dtype=bool)
        upper_zone[:cutoff_y, :] = True
        strict_magenta = (
            (hue >= 288.0) & (hue <= 325.0) & (sat >= 0.52) & (val >= 0.48) & (g_excess > 72.0)
        ) | (
            upper_zone
            & (hue >= 284.0)
            & (hue <= 338.0)
            & (sat >= 0.32)
            & (val >= 0.42)
            & (g_excess > 32.0)
        )
    else:
        strict_magenta = (
            (hue >= 288.0) & (hue <= 332.0) & (sat >= 0.30) & (val >= 0.38) & (g_excess > 36.0)
        )

    if border_seed_top:
        soft_magenta = (
            (hue >= 285.0) & (hue <= 332.0) & (sat >= 0.28) & (val >= 0.36) & (g_excess > 32.0)
        )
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
        padded_bg[:-2, 1:-1]
        | padded_bg[2:, 1:-1]
        | padded_bg[1:-1, :-2]
        | padded_bg[1:-1, 2:]
        | padded_bg[:-2, :-2]
        | padded_bg[:-2, 2:]
        | padded_bg[2:, :-2]
        | padded_bg[2:, 2:]
    )
    padded_t1 = np.pad(touches_1 | bg_mask, 1, mode="constant", constant_values=False)
    touches_2 = (
        fg_mask
        & (~touches_1)
        & (
            padded_t1[:-2, 1:-1]
            | padded_t1[2:, 1:-1]
            | padded_t1[1:-1, :-2]
            | padded_t1[1:-1, 2:]
        )
    )

    spill = np.clip(g_excess / 105.0, 0.0, 1.0)
    f1 = touches_1 & (spill > 0.04)
    b1 = np.clip(spill * 1.6, 0.0, 1.0)[..., None]
    rgb[f1] = rgb[f1] * (1.0 - b1[f1]) + INK_RGB * b1[f1]
    alpha[f1] = np.where(spill[f1] > 0.40, 96.0, 224.0)

    f2 = touches_2 & (spill > 0.08)
    b2 = np.clip(spill * 1.05, 0.0, 0.9)[..., None]
    rgb[f2] = rgb[f2] * (1.0 - b2[f2]) + INK_RGB * b2[f2]

    # Replace magenta transparent pixels with clean inpainted neighbor colors BEFORE 4K Lanczos/sharpen
    rgb_clean = np.clip(rgb, 0, 255).astype(np.uint8)
    if np.any(bg_mask):
        inpaint_mask = np.where(bg_mask, 255, 0).astype(np.uint8)
        bgr = cv2.cvtColor(rgb_clean, cv2.COLOR_RGB2BGR)
        bgr_inpainted = cv2.inpaint(bgr, inpaint_mask, 4, cv2.INPAINT_TELEA)
        rgb_clean = cv2.cvtColor(bgr_inpainted, cv2.COLOR_BGR2RGB)

    return rgb_clean, np.clip(alpha, 0, 255).astype(np.uint8)


def super_resolve_2d_illustration(rgb_u8: np.ndarray, size_4k: tuple[int, int] = TARGET_4K) -> np.ndarray:
    """
    Edge-preserving bilateral denoise -> 2-stage Lanczos4 4K -> LAB luminance dual-scale
    sharpening with asymmetric halo suppression + dark contour crispening.
    """
    bgr = cv2.cvtColor(rgb_u8, cv2.COLOR_RGB2BGR)

    # Stage 1: Clean JPEG/AI grain in flat fills while preserving ink edges
    denoised = cv2.bilateralFilter(bgr, d=5, sigmaColor=18, sigmaSpace=18)

    # Stage 2: 2-step progressive Lanczos4 upscale to 3840x2160
    h0, w0 = denoised.shape[:2]
    tw, th = size_4k
    mid_w = min(tw, max(w0, int(round(tw * 0.68))))
    mid_h = min(th, max(h0, int(round(th * 0.68))))
    if mid_w < tw:
        stage1 = cv2.resize(denoised, (mid_w, mid_h), interpolation=cv2.INTER_LANCZOS4)
    else:
        stage1 = denoised
    up_bgr = cv2.resize(stage1, (tw, th), interpolation=cv2.INTER_LANCZOS4)

    # Stage 3: CIE LAB Luminance-Only Dual-Scale Sharpening + Ink Crispening
    lab = cv2.cvtColor(up_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]

    blur_fine = cv2.GaussianBlur(L, (0, 0), sigmaX=1.25)
    blur_wide = cv2.GaussianBlur(L, (0, 0), sigmaX=2.8)
    detail_fine = L - blur_fine
    detail_wide = L - blur_wide
    raw_delta = detail_fine * 0.78 + detail_wide * 0.28

    # Asymmetric overshoot clamp: crisper dark contours (-24), minimal bright halo (+16)
    clamped_delta = np.clip(raw_delta, -24.0, 16.0)

    # Subtle dark ink-line deepening on high-contrast dark strokes
    grad_x = cv2.Sobel(L, cv2.CV_32F, 1, 0, ksize=3)
    grad_y = cv2.Sobel(L, cv2.CV_32F, 0, 1, ksize=3)
    edge_mag = np.sqrt(grad_x * grad_x + grad_y * grad_y)
    dark_stroke = (L < 105.0) & (edge_mag > 26.0)
    ink_boost = np.where(dark_stroke, -4.5, 0.0)

    lab[..., 0] = np.clip(L + clamped_delta + ink_boost, 0.0, 255.0)
    # Gentle +4% chroma polish around neutral center 128
    lab[..., 1] = np.clip(128.0 + (lab[..., 1] - 128.0) * 1.04, 0.0, 255.0)
    lab[..., 2] = np.clip(128.0 + (lab[..., 2] - 128.0) * 1.04, 0.0, 255.0)

    out_bgr = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    return cv2.cvtColor(out_bgr, cv2.COLOR_BGR2RGB)


def upscale_alpha_4k(alpha_u8: np.ndarray, size_4k: tuple[int, int] = TARGET_4K) -> np.ndarray:
    up_a = cv2.resize(alpha_u8, size_4k, interpolation=cv2.INTER_CUBIC)
    # Tighten soft transition slightly so edge lines stay sharp
    up_a_f = up_a.astype(np.float32)
    up_a_f = np.where(up_a_f < 28.0, 0.0, np.where(up_a_f > 228.0, 255.0, up_a_f))
    return np.clip(up_a_f, 0, 255).astype(np.uint8)


def build_hanoi_sky_4k() -> Image.Image:
    raw = crop_16_9_native(HOME_SKY_SRC)
    up = super_resolve_2d_illustration(raw, TARGET_4K)
    pil_up = Image.fromarray(up, mode="RGB")
    band = pil_up.crop((0, 0, 3840, 1840)).resize((3840, 1440), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", TARGET_4K, (248, 232, 200))
    canvas.paste(band, (0, 0))
    lower = pil_up.crop((0, 1440, 3840, 2160)).resize((3840, 720), Image.Resampling.LANCZOS)
    canvas.paste(lower, (0, 1440))
    return canvas


def process_foreground_4k(src_path: Path, border_seed_top: bool = False) -> Image.Image:
    raw = crop_16_9_native(src_path)
    rgb_clean, alpha_native = extract_clean_chroma_and_inpaint(raw, border_seed_top=border_seed_top)
    rgb_4k = super_resolve_2d_illustration(rgb_clean, TARGET_4K)
    alpha_4k = upscale_alpha_4k(alpha_native, TARGET_4K)
    rgb_4k[alpha_4k == 0] = 0
    rgba = np.dstack([rgb_4k, alpha_4k])
    return Image.fromarray(rgba, mode="RGBA")


def save_webp_cv(im: Image.Image, out_path: Path, quality: int = 95) -> None:
    arr = np.array(im)
    if im.mode == "RGBA":
        conv = cv2.cvtColor(arr, cv2.COLOR_RGBA2BGRA)
    else:
        conv = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    ok = cv2.imwrite(str(out_path), conv, [cv2.IMWRITE_WEBP_QUALITY, quality])
    if not ok:
        raise RuntimeError(f"Failed to write WebP: {out_path}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)

    outputs: list[tuple[str, Image.Image]] = []

    print("[upscale-4k] Processing Scene 1: Hanoi Home...")
    home_sky = build_hanoi_sky_4k()
    save_webp_cv(home_sky, OUT_DIR / "bg_home_sky_rooftops_4k.webp", 95)
    home_room = process_foreground_4k(HOME_ROOM_SRC, border_seed_top=False)
    save_webp_cv(home_room, OUT_DIR / "bg_home_hanoi_room_4k.webp", 95)
    outputs.extend([("bg_home_sky_rooftops_4k.webp", home_sky), ("bg_home_hanoi_room_4k.webp", home_room)])

    print("[upscale-4k] Processing Scene 2: Noi Bai Airport...")
    air_ext = Image.fromarray(super_resolve_2d_illustration(crop_16_9_native(AIRPORT_EXT_SRC)), mode="RGB")
    save_webp_cv(air_ext, OUT_DIR / "bg_airport_exterior_4k.webp", 95)
    air_int = process_foreground_4k(AIRPORT_INT_SRC, border_seed_top=False)
    save_webp_cv(air_int, OUT_DIR / "bg_airport_interior_4k.webp", 95)
    outputs.extend([("bg_airport_exterior_4k.webp", air_ext), ("bg_airport_interior_4k.webp", air_int)])

    print("[upscale-4k] Processing Scene 3: Golden Bridge...")
    bridge_sky = Image.fromarray(super_resolve_2d_illustration(crop_16_9_native(BRIDGE_SKY_SRC)), mode="RGB")
    save_webp_cv(bridge_sky, OUT_DIR / "bg_bridge_sky_mountains_4k.webp", 95)
    bridge_deck = process_foreground_4k(BRIDGE_DECK_SRC, border_seed_top=True)
    save_webp_cv(bridge_deck, OUT_DIR / "bg_bridge_deck_hands_4k.webp", 95)
    outputs.extend([("bg_bridge_sky_mountains_4k.webp", bridge_sky), ("bg_bridge_deck_hands_4k.webp", bridge_deck)])

    for fname, im in outputs:
        sz = (OUT_DIR / fname).stat().st_size // 1024
        print(f"  -> {fname}: {im.size[0]}x{im.size[1]} {im.mode} ({sz} KB)")

    # Build 1:1 4K detail inspection crop (Window + Desk + Sink in 4K)
    comp = home_sky.convert("RGBA")
    comp.alpha_composite(home_room)
    crop_check = Image.new("RGB", (1920, 720), (248, 232, 200))
    # Left half: 4K window/desk crop; Right half: 4K bathroom heater/faucet crop
    crop_left = comp.convert("RGB").crop((1700, 320, 2660, 1040))
    crop_right = comp.convert("RGB").crop((3060, 420, 3840, 1140))
    crop_check.paste(crop_left, (0, 0))
    crop_check.paste(crop_right, (980, 0))
    crop_path = SCRATCH_DIR / "upscale_4k_crop_check.png"
    crop_check.save(crop_path, format="PNG")
    print(f"[upscale-4k] Saved 4K detail crop check -> {crop_path}")

    comp_bridge = bridge_sky.convert("RGBA")
    comp_bridge.alpha_composite(bridge_deck)
    bridge_preview = comp_bridge.convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS)
    bridge_preview_path = SCRATCH_DIR / "preview_bridge_real_4k.jpg"
    bridge_preview.save(bridge_preview_path, format="JPEG", quality=95)
    print(f"[upscale-4k] Saved Golden Bridge 4K composite -> {bridge_preview_path}")


if __name__ == "__main__":
    main()
