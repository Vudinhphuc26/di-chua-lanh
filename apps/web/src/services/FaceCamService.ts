import {
  formatVnd,
  type CheckinPose,
  type FallbackFacePreset,
  type TripState,
} from '@dichualanh/shared';

const FACE_SIZE = 128;

export class FaceCamService {
  private videoEl: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private faceCanvas: HTMLCanvasElement;
  private faceCtx: CanvasRenderingContext2D;
  public isCameraActive = false;
  public cameraStatusText = 'Đang dùng mặt vẽ tay (bấm Bật Camera để ghép mặt thật)';

  constructor() {
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = FACE_SIZE;
    this.faceCanvas.height = FACE_SIZE;
    const ctx = this.faceCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('Không khởi tạo được Canvas 2D cho FaceCamService');
    }
    this.faceCtx = ctx;
  }

  public async startCamera(): Promise<boolean> {
    if (this.isCameraActive) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.cameraStatusText = 'Trình duyệt không hỗ trợ Webcam — Tự động dùng mặt vẽ tay.';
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
      this.cameraStatusText = 'Camera thật đang hoạt động — Mặt bạn đã ghép lên nhân vật!';
      return true;
    } catch {
      this.isCameraActive = false;
      this.cameraStatusText =
        'Chưa cấp quyền hoặc không tìm thấy Webcam — Tiếp tục với mặt vẽ tay siêu lầy.';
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

  /**
   * Vẽ khuôn mặt hiện tại (Webcam thật cắt oval hoặc Fallback vẽ tay) lên canvas chuẩn 128x128.
   */
  public getUpdatedFaceCanvas(
    preset: FallbackFacePreset,
    skinTone = '#ffe0bd',
    isBuddy = false,
  ): HTMLCanvasElement {
    const ctx = this.faceCtx;
    ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);

    if (
      !isBuddy &&
      this.isCameraActive &&
      this.videoEl &&
      this.videoEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(FACE_SIZE / 2, FACE_SIZE / 2, 54, 60, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Lật gương webcam để biểu cảm tự nhiên như soi gương
      ctx.translate(FACE_SIZE, 0);
      ctx.scale(-1, 1);
      const vw = this.videoEl.videoWidth || 256;
      const vh = this.videoEl.videoHeight || 256;
      const side = Math.min(vw, vh);
      const sx = (vw - side) / 2;
      const sy = (vh - side) / 2;
      ctx.drawImage(this.videoEl, sx, sy, side, side, 0, 0, FACE_SIZE, FACE_SIZE);
      ctx.restore();

      // Viền nét chì cozy quanh mặt thật
      ctx.strokeStyle = '#2c241e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(FACE_SIZE / 2, FACE_SIZE / 2, 54, 60, 0, 0, Math.PI * 2);
      ctx.stroke();
      return this.faceCanvas;
    }

    this.drawHandDrawnFace(ctx, preset, skinTone, isBuddy);
    return this.faceCanvas;
  }

  private drawHandDrawnFace(
    ctx: CanvasRenderingContext2D,
    preset: FallbackFacePreset,
    skinTone: string,
    isBuddy: boolean,
  ): void {
    const cx = FACE_SIZE / 2;
    const cy = FACE_SIZE / 2;

    // Đầu nền màu da
    ctx.fillStyle = skinTone;
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 50, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tóc chỏm hài hước
    ctx.fillStyle = isBuddy ? '#3d2c22' : '#231b16';
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 44, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx + 22, cy - 30);
    ctx.lineTo(cx, cy - 20);
    ctx.lineTo(cx - 24, cy - 30);
    ctx.closePath();
    ctx.fill();

    // Má hồng
    ctx.fillStyle = 'rgba(224, 90, 71, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - 26, cy + 12, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 12, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2c241e';
    ctx.fillStyle = '#2c241e';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    if (preset === 'laugh') {
      // Mắt cười ^_^
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 2, 8, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 18, cy - 2, 8, Math.PI, 0);
      ctx.stroke();
      // Miệng cười ngoác
      ctx.fillStyle = '#e05a47';
      ctx.beginPath();
      ctx.arc(cx, cy + 16, 16, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (preset === 'shock') {
      // Mắt trợn tròn O_O
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 4, 10, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2c241e';
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 4, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 22, 8, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (preset === 'derp') {
      // Mắt lé tấu hài
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 4, 9, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2c241e';
      ctx.beginPath();
      ctx.arc(cx - 14, cy - 2, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 14, cy - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // Lè lưỡi
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 16);
      ctx.lineTo(cx + 14, cy + 16);
      ctx.stroke();
      ctx.fillStyle = '#e05a47';
      ctx.beginPath();
      ctx.arc(cx + 4, cy + 19, 6, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      // Chill mặc định
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 4, 4, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + 13, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  /**
   * Kết xuất ảnh Polaroid 720x880 để tải xuống PNG hoặc chia sẻ mạng xã hội.
   */
  public renderCheckinPolaroidDataUrl(
    tripState: TripState,
    pose: CheckinPose,
    phaserCanvas: HTMLCanvasElement | null,
  ): string {
    const out = document.createElement('canvas');
    out.width = 720;
    out.height = 880;
    const ctx = out.getContext('2d');
    if (!ctx) return '';

    // Nền giấy Polaroid ấm
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(0, 0, 720, 880);
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 710, 870);

    // Khung ảnh cảnh Cầu Vàng chụp từ Phaser
    ctx.fillStyle = '#d9eef5';
    ctx.fillRect(36, 36, 648, 520);
    if (phaserCanvas) {
      ctx.drawImage(phaserCanvas, 36, 36, 648, 520);
    }
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 648, 520);

    // Góc inset mặt cận cảnh
    const insetFace = this.getUpdatedFaceCanvas(tripState.characters.player.fallbackFace);
    ctx.save();
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(524, 404, 142, 142);
    ctx.drawImage(insetFace, 531, 411, 128, 128);
    ctx.strokeStyle = '#2c241e';
    ctx.lineWidth = 4;
    ctx.strokeRect(524, 404, 142, 142);
    ctx.restore();

    // Tem dấu đỏ "ĐI CHỮA LÀNH"
    ctx.save();
    ctx.translate(155, 110);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#e05a47';
    ctx.lineWidth = 4;
    ctx.strokeRect(-105, -28, 210, 56);
    ctx.fillStyle = '#e05a47';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ĐI CHỮA LÀNH', 0, 8);
    ctx.restore();

    // Chú thích chân ảnh
    const poseLabelMap: Record<CheckinPose, string> = {
      normal: 'Đứng Chill Sống Ảo',
      heart: 'Tạo Dáng Thả Tim',
      peace: 'Giơ Tay Chữ V',
      handstand: 'Trồng Cây Chuối Mạo Hiểm',
    };

    ctx.fillStyle = '#2c241e';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('CẦU VÀNG — BÀ NÀ HILLS, ĐÀ NẴNG', 40, 616);

    ctx.font = '21px sans-serif';
    ctx.fillStyle = '#5c4d42';
    ctx.fillText(`Tư thế: ${poseLabelMap[pose]}  |  Sóng: ${tripState.signalStrength}`, 40, 658);

    const p = tripState.characters.player.physiology;
    const statusLine = `U đầu: Cấp ${p.bruiseLevel}  •  Áo mặc chồng: ${p.extraShirtLayers} lớp  •  Quỹ còn: ${formatVnd(tripState.budgetVnd)}`;
    ctx.fillStyle = '#2e7d5b';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(statusLine, 40, 702);

    ctx.fillStyle = '#e05a47';
    ctx.font = 'italic 20px sans-serif';
    ctx.fillText(
      p.bruiseLevel > 0 || p.extraShirtLayers > 0
        ? '"Đi chữa lành nhưng mặt sưng & mặc cả tủ đồ trên người!"'
        : '"Chuyến đi bình yên đáng ngờ... khoan đã, về nhà xem Sao Kê!"',
      40,
      754,
    );

    ctx.fillStyle = '#645549';
    ctx.font = '16px monospace';
    ctx.fillText('dichualanh.prototype • #DiChuaLanh #DaNang', 40, 830);

    return out.toDataURL('image/png');
  }
}

export const faceCamService = new FaceCamService();
