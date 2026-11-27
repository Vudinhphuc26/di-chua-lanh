---
name: dichualanh-paperdoll-rig
description: >-
  Use when modifying character rendering, procedural animations, Check-in poses,
  physical status overlays, or AR face-cam integration in PaperDollActor.ts and FaceCamService.ts.
---

# 2.5D Paper-Doll Rig & Live AR Face Integration

## Rig Architecture (`apps/web/src/entities/PaperDollActor.ts`)
- Maintain the 6-part 2.5D belt-scroller rig inside `Phaser.GameObjects.Container`:
  1. Ground ellipse shadow (layer 0)
  2. Left/right legs (antiphase sinusoidal walk cycle)
  3. Expandable torso (width scales with `extraShirtLayers`, drawing stacked colorful collars)
  4. Left/right arms supporting Check-in poses (`normal`, `heart`, `peace`, `handstand`)
  5. `128x128` dynamic head canvas texture (`paperdoll_face_<charId>_<sceneKey>`)
  6. Procedural injury/physiology overlays (`bruiseLevel 1..3` head bump/black eye/bandage, `sunburnLevel` lobster tint, `stress >= 60` steam)
- Always call `setDepth(this.y)` for 2.5D depth sorting.

## Webcam Safety & Polaroid Rule (`apps/web/src/services/FaceCamService.ts`)
- Always wrap `navigator.mediaDevices.getUserMedia` in `try/catch`; if camera hardware is missing or permission is denied, fall back silently to the 4 hand-drawn expressions (`chill`, `laugh`, `shock`, `derp`) without blocking Check-in.
- Keep Phaser `preserveDrawingBuffer: true` enabled in `apps/web/src/main.ts` so `renderCheckinPolaroidDataUrl` captures the live scene cleanly.
- Verify changes with `npm run typecheck && npm run build`.
