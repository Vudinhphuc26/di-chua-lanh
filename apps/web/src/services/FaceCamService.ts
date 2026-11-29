import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
import {
  formatVnd,
  type AccessoryId,
  type CharacterAppearance,
  type CheckinPose,
  type TripState,
} from '@dichualanh/shared';

const FACE_SIZE = 320;
const SEGMENT_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

const STICKER_OFFSETS: Array<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.7, 0.7],
  [-0.7, 0.7],
  [0.7, -0.7],
  [-0.7, -0.7],
];

const DEFAULT_APPEARANCE: CharacterAppearance = {
  outfitId: 'denim_overalls',
  hairStyle: 'long_wavy',
  hairColor: '#ffde37',
  skinTone: '#fed7b2',
  shirtColor: 0x709eb9,
  expression: 'chill',
  accessory: 'none',
};

export class FaceCamService {
  private videoEl: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private faceCanvas: HTMLCanvasElement;
  private faceCtx: CanvasRenderingContext2D;
  private rawCamCanvas: HTMLCanvasElement;
  private rawCamCtx: CanvasRenderingContext2D;
  private cutoutCanvas: HTMLCanvasElement;
  private cutoutCtx: CanvasRenderingContext2D;
  private snapshotCanvas: HTMLCanvasElement;
  private snapshotCtx: CanvasRenderingContext2D;
  private segmenter: ImageSegmenter | null = null;
  private segmenterBooting = false;
  private lastSegmentAt = 0;

  public isCameraActive = false;
  public isAiCutoutActive = false;
  public warmTintEnabled = true;
  public cameraStatusText = 'Đang dùng mặt vẽ tay (bấm Bật Camera để tách nền Sticker AI)';

  constructor() {
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = FACE_SIZE;
    this.faceCanvas.height = FACE_SIZE;
    this.faceCtx = this.faceCanvas.getContext('2d')!;

    this.rawCamCanvas = document.createElement('canvas');
    this.rawCamCanvas.width = FACE_SIZE;
    this.rawCamCanvas.height = FACE_SIZE;
    this.rawCamCtx = this.rawCamCanvas.getContext('2d', { willReadFrequently: true })!;

    this.cutoutCanvas = document.createElement('canvas');
    this.cutoutCanvas.width = FACE_SIZE;
    this.cutoutCanvas.height = FACE_SIZE;
    this.cutoutCtx = this.cutoutCanvas.getContext('2d')!;

    this.snapshotCanvas = document.createElement('canvas');
    this.snapshotCanvas.width = 128;
    this.snapshotCanvas.height = 128;
    this.snapshotCtx = this.snapshotCanvas.getContext('2d')!;
  }

  private async ensureAiSegmenter(): Promise<void> {
    if (this.segmenter || this.segmenterBooting) return;
    this.segmenterBooting = true;
    try {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      try {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetPath: SEGMENT_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        this.segmenter = await ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetPath: SEGMENT_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      }
      this.isAiCutoutActive = true;
      if (this.isCameraActive) {
        this.cameraStatusText = 'Sticker AI MediaPipe đang bật — Tách sạch phông nền!';
      }
    } catch {
      this.isAiCutoutActive = false;
      if (this.isCameraActive) {
        this.cameraStatusText = 'Camera đang bật (chế độ Sticker Oval — thiếu mô hình AI).';
      }
    } finally {
      this.segmenterBooting = false;
    }
  }

  public async startCamera(): Promise<boolean> {
    if (this.isCameraActive) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.cameraStatusText = 'Trình duyệt không hỗ trợ Webcam — Dùng mặt vẽ tay.';
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 256, height: 256, facingMode: 'user' },
        audio: false,
      });

      const video = document.createElement('video');
      video.playsInline = true;
      video.muted = true;
      video.srcObject = stream;
      await video.play();

      this.stream = stream;
      this.videoEl = video;
      this.isCameraActive = true;
      this.cameraStatusText = 'Đang bật AI tách nền khuôn mặt...';
      void this.ensureAiSegmenter();
      return true;
    } catch {
      this.isCameraActive = false;
      this.cameraStatusText = 'Không tìm thấy hoặc chưa cấp quyền Webcam — Tiếp tục với mặt vẽ tay.';
      return false;
    }
  }

  public stopCamera(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
    }
    this.stream = null;
    this.videoEl = null;
    this.isCameraActive = false;
    this.cameraStatusText = 'Đã tắt Camera — Đang dùng mặt vẽ tay.';
  }

  private renderSegmentedPersonToCutout(): boolean {
    if (!this.videoEl || this.videoEl.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      return false;
    }

    const vw = this.videoEl.videoWidth || 256;
    const vh = this.videoEl.videoHeight || 256;
    const side = Math.min(vw, vh);

    this.rawCamCtx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
    this.rawCamCtx.save();
    this.rawCamCtx.translate(FACE_SIZE, 0);
    this.rawCamCtx.scale(-1, 1);
    this.rawCamCtx.filter = this.warmTintEnabled
      ? 'saturate(1.08) sepia(0.08) brightness(1.04)'
      : 'none';
    this.rawCamCtx.drawImage(
      this.videoEl,
      (vw - side) / 2,
      (vh - side) / 2,
      side,
      side,
      16,
      24,
      FACE_SIZE - 32,
      FACE_SIZE - 32,
    );
    this.rawCamCtx.restore();

    const now = performance.now();
    if (this.segmenter && now - this.lastSegmentAt >= 66) {
      this.lastSegmentAt = now;
      try {
        const result = this.segmenter.segmentForVideo(this.rawCamCanvas, now);
        const mask = result.confidenceMasks?.[0];
        if (mask) {
          const conf = mask.getAsFloat32Array();
          const imgData = this.rawCamCtx.getImageData(0, 0, FACE_SIZE, FACE_SIZE);
          const pixels = imgData.data;
          const total = Math.min(conf.length, FACE_SIZE * FACE_SIZE);

          for (let i = 0; i < total; i++) {
            const p = conf[i];
            const alpha = p <= 0.35 ? 0 : p >= 0.7 ? 255 : Math.round(((p - 0.35) / 0.35) * 255);
            pixels[i * 4 + 3] = Math.min(pixels[i * 4 + 3], alpha);
          }

          this.cutoutCtx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
          this.cutoutCtx.putImageData(imgData, 0, 0);
          result.close();
          return true;
        }
        result.close();
      } catch {
        // Fallback sang oval sticker bên dưới
      }
    }

    if (this.isAiCutoutActive) {
      return true;
    }

    this.cutoutCtx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
    this.cutoutCtx.save();
    this.cutoutCtx.beginPath();
    this.cutoutCtx.ellipse(FACE_SIZE / 2, FACE_SIZE / 2 + 8, 86, 98, 0, 0, Math.PI * 2);
    this.cutoutCtx.closePath();
    this.cutoutCtx.clip();
    this.cutoutCtx.drawImage(this.rawCamCanvas, 0, 0);
    this.cutoutCtx.restore();
    return true;
  }

  private drawDieCutSticker(sourceCanvas: HTMLCanvasElement): void {
    const ctx = this.faceCtx;
    ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);

    const [inkMask, inkCtx] = createScratchMask(sourceCanvas, '#4a281d');
    for (const [dx, dy] of STICKER_OFFSETS) {
      ctx.drawImage(inkMask, dx * 11, dy * 11);
    }

    const [paperMask] = createScratchMask(sourceCanvas, '#fff9eb', inkCtx);
    for (const [dx, dy] of STICKER_OFFSETS) {
      ctx.drawImage(paperMask, dx * 6, dy * 6);
    }

    ctx.drawImage(sourceCanvas, 0, 0);
  }

  public captureCompactDataUrl(appearance: CharacterAppearance = DEFAULT_APPEARANCE): string | null {
    if (!this.isCameraActive) return null;
    this.renderSegmentedPersonToCutout();
    this.drawDieCutSticker(this.cutoutCanvas);
    this.drawAccessoryOverlay(this.faceCtx, appearance.accessory);
    this.snapshotCtx.clearRect(0, 0, 128, 128);
    this.snapshotCtx.drawImage(this.faceCanvas, 0, 0, 128, 128);
    return this.snapshotCanvas.toDataURL('image/webp', 0.72);
  }

  public getUpdatedFaceCanvas(
    appearance: CharacterAppearance = DEFAULT_APPEARANCE,
    isLocalActor = true,
    remoteImg: HTMLImageElement | null = null,
    blinkClosed = false,
  ): HTMLCanvasElement {
    if (isLocalActor && this.isCameraActive && this.renderSegmentedPersonToCutout()) {
      this.drawDieCutSticker(this.cutoutCanvas);
      this.drawAccessoryOverlay(this.faceCtx, appearance.accessory);
      return this.faceCanvas;
    }

    if (!isLocalActor && remoteImg) {
      this.faceCtx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
      this.faceCtx.drawImage(remoteImg, 0, 0, FACE_SIZE, FACE_SIZE);
      return this.faceCanvas;
    }

    this.faceCtx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
    this.drawHandDrawnFace(this.faceCtx, appearance, blinkClosed);
    return this.faceCanvas;
  }

  /**
   * Vẽ khuôn mặt Chibi 320x320 đồng bộ 100% nét mảnh & đổ bóng mềm của 4 NPC sân bay (35100cfd.jpeg).
   */
  private drawHandDrawnFace(
    ctx: CanvasRenderingContext2D,
    appearance: CharacterAppearance,
    blinkClosed: boolean,
  ): void {
    const INK = '#582b26';
    const BASE = 256;
    const cx = BASE / 2;
    const cy = BASE / 2 + 16;
    const gazeX = 6; // Hơi nghiêng 3/4 khớp thân AI & 4 NPC sân bay
    const { hairStyle, hairColor, skinTone, expression, accessory } = appearance;

    ctx.save();
    ctx.scale(FACE_SIZE / BASE, FACE_SIZE / BASE);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Tóc lớp sau mềm mại, nét viền mảnh 4.6px khớp thân AI
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    if (hairStyle === 'long_wavy') {
      ctx.beginPath();
      ctx.moveTo(cx - 86, cy - 30);
      ctx.bezierCurveTo(cx - 104, cy + 26, cx - 98, cy + 82, cx - 58, cy + 84);
      ctx.quadraticCurveTo(cx, cy + 78, cx + 58, cy + 84);
      ctx.bezierCurveTo(cx + 98, cy + 82, cx + 104, cy + 26, cx + 86, cy - 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(42, 18, 10, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 66, 62, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hairStyle === 'bun_top') {
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 90, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e5595d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 69);
      ctx.lineTo(cx + 14, cy - 69);
      ctx.stroke();
      ctx.strokeStyle = INK;
    } else if (hairStyle !== 'bald_tuft' && hairStyle !== 'buzz_cut') {
      ctx.beginPath();
      ctx.moveTo(cx - 78, cy - 26);
      ctx.bezierCurveTo(cx - 94, cy + 12, cx - 90, cy + 48, cx - 64, cy + 54);
      ctx.lineTo(cx + 66, cy + 54);
      ctx.bezierCurveTo(cx + 92, cy + 48, cx + 94, cy + 12, cx + 78, cy - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 2. Tai chữ C nhỏ bên rìa 3/4 trái (giống hệt tai của 4 NPC sân bay)
    ctx.fillStyle = skinTone;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(cx - 70, cy + 11, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(176, 94, 72, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 69, cy + 12, 6, Math.PI * 0.65, Math.PI * 1.9);
    ctx.stroke();
    ctx.strokeStyle = INK;

    // 3. Khuôn mặt bầu má phính tròn mịn, nét 4.6px đồng nhất NPC
    ctx.fillStyle = skinTone;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(cx - 71, cy - 14);
    ctx.bezierCurveTo(cx - 72, cy - 76, cx + 74, cy - 76, cx + 74, cy - 14);
    ctx.bezierCurveTo(cx + 85, cy + 46, cx + 52, cy + 75, cx + 4, cy + 75);
    ctx.bezierCurveTo(cx - 48, cy + 75, cx - 82, cy + 46, cx - 71, cy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Đổ bóng ấm mềm dọc chân tóc trán & cạnh cằm giống cel-shading NPC
    ctx.fillStyle = 'rgba(218, 134, 102, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 63, 46, 10, 0, 0, Math.PI);
    ctx.fill();

    // 4. Má hồng đào tròn mềm sát dưới mắt (không chấm trắng)
    ctx.fillStyle = 'rgba(243, 152, 132, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx + gazeX - 44, cy + 25, 13.5, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + gazeX + 43, cy + 25, 13, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Đôi mắt oval đen-nâu ấm + lông mày ngắn tinh tế giống NPC 1–4
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 4.2;
    const eyeY = cy + 6;
    const lx = cx + gazeX - 27;
    const rx = cx + gazeX + 27;

    if (blinkClosed && expression !== 'shock') {
      ctx.beginPath();
      ctx.moveTo(lx - 10, eyeY + 2);
      ctx.quadraticCurveTo(lx, eyeY + 7, lx + 10, eyeY + 2);
      ctx.moveTo(rx - 10, eyeY + 2);
      ctx.quadraticCurveTo(rx, eyeY + 7, rx + 10, eyeY + 2);
      ctx.stroke();
    } else if (expression === 'laugh') {
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(lx, eyeY + 5, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, eyeY + 5, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (expression === 'shock') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx, eyeY, 13.5, 0, Math.PI * 2);
      ctx.arc(rx, eyeY, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(lx, eyeY, 5, 0, Math.PI * 2);
      ctx.arc(rx, eyeY, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'derp') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx, eyeY - 1, 13, 0, Math.PI * 2);
      ctx.arc(rx, eyeY + 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(lx + 4.5, eyeY + 1, 5, 0, Math.PI * 2);
      ctx.arc(rx - 4.5, eyeY - 1, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (const [ex, side] of [
        [lx, -1],
        [rx, 1],
      ] as const) {
        ctx.fillStyle = '#3b2019';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 10.5, 12.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(182, 104, 62, 0.55)';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY + 5.5, 7, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex - 3.6, eyeY - 4.2, 4.2, 3.6, -0.2, 0, Math.PI * 2);
        ctx.arc(ex + 3.2, eyeY + 4.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (hairStyle === 'long_wavy' || hairStyle === 'bun_top') {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(ex + side * 9, eyeY - 7);
          ctx.lineTo(ex + side * 13, eyeY - 9);
          ctx.stroke();
        }
      }
    }

    // 6. Miệng nhỏ xinh gọn nét 3.4px giống NPC sân bay
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    const mx = cx + gazeX;
    if (expression === 'laugh') {
      ctx.fillStyle = '#a8362a';
      ctx.beginPath();
      ctx.arc(mx, cy + 29, 15, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff988f';
      ctx.beginPath();
      ctx.ellipse(mx, cy + 38, 7.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'shock') {
      ctx.fillStyle = '#a8362a';
      ctx.beginPath();
      ctx.ellipse(mx, cy + 35, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'derp') {
      ctx.beginPath();
      ctx.moveTo(mx - 14, cy + 29);
      ctx.lineTo(mx + 14, cy + 29);
      ctx.stroke();
      ctx.fillStyle = '#f18574';
      ctx.beginPath();
      ctx.arc(mx + 5, cy + 32, 7.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(mx - 8, cy + 27);
      ctx.quadraticCurveTo(mx, cy + 35, mx + 8, cy + 27);
      ctx.stroke();
    }

    // 7. Mái tóc bất đối xứng mềm + bóng trán dịu + nét mảnh 4.6px
    if (hairStyle !== 'bald_tuft') {
      ctx.fillStyle = 'rgba(182, 102, 72, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy - 26, 62, 11, 0, 0, Math.PI);
      ctx.fill();
    }

    ctx.fillStyle = hairColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    if (hairStyle === 'short_spiky') {
      ctx.beginPath();
      ctx.arc(cx, cy - 32, 80, Math.PI * 0.96, Math.PI * 2.04);
      ctx.bezierCurveTo(cx + 68, cy - 8, cx + 50, cy - 16, cx + 36, cy - 30);
      ctx.quadraticCurveTo(cx + 18, cy - 12, cx + 2, cy - 31);
      ctx.quadraticCurveTo(cx - 20, cy - 10, cx - 42, cy - 28);
      ctx.bezierCurveTo(cx - 60, cy - 12, cx - 72, cy - 10, cx - 80, cy - 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hairStyle === 'bun_top') {
      ctx.beginPath();
      ctx.arc(cx, cy - 33, 79, Math.PI * 0.97, Math.PI * 2.03);
      ctx.quadraticCurveTo(cx + 38, cy - 16, cx + 8, cy - 30);
      ctx.quadraticCurveTo(cx - 32, cy - 14, cx - 79, cy - 33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hairStyle === 'buzz_cut') {
      ctx.beginPath();
      ctx.arc(cx, cy - 34, 77, Math.PI * 1.06, Math.PI * 1.94);
      ctx.quadraticCurveTo(cx, cy - 36, cx - 71, cy - 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hairStyle === 'long_wavy') {
      // Mái lượn mềm bất đối xứng giống NPC 2 & 4
      ctx.beginPath();
      ctx.arc(cx, cy - 32, 81, Math.PI * 0.95, Math.PI * 2.05);
      ctx.bezierCurveTo(cx + 76, cy - 2, cx + 54, cy - 18, cx + 36, cy - 30);
      ctx.quadraticCurveTo(cx + 10, cy - 12, cx - 8, cy - 34);
      ctx.quadraticCurveTo(cx - 30, cy - 12, cx - 48, cy - 28);
      ctx.bezierCurveTo(cx - 62, cy - 12, cx - 76, cy, cx - 81, cy - 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hairStyle === 'curly_ramen') {
      for (const [bx, by, br] of [
        [cx - 56, cy - 48, 25],
        [cx - 22, cy - 66, 27],
        [cx + 14, cy - 68, 27],
        [cx + 50, cy - 50, 25],
        [cx - 70, cy - 24, 19],
        [cx + 70, cy - 24, 19],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (hairStyle === 'bald_tuft') {
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.ellipse(cx - 22, cy - 48, 20, 9, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hairColor;
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 76);
      ctx.quadraticCurveTo(cx + 14, cy - 98, cx + 24, cy - 84);
      ctx.stroke();
    }

    // Vệt sáng bóng tóc dịu + sợi highlight nhẹ kiểu NPC
    if (hairStyle !== 'bald_tuft') {
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.34)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 36, 54, Math.PI * 1.24, Math.PI * 1.62);
      ctx.stroke();
    }

    // Lông mày ngắn mảnh nằm tự nhiên phía trên mắt
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    if (expression === 'shock') {
      ctx.beginPath();
      ctx.arc(lx, eyeY - 22, 11, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, eyeY - 22, 11, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (expression === 'derp') {
      ctx.beginPath();
      ctx.moveTo(lx - 9, eyeY - 19);
      ctx.lineTo(lx + 9, eyeY - 23);
      ctx.moveTo(rx - 9, eyeY - 18);
      ctx.lineTo(rx + 9, eyeY - 20);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(lx - 8, eyeY - 19);
      ctx.quadraticCurveTo(lx, eyeY - 23, lx + 8, eyeY - 19);
      ctx.moveTo(rx - 8, eyeY - 19);
      ctx.quadraticCurveTo(rx, eyeY - 23, rx + 8, eyeY - 19);
      ctx.stroke();
    }

    ctx.restore();

    // Phụ kiện đội chồng lên trên cùng
    this.drawAccessoryOverlay(ctx, accessory);
  }

  private drawAccessoryOverlay(ctx: CanvasRenderingContext2D, accessory: AccessoryId): void {
    const BASE = 256;
    const cx = BASE / 2;
    const cy = BASE / 2 + 18;
    ctx.save();
    ctx.scale(FACE_SIZE / BASE, FACE_SIZE / BASE);
    ctx.strokeStyle = '#582b26';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (accessory === 'non_la') {
      // Nón lá nghiêng nhẹ có duyên chuẩn M's Farm
      ctx.save();
      ctx.translate(cx, cy - 42);
      ctx.rotate(-0.07);
      ctx.strokeStyle = '#e5595d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-60, 6);
      ctx.quadraticCurveTo(0, 114, 60, 6);
      ctx.stroke();

      ctx.strokeStyle = '#582b26';
      ctx.lineWidth = 4.4;
      const hatG = ctx.createLinearGradient(-90, -82, 90, 10);
      hatG.addColorStop(0, '#fff2c4');
      hatG.addColorStop(1, '#dfc07c');
      ctx.fillStyle = hatG;
      ctx.beginPath();
      ctx.moveTo(-108, 4);
      ctx.lineTo(0, -82);
      ctx.lineTo(108, 4);
      ctx.quadraticCurveTo(0, 20, -108, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#b99352';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-70, -28);
      ctx.lineTo(70, -28);
      ctx.moveTo(-38, -56);
      ctx.lineTo(38, -56);
      ctx.stroke();
      ctx.restore();
    } else if (accessory === 'kinh_ram') {
      const gx = cx + 6;
      const gy = cy + 2;
      ctx.strokeStyle = '#582b26';
      ctx.fillStyle = 'rgba(42, 54, 66, 0.9)';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.ellipse(gx - 28, gy, 21, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(gx + 28, gy, 21, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx - 7, gy - 2);
      ctx.quadraticCurveTo(gx, gy - 8, gx + 7, gy - 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx - 38, gy - 7);
      ctx.lineTo(gx - 27, gy + 4);
      ctx.moveTo(gx + 18, gy - 7);
      ctx.lineTo(gx + 29, gy + 4);
      ctx.stroke();
    } else if (accessory === 'mu_tai_beo') {
      ctx.save();
      ctx.translate(cx - 4, cy - 58);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#bf7a6b';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.ellipse(0, 14, 92, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-56, -34, 112, 48, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe5aa';
      ctx.fillRect(-54, -2, 108, 12);
      ctx.restore();
    } else if (accessory === 'hoa_su') {
      const fx = cx + 62;
      const fy = cy - 54;
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(a) * 16, fy + Math.sin(a) * 16, 12, 9, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#f5b041';
      ctx.beginPath();
      ctx.arc(fx, fy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  public renderCheckinPolaroidDataUrl(
    tripState: TripState,
    pose: CheckinPose,
    phaserCanvas: HTMLCanvasElement | null,
    localSlot: TripState['connectedSlots'][number] = 'player',
  ): string {
    const out = document.createElement('canvas');
    out.width = 720;
    out.height = 880;
    const ctx = out.getContext('2d')!;

    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(0, 0, 720, 880);
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 710, 870);

    ctx.fillStyle = '#d9eef5';
    ctx.fillRect(36, 36, 648, 520);
    if (phaserCanvas) {
      ctx.drawImage(phaserCanvas, 36, 36, 648, 520);
    }
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 648, 520);

    ctx.fillStyle = 'rgba(245, 176, 65, 0.72)';
    ctx.save();
    ctx.translate(60, 44);
    ctx.rotate(-0.35);
    ctx.fillRect(-38, -12, 76, 24);
    ctx.restore();

    ctx.save();
    ctx.translate(660, 44);
    ctx.rotate(0.35);
    ctx.fillRect(-38, -12, 76, 24);
    ctx.restore();

    const localChar = tripState.characters[localSlot] ?? tripState.characters.player;
    const insetFace = this.getUpdatedFaceCanvas(localChar.appearance, true);
    ctx.save();
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(524, 404, 142, 142);
    ctx.drawImage(insetFace, 531, 411, 128, 128);
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 4;
    ctx.strokeRect(524, 404, 142, 142);
    ctx.restore();

    ctx.save();
    ctx.translate(155, 118);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#e05a47';
    ctx.lineWidth = 4;
    ctx.strokeRect(-105, -28, 210, 56);
    ctx.fillStyle = '#e05a47';
    ctx.font = 'bold 22px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ĐI CHỮA LÀNH', 0, 8);
    ctx.restore();

    const poseLabelMap: Record<CheckinPose, string> = {
      normal: 'Đứng Chill Sống Ảo',
      heart: 'Tạo Dáng Thả Tim',
      peace: 'Giơ Tay Chữ V',
      handstand: 'Trồng Cây Chuối Mạo Hiểm',
    };

    ctx.fillStyle = '#2c241e';
    ctx.font = 'bold 27px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CẦU VÀNG — BÀ NÀ HILLS, ĐÀ NẴNG', 40, 616);

    ctx.font = '20px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#5c4d42';
    ctx.fillText(
      `Tư thế: ${poseLabelMap[pose]}  |  Tổ đội: ${tripState.connectedSlots.length}P  |  Sóng: ${tripState.signalStrength}`,
      40,
      658,
    );

    const p = localChar.physiology;
    const statusLine = `U đầu: Cấp ${p.bruiseLevel}  •  Áo mặc chồng: ${p.extraShirtLayers} lớp  •  Quỹ còn: ${formatVnd(tripState.budgetVnd)}`;
    ctx.fillStyle = '#2e7d5b';
    ctx.font = 'bold 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText(statusLine, 40, 702);

    ctx.fillStyle = '#e05a47';
    ctx.font = 'italic 19px "Be Vietnam Pro", sans-serif';
    ctx.fillText(
      p.bruiseLevel > 0 || p.extraShirtLayers > 0 || p.sunburnLevel > 0
        ? '"Đi chữa lành nhưng mặt sưng, cháy nắng & mặc cả tủ đồ trên người!"'
        : '"Chuyến đi bình yên đáng ngờ... khoan đã, về nhà xem Sao Kê!"',
      40,
      754,
    );

    ctx.fillStyle = '#645549';
    ctx.font = '15px "JetBrains Mono", monospace';
    ctx.fillText('dichualanh.coop • #DiChuaLanh #DaNang', 40, 830);

    return out.toDataURL('image/png');
  }
}

let sharedMaskCanvas: HTMLCanvasElement | null = null;

function createScratchMask(
  source: HTMLCanvasElement,
  color: string,
  reuseCtx?: CanvasRenderingContext2D,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  if (!sharedMaskCanvas) {
    sharedMaskCanvas = document.createElement('canvas');
    sharedMaskCanvas.width = FACE_SIZE;
    sharedMaskCanvas.height = FACE_SIZE;
  }
  const ctx = reuseCtx ?? sharedMaskCanvas.getContext('2d')!;
  ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
  ctx.globalCompositeOperation = 'source-over';
  return [sharedMaskCanvas, ctx];
}

export const faceCamService = new FaceCamService();
