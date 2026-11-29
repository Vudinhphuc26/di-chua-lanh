import Phaser from 'phaser';
import {
  HOME_ITEMS_CATALOG,
  buildFinalSettlement,
  formatVnd,
  type CharacterId,
  type CheckinPose,
  type FxEvent,
} from '@dichualanh/shared';
import { ensureFallbackPropTextures, registerGameArtTextures } from '../art/ItemSprites';
import { preloadSceneBackdrop, registerVectorBackdrop } from '../art/VectorBackdrops';
import { PaperDollActor } from '../entities/PaperDollActor';
import { coopClient } from '../services/CoopClient';
import { faceCamService } from '../services/FaceCamService';
import { juiceService } from '../services/JuiceService';
import { soundManager } from '../services/SoundManager';
import { gameStore } from '../state/gameStore';
import { uiIcon } from '../ui/GameUiIcons';
import { closeModal, openModal } from '../ui/ModalStack';
import { msGrassHillsSvg, msPeekCharacterSvg, msRainbowHeaderSvg } from '../ui/MsFarmOrnaments';
import {
  closeQuickPopover,
  getActivePopoverKey,
  openQuickPopover,
} from '../ui/QuickPopover';
import { openTravelTrunkModal } from '../ui/TravelTrunkModal';

export class GoldenBridgeCheckinScene extends Phaser.Scene {
  private actors = new Map<CharacterId, PaperDollActor>();
  private countdownText!: Phaser.GameObjects.Text;
  private flashRect!: Phaser.GameObjects.Rectangle;
  private latestPolaroidUrl = '';
  private countdownRunning = false;
  private faceSyncTimer?: ReturnType<typeof setInterval>;
  private unsubscribe?: () => void;

  constructor() {
    super('GoldenBridgeCheckinScene');
  }

  public preload(): void {
    preloadSceneBackdrop(this, 'bg_golden_bridge');
    registerGameArtTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
  }

  public create(): void {
    gameStore.trip.currentScene = 'golden_bridge';
    if (!this.textures.exists('bg_golden_bridge')) {
      registerVectorBackdrop(this, 'bg_golden_bridge');
    }
    ensureFallbackPropTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
    this.actors.clear();
    this.drawGoldenBridgeBackdrop();
    this.syncRosterActors();

    this.countdownText = this.add
      .text(960, 340, '', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '150px',
        fontStyle: 'bold',
        color: '#f24c38',
        stroke: '#fff9eb',
        strokeThickness: 24,
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(6000)
      .setVisible(false);

    this.flashRect = this.add
      .rectangle(960, 540, 1920, 1080, 0xffffff, 0)
      .setDepth(6500);

    this.input.on('pointerdown', () => {
      closeQuickPopover();
    });

    this.faceSyncTimer = setInterval(() => {
      if (coopClient.isConnected && faceCamService.isCameraActive) {
        const localChar =
          gameStore.trip.characters[gameStore.localSlot] ?? gameStore.trip.characters.player;
        const dataUrl = faceCamService.captureCompactDataUrl(localChar.appearance);
        if (dataUrl) {
          coopClient.send({ type: 'action_face_snapshot', dataUrl });
        }
      }
    }, 1200);

    this.unsubscribe = gameStore.subscribe((_state, fx) => {
      this.syncRosterActors();
      if (fx) this.handleFxEvent(fx);
      if (gameStore.roomSnapshot.settlementOpen) {
        this.openSettlementModal(false);
      }
      this.renderCornerHud();
      if (getActivePopoverKey() === 'bridge_pose') {
        this.openPosePopover();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.faceSyncTimer) {
        clearInterval(this.faceSyncTimer);
        this.faceSyncTimer = undefined;
      }
      this.unsubscribe?.();
      closeQuickPopover();
      closeModal();
    });

    gameStore.notify();
  }

  private syncRosterActors(): void {
    const slots = new Set<CharacterId>(['player', 'buddy', ...gameStore.trip.connectedSlots]);
    const xMap: Record<CharacterId, number> = {
      player: 705,
      buddy: 905,
      p3: 520,
      p4: 1080,
    };
    for (const slot of slots) {
      const charState = gameStore.trip.characters[slot];
      if (!charState) continue;
      if (!this.actors.has(slot)) {
        const actor = new PaperDollActor(this, xMap[slot], 900, charState);
        this.actors.set(slot, actor);
      }
      this.actors.get(slot)?.syncFromState(charState, gameStore.activePose);
    }
  }

  private handleFxEvent(fx: FxEvent): void {
    if (fx.type === 'countdown_snap') {
      this.runCountdownAnimation();
    }
  }

  private drawGoldenBridgeBackdrop(): void {
    // Tầng 0 (Depth 0): Bầu trời bình minh, dãy núi Bà Nà sương mù & dây cáp treo (AI 4K Upscaled)
    const skyKey = this.textures.exists('bg_bridge_sky_mountains')
      ? 'bg_bridge_sky_mountains'
      : 'bg_golden_bridge';
    this.add.image(960, 540, skyKey).setDisplaySize(1920, 1080).setDepth(0);

    // Tầng 1 (Depth 8): Sương mù núi phía sau hai bàn tay đá
    if (this.textures.exists('fx_mist')) {
      this.add
        .particles(-180, 320, 'fx_mist', {
          y: { min: 220, max: 390 },
          speedX: { min: 24, max: 46 },
          scale: { min: 0.9, max: 1.45 },
          alpha: { start: 0.34, end: 0 },
          frequency: 1400,
          lifespan: 16000,
        })
        .setDepth(8);
    }

    // Tầng 2 (Depth 14): Cabin cáp treo trượt chính xác theo dây cáp (-50, 484) -> (1970, 14) PHÍA SAU bàn tay đá
    const makeCabin = (tStart: number, texKey: string) => {
      const startX = -50 + tStart * 2020;
      const startY = 484 - tStart * 470;
      const cabin = this.add
        .image(startX, startY, texKey)
        .setDisplaySize(96, 96)
        .setOrigin(0.5, 0.08)
        .setDepth(14);

      this.tweens.add({
        targets: cabin,
        x: 1970,
        y: 14,
        duration: Math.max(4000, Math.round((1 - tStart) * 26000)),
        ease: 'Linear',
        onComplete: () => {
          cabin.setPosition(-50, 484);
          this.tweens.add({
            targets: cabin,
            x: 1970,
            y: 14,
            duration: 26000,
            repeat: -1,
            ease: 'Linear',
            onRepeat: () => {
              cabin.setPosition(-50, 484);
            },
          });
        },
      });
    };
    if (this.textures.exists('prop_cablecar_red') && this.textures.exists('prop_cablecar_gold')) {
      makeCabin(0.42, 'prop_cablecar_red');
      makeCabin(0.68, 'prop_cablecar_gold');
    }

    // Tầng 3 (Depth 20): Góc chính diện giữa Cầu Vàng + hai bàn tay đá rêu phong đối xứng (AI 4K Upscaled)
    const bridgeFgKey = this.textures.exists('bg_bridge_deck_hands')
      ? 'bg_bridge_deck_hands'
      : 'bg_golden_bridge';
    this.add.image(960, 540, bridgeFgKey).setDisplaySize(1920, 1080).setDepth(20);

    // Tầng 4 (Depth 45): Bụi nắng vàng sớm bay lơ lửng trên mặt cầu gỗ
    if (this.textures.exists('fx_dust')) {
      this.add.particles(960, 440, 'fx_dust', {
        x: { min: -780, max: 780 },
        y: { min: -240, max: 220 },
        speedX: { min: -16, max: 16 },
        speedY: { min: -18, max: -6 },
        scale: { start: 0.28, end: 0.06 },
        alpha: { start: 0.45, end: 0 },
        tint: 0xffe49b,
        frequency: 420,
        lifespan: 3800,
      }).setDepth(45);
    }
  }

  private openPosePopover(): void {
    const p = gameStore.trip.characters[gameStore.localSlot] ?? gameStore.trip.characters.player;
    const poseButtons: Array<{ id: CheckinPose; label: string }> = [
      { id: 'normal', label: 'Đứng Chill' },
      { id: 'heart', label: 'Thả Tim' },
      { id: 'peace', label: 'Giơ Chữ V' },
      { id: 'handstand', label: 'Trồng Cây Chuối' },
    ];

    openQuickPopover({
      key: 'bridge_pose',
      anchor: 'bottom-left',
      title: `TẠO DÁNG NHÓM (${gameStore.trip.connectedSlots.length}P)`,
      html: `
        <p class="subtle-note">
          U đầu cấp ${p.physiology.bruiseLevel} • Áo chồng ${p.physiology.extraShirtLayers} lớp • Cháy nắng cấp ${p.physiology.sunburnLevel}.
        </p>
        <div class="btn-row">
          ${poseButtons
            .map(
              (pose) =>
                `<button class="btn-cushion btn-mini ${gameStore.activePose === pose.id ? 'btn-lime' : 'btn-cream'}" data-pose-id="${pose.id}">${pose.label}</button>`,
            )
            .join('')}
        </div>
      `,
      onBind: (container) => {
        container.querySelectorAll<HTMLButtonElement>('[data-pose-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            soundManager.playUiClick();
            gameStore.dispatch({ type: 'action_set_pose', pose: btn.dataset.poseId as CheckinPose });
          });
        });
      },
    });
  }

  private renderCornerHud(): void {
    if (gameStore.trip.currentScene !== 'golden_bridge') return;

    const dockLeft = document.getElementById('hud-dock-left');
    const dockRight = document.getElementById('hud-dock-right');
    if (!dockLeft || !dockRight) return;

    const activePop = getActivePopoverKey();

    dockLeft.innerHTML = `
      <button class="squircle-tile tycoon-dock-tile" id="dock-tab-avatar" title="Tủ đồ & Camera AI">
        <span class="squircle-icon">${uiIcon('wardrobe', 38)}</span>
        <span class="squircle-label">Tủ Đồ</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile ${activePop === 'bridge_pose' ? 'active' : ''}" id="dock-tab-pose" data-popover-trigger="1" title="Chọn tư thế chụp ảnh">
        <span class="squircle-icon">${uiIcon('pose_heart', 38)}</span>
        <span class="squircle-label">Tạo Dáng</span>
      </button>

      ${
        this.latestPolaroidUrl
          ? `<button class="squircle-tile tycoon-dock-tile" id="btn-open-polaroid" title="Xem lại ảnh Polaroid">
              <span class="badge-count">${gameStore.trip.checkinPhotosCount}</span>
              <span class="squircle-icon">${uiIcon('photo_album', 38)}</span>
              <span class="squircle-label">Ảnh Chụp</span>
            </button>`
          : ''
      }

      <button class="squircle-tile tycoon-dock-tile" id="btn-finish-settlement" title="Xem tờ Sao Kê cuối chuyến">
        <span class="squircle-icon">${uiIcon('receipt_seal', 38)}</span>
        <span class="squircle-label">Sao Kê</span>
      </button>
    `;

    dockRight.innerHTML = `
      <button class="tycoon-hero-cta" id="btn-snap-polaroid" ${this.countdownRunning ? 'disabled' : ''}>
        <span class="hero-cta-icon">${uiIcon('camera_shutter', 36)}</span>
        <span class="primary-cta-text">CHỤP 3-2-1!</span>
      </button>
    `;

    dockLeft.querySelector('#dock-tab-avatar')?.addEventListener('click', () => {
      soundManager.playUiClick();
      openTravelTrunkModal('avatar');
    });

    dockLeft.querySelector('#dock-tab-pose')?.addEventListener('click', () => {
      soundManager.playUiClick();
      if (getActivePopoverKey() === 'bridge_pose') {
        closeQuickPopover();
      } else {
        this.openPosePopover();
      }
      this.renderCornerHud();
    });

    dockLeft.querySelector('#btn-open-polaroid')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeQuickPopover();
      this.openPolaroidModal();
    });

    dockLeft.querySelector('#btn-finish-settlement')?.addEventListener('click', () => {
      closeQuickPopover();
      this.openSettlementModal(true);
    });

    dockRight.querySelector('#btn-snap-polaroid')?.addEventListener('click', () => {
      closeQuickPopover();
      gameStore.dispatch({ type: 'action_trigger_countdown' });
    });
  }

  private runCountdownAnimation(): void {
    if (this.countdownRunning) return;
    this.countdownRunning = true;
    this.renderCornerHud();

    const steps = ['3', '2', '1', 'CHỤP!'];
    let idx = 0;

    const tick = () => {
      if (!this.scene || !this.countdownText) return;
      const isShutter = idx === steps.length - 1;
      soundManager.playCountdownTick(isShutter);
      this.countdownText.setText(steps[idx]).setVisible(true);
      juiceService.popScale(this, this.countdownText, 1.28, 0.85, 200);
      idx++;

      if (idx < steps.length) {
        this.time.delayedCall(450, tick);
      } else {
        this.time.delayedCall(250, () => {
          this.countdownText.setVisible(false);
          if (!juiceService.reduceMotion) {
            this.flashRect.setAlpha(0.65);
            this.tweens.add({
              targets: this.flashRect,
              alpha: 0,
              duration: 280,
            });
          }
          juiceService.addTrauma('small');
          juiceService.burstConfetti(this, 960, 620);

          this.latestPolaroidUrl = faceCamService.renderCheckinPolaroidDataUrl(
            gameStore.trip,
            gameStore.activePose,
            this.game.canvas,
            gameStore.localSlot,
          );
          this.countdownRunning = false;
          gameStore.dispatch({ type: 'action_photo_taken' });
          this.openPolaroidModal();
        });
      }
    };

    tick();
  }

  private openPolaroidModal(): void {
    if (!this.latestPolaroidUrl) return;
    const root = openModal(`
      <div class="ms-reward-modal">
        ${msRainbowHeaderSvg('CHECK-IN CẦU VÀNG')}
        ${msPeekCharacterSvg('left')}
        ${msPeekCharacterSvg('right')}
        <div class="ms-reward-body">
          <img class="polaroid-preview" src="${this.latestPolaroidUrl}" alt="Polaroid Check-in Đi Chữa Lành" />
          <div class="btn-row" style="justify-content:center;">
            <a class="btn-cushion btn-lime" style="text-decoration:none;" href="${this.latestPolaroidUrl}" download="di-chua-lanh-cau-vang.png">
              ${uiIcon('photo_album', 18)} TẢI ẢNH PNG VỀ MÁY
            </a>
            <button class="btn-cushion btn-cream" id="btn-close-polaroid">Đóng</button>
          </div>
        </div>
        ${msGrassHillsSvg()}
      </div>
    `);
    root?.querySelector('#btn-close-polaroid')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeModal();
    });
  }

  private openSettlementModal(triggerServerEval: boolean): void {
    if (triggerServerEval) {
      gameStore.dispatch({ type: 'action_open_settlement' });
      if (coopClient.isConnected) {
        return;
      }
    }

    const settlement = buildFinalSettlement(gameStore.trip);
    if (settlement.isBroke) {
      soundManager.playBrokeTrombone();
    } else if (settlement.homeBillsTriggered.length > 0) {
      soundManager.playCashPenalty();
    } else {
      soundManager.playUiClick();
    }

    const stars = settlement.isBroke ? 1 : settlement.homeBillsTriggered.length > 0 ? 2 : 3;
    const starsHtml = [0, 1, 2]
      .map((i) => uiIcon(i < stars ? 'star_gold' : 'star_empty', 42))
      .join('');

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

    const root = openModal(
      `
      <div class="ms-reward-modal">
        ${msRainbowHeaderSvg('TỔNG KẾT HÀNH TRÌNH')}
        ${msPeekCharacterSvg('left')}
        ${msPeekCharacterSvg('right')}
        <div class="ms-reward-body">
          <div class="star-rating-row" aria-label="Đánh giá ${stars} trên 3 sao">${starsHtml}</div>

          <div class="wax-title-badge">
            ${uiIcon('wax_seal', 28)}
            <span>Danh hiệu: ${settlement.tripTitle}</span>
          </div>

          ${
            settlement.homeBillsTriggered.length > 0
              ? `<div class="xray-box alarm">
                  <strong>BẤT NGỜ KHI VỀ ĐẾN HÀ NỘI:</strong>
                  <ul class="finding-list">
                    ${settlement.homeBillsTriggered.map((b) => `<li>${b}</li>`).join('')}
                  </ul>
                </div>`
              : `<div class="xray-box">Nhà cửa ở Hà Nội an toàn tuyệt đối vì bạn đã tắt điện khóa nước!</div>`
          }

          <div class="receipt-paper">
            <div class="receipt-row">
              <strong>Quỹ khởi điểm ban đầu</strong>
              <strong>${formatVnd(settlement.initialBudgetVnd)}</strong>
            </div>
            ${ledgerRows}
            <div class="receipt-row" style="border-bottom:none;padding-top:6px;font-size:0.96rem;">
              <strong>SỐ DƯ CUỐI CHUYẾN</strong>
              <strong class="${settlement.isBroke ? 'neg' : ''}">${formatVnd(settlement.remainingBudgetVnd)}</strong>
            </div>
          </div>

          ${
            settlement.brokeConsequence
              ? `<div class="xray-box alarm"><strong>KẾT CỤC PHÁ SẢN:</strong> ${settlement.brokeConsequence}</div>`
              : ''
          }
          <div class="btn-row">
            <button class="btn-cushion btn-lime btn-full" id="btn-replay-trip">
              ${uiIcon('check', 18)} ĐI LẠI CHUYẾN MỚI
            </button>
            <button class="btn-cushion btn-cream btn-full" id="btn-close-settlement">
              Đóng xem tiếp Cầu Vàng
            </button>
          </div>
        </div>
        ${msGrassHillsSvg()}
      </div>
    `,
      {
        onClose: () => {
          gameStore.roomSnapshot.settlementOpen = false;
        },
      },
    );
    if (!root) return;

    root.querySelector('#btn-replay-trip')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeModal();
      faceCamService.stopCamera();
      gameStore.resetTrip();
    });

    root.querySelector('#btn-close-settlement')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeModal();
    });
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    juiceService.stepTrauma(this, dt);
    for (const actor of this.actors.values()) {
      actor.stepAnimation(dt, 0, 0);
    }
  }
}
