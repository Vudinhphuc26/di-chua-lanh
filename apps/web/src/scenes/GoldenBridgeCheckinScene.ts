import Phaser from 'phaser';
import {
  buildFinalSettlement,
  formatVnd,
  type CheckinPose,
  type FallbackFacePreset,
} from '@dichualanh/shared';
import { PaperDollActor } from '../entities/PaperDollActor';
import { faceCamService } from '../services/FaceCamService';
import { gameStore } from '../state/gameStore';

export class GoldenBridgeCheckinScene extends Phaser.Scene {
  private player!: PaperDollActor;
  private buddy!: PaperDollActor;
  private countdownText!: Phaser.GameObjects.Text;
  private flashRect!: Phaser.GameObjects.Rectangle;
  private latestPolaroidUrl = '';
  private countdownRunning = false;
  private unsubscribe?: () => void;

  constructor() {
    super('GoldenBridgeCheckinScene');
  }

  public create(): void {
    gameStore.trip.currentScene = 'golden_bridge';
    this.drawGoldenBridgeBackdrop();

    this.player = new PaperDollActor(this, 430, 395, gameStore.trip.characters.player);
    this.buddy = new PaperDollActor(this, 535, 395, gameStore.trip.characters.buddy);

    this.countdownText = this.add
      .text(480, 175, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '78px',
        fontStyle: 'bold',
        color: '#e05a47',
        stroke: '#fff8ea',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setDepth(6000)
      .setVisible(false);

    this.flashRect = this.add
      .rectangle(480, 270, 960, 540, 0xffffff, 0)
      .setDepth(6500);

    this.unsubscribe = gameStore.subscribe(() => {
      this.player.syncFromState(gameStore.trip.characters.player, gameStore.activePose);
      this.buddy.syncFromState(gameStore.trip.characters.buddy, gameStore.activePose);
      this.renderSidePanel();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribe?.();
      this.closeModal();
    });

    gameStore.notify();
  }

  private drawGoldenBridgeBackdrop(): void {
    const g = this.add.graphics();

    // Bầu trời mây mù Bà Nà Hills
    g.fillGradientStyle(0x9bd4ec, 0x9bd4ec, 0xfff0d4, 0xfff0d4, 1);
    g.fillRect(0, 0, 960, 540);

    // Dãy núi mờ phía xa
    g.fillStyle(0x6e9c8c, 0.7);
    g.fillTriangle(0, 370, 190, 120, 410, 370);
    g.fillStyle(0x558474, 0.85);
    g.fillTriangle(310, 370, 610, 100, 920, 370);

    // Mây bồng bềnh
    g.fillStyle(0xffffff, 0.75);
    for (const [cx, cy, r] of [
      [140, 110, 38],
      [180, 105, 45],
      [760, 95, 42],
      [810, 102, 34],
    ]) {
      g.fillCircle(cx, cy, r);
    }

    // Bàn tay đá khổng lồ nâng Cầu Vàng
    g.fillStyle(0x9b9286, 1);
    g.lineStyle(3, 0x2c241e, 1);
    g.fillRoundedRect(210, 395, 115, 150, 24);
    g.strokeRoundedRect(210, 395, 115, 150, 24);
    g.fillRoundedRect(635, 395, 115, 150, 24);
    g.strokeRoundedRect(635, 395, 115, 150, 24);

    // Thân Cầu Vàng uốn cong
    g.fillStyle(0xf5b041, 1);
    g.fillRect(0, 368, 960, 56);
    g.strokeRect(-4, 368, 968, 56);

    // Lan can cầu vàng
    g.lineStyle(4, 0xd48806, 1);
    g.lineBetween(0, 342, 960, 342);
    for (let x = 20; x < 960; x += 48) {
      g.lineBetween(x, 342, x, 368);
    }

    this.add
      .text(24, 18, 'CẦU VÀNG ĐÀ NẴNG • 09:20 — SÓNG YẾU (E) • CHECK-IN GHÉP MẶT AR', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2c241e',
        backgroundColor: '#f5b041',
        padding: { x: 10, y: 5 },
      })
      .setDepth(5000);
  }

  private renderSidePanel(): void {
    const panel = document.getElementById('side-panel');
    if (!panel || gameStore.trip.currentScene !== 'golden_bridge') return;

    const p = gameStore.trip.characters.player;
    const poseButtons: Array<{ id: CheckinPose; label: string }> = [
      { id: 'normal', label: '😎 Đứng Chill' },
      { id: 'heart', label: '🫶 Thả Tim' },
      { id: 'peace', label: '✌️ Giơ Chữ V' },
      { id: 'handstand', label: '🤸 Trồng Cây Chuối' },
    ];

    const fallbackButtons: Array<{ id: FallbackFacePreset; label: string }> = [
      { id: 'chill', label: '🙂 Chill' },
      { id: 'laugh', label: '😆 Cười Nắc Nẻ' },
      { id: 'shock', label: '😱 Trợn Mắt' },
      { id: 'derp', label: '🤪 Tấu Hài' },
    ];

    panel.innerHTML = `
      <div class="panel-section">
        <h3>📸 Studio Ghép Mặt Camera Thật (AR)</h3>
        <div class="cam-preview-badge">${faceCamService.cameraStatusText}</div>
        <div class="btn-row">
          <button class="btn btn-coastal" id="btn-toggle-cam">
            ${faceCamService.isCameraActive ? '📷 Tắt Webcam' : '📷 Bật Webcam Ghép Mặt Thật'}
          </button>
        </div>
        <p class="subtle-note">Hoặc chọn biểu cảm vẽ tay nếu không bật Camera:</p>
        <div class="btn-row">
          ${fallbackButtons
            .map(
              (f) =>
                `<button class="btn ${p.fallbackFace === f.id ? 'btn-amber' : ''}" data-face-id="${f.id}">${f.label}</button>`,
            )
            .join('')}
        </div>
      </div>

      <div class="panel-section">
        <h3>🕺 Tư Thế Chụp Ảnh Nhóm</h3>
        <div class="btn-row">
          ${poseButtons
            .map(
              (pose) =>
                `<button class="btn ${gameStore.activePose === pose.id ? 'btn-primary' : ''}" data-pose-id="${pose.id}">${pose.label}</button>`,
            )
            .join('')}
        </div>
        <p class="subtle-note">
          Lưu ý: Mọi vết u đầu (${p.physiology.bruiseLevel}) và áo mặc chồng (${p.physiology.extraShirtLayers} lớp) từ chặng trước đều in thẳng vào ảnh!
        </p>
        <button class="btn btn-danger btn-full" id="btn-snap-polaroid" ${this.countdownRunning ? 'disabled' : ''}>
          📸 Đếm Ngược 3 - 2 - 1 Chụp Ảnh Kỷ Niệm!
        </button>
        ${
          this.latestPolaroidUrl
            ? `<button class="btn btn-amber btn-full" id="btn-open-polaroid">🖼️ Xem Lại & Tải Ảnh Polaroid (${gameStore.trip.checkinPhotosCount})</button>`
            : ''
        }
      </div>

      <button class="btn btn-primary btn-full" id="btn-finish-settlement">
        🧾 Kết Thúc Tour Về Hà Nội & Xem Sao Kê!
      </button>
    `;

    panel.querySelector('#btn-toggle-cam')?.addEventListener('click', async () => {
      if (faceCamService.isCameraActive) {
        faceCamService.stopCamera();
      } else {
        await faceCamService.startCamera();
      }
      gameStore.notify();
    });

    panel.querySelectorAll<HTMLButtonElement>('[data-face-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const faceId = btn.dataset.faceId as FallbackFacePreset;
        gameStore.setFallbackFace(faceId);
      });
    });

    panel.querySelectorAll<HTMLButtonElement>('[data-pose-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gameStore.activePose = btn.dataset.poseId as CheckinPose;
        gameStore.notify();
      });
    });

    panel.querySelector('#btn-snap-polaroid')?.addEventListener('click', () => {
      this.startCountdownAndSnap();
    });

    panel.querySelector('#btn-open-polaroid')?.addEventListener('click', () => {
      this.openPolaroidModal();
    });

    panel.querySelector('#btn-finish-settlement')?.addEventListener('click', () => {
      this.openSettlementModal();
    });
  }

  private startCountdownAndSnap(): void {
    if (this.countdownRunning) return;
    this.countdownRunning = true;
    this.renderSidePanel();

    const steps = ['3', '2', '1', 'CHỤP!'];
    let idx = 0;

    const tick = () => {
      if (!this.scene || !this.countdownText) return;
      this.countdownText.setText(steps[idx]).setVisible(true);
      idx++;
      if (idx < steps.length) {
        this.time.delayedCall(450, tick);
      } else {
        this.time.delayedCall(250, () => {
          this.countdownText.setVisible(false);
          this.flashRect.setAlpha(0.95);
          this.tweens.add({
            targets: this.flashRect,
            alpha: 0,
            duration: 320,
          });
          this.latestPolaroidUrl = faceCamService.renderCheckinPolaroidDataUrl(
            gameStore.trip,
            gameStore.activePose,
            this.game.canvas,
          );
          gameStore.trip.checkinPhotosCount += 1;
          gameStore.trip.lastEventMessage =
            'Tách! Đã lưu ảnh kỷ niệm Cầu Vàng kèm biểu cảm khuôn mặt thật!';
          this.countdownRunning = false;
          gameStore.notify();
          this.openPolaroidModal();
        });
      }
    };

    tick();
  }

  private openPolaroidModal(): void {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot || !this.latestPolaroidUrl) return;

    modalRoot.classList.remove('hidden');
    modalRoot.innerHTML = `
      <div class="modal-card">
        <h2>📸 Ảnh Check-in Kỷ Niệm Cầu Vàng</h2>
        <img class="polaroid-preview" src="${this.latestPolaroidUrl}" alt="Polaroid Check-in Đi Chữa Lành" />
        <div class="btn-row" style="justify-content:center;">
          <a class="btn btn-primary" href="${this.latestPolaroidUrl}" download="di-chua-lanh-cau-vang.png">
            ⬇️ Tải Ảnh PNG Về Máy
          </a>
          <button class="btn" id="btn-close-polaroid">Đóng</button>
        </div>
      </div>
    `;

    modalRoot.querySelector('#btn-close-polaroid')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  private openSettlementModal(): void {
    const settlement = buildFinalSettlement(gameStore.trip);
    gameStore.notify();

    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const ledgerRows = settlement.ledger
      .map(
        (entry) => `
          <div class="receipt-row">
            <span>[${entry.timestampLabel}] ${entry.title}</span>
            <span class="neg">${entry.amountVnd < 0 ? formatVnd(entry.amountVnd) : 'Tịch thu'}</span>
          </div>
        `,
      )
      .join('');

    modalRoot.classList.remove('hidden');
    modalRoot.innerHTML = `
      <div class="modal-card">
        <h2>🧾 TỜ SAO KÊ CHUYẾN ĐI CHỮA LÀNH</h2>
        <div class="cam-preview-badge">🏆 Danh hiệu: ${settlement.tripTitle}</div>
        ${
          settlement.homeBillsTriggered.length > 0
            ? `<div class="xray-box alarm">
                <strong>💥 BẤT NGỜ KHI VỀ ĐẾN HÀ NỘI:</strong>
                <ul class="finding-list">
                  ${settlement.homeBillsTriggered.map((b) => `<li>${b}</li>`).join('')}
                </ul>
              </div>`
            : `<div class="xray-box">✨ Nhà cửa ở Hà Nội an toàn tuyệt đối vì bạn đã tắt điện khóa nước!</div>`
        }
        <div class="receipt-paper">
          <div class="receipt-row">
            <strong>Quỹ khởi điểm ban đầu</strong>
            <strong>${formatVnd(settlement.initialBudgetVnd)}</strong>
          </div>
          ${ledgerRows}
          <div class="receipt-row" style="border-bottom:none;padding-top:6px;font-size:0.95rem;">
            <strong>SỐ DƯ CUỐI CHUYẾN</strong>
            <strong class="${settlement.isBroke ? 'neg' : ''}">${formatVnd(settlement.remainingBudgetVnd)}</strong>
          </div>
        </div>
        ${
          settlement.brokeConsequence
            ? `<div class="xray-box alarm">🍽️ <strong>KẾT CỤC PHÁ SẢN:</strong> ${settlement.brokeConsequence}</div>`
            : ''
        }
        <div class="btn-row">
          <button class="btn btn-primary" id="btn-replay-trip">🔄 Đi Lại Chuyến Mới</button>
          <button class="btn" id="btn-close-settlement">Đóng xem tiếp Cầu Vàng</button>
        </div>
      </div>
    `;

    modalRoot.querySelector('#btn-replay-trip')?.addEventListener('click', () => {
      this.closeModal();
      faceCamService.stopCamera();
      gameStore.resetTrip();
      this.scene.start('HomePackingScene');
    });

    modalRoot.querySelector('#btn-close-settlement')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  private closeModal(): void {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    }
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.player.stepAnimation(dt, 0, 0);
    this.buddy.stepAnimation(dt, 0, 0);
  }
}
