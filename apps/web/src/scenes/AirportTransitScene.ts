import Phaser from 'phaser';
import {
  HOME_ITEMS_CATALOG,
  QUICK_CHAT_OPTIONS,
  evaluateAirportInspection,
  formatVnd,
  type CharacterId,
  type FxEvent,
} from '@dichualanh/shared';
import { ensureFallbackPropTextures, registerGameArtTextures } from '../art/ItemSprites';
import { preloadSceneBackdrop, registerVectorBackdrop } from '../art/VectorBackdrops';
import { PaperDollActor } from '../entities/PaperDollActor';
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

export class AirportTransitScene extends Phaser.Scene {
  private actors = new Map<CharacterId, PaperDollActor>();
  private scaleText!: Phaser.GameObjects.Text;
  private alarmBanner!: Phaser.GameObjects.Text;
  private beaconGlow!: Phaser.GameObjects.Arc;
  private quickChatTimer?: ReturnType<typeof setInterval>;
  private alarmPlayed = false;
  private unsubscribe?: () => void;

  constructor() {
    super('AirportTransitScene');
  }

  public preload(): void {
    preloadSceneBackdrop(this, 'bg_airport_noibai');
    registerGameArtTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
  }

  public create(): void {
    gameStore.trip.currentScene = 'airport';
    if (!this.textures.exists('bg_airport_noibai')) {
      registerVectorBackdrop(this, 'bg_airport_noibai');
    }
    ensureFallbackPropTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
    this.actors.clear();
    this.alarmPlayed = false;

    this.drawAirportHall();
    this.syncRosterActors();
    soundManager.playAirportChime();

    this.input.on('pointerdown', () => {
      closeQuickPopover();
    });

    this.unsubscribe = gameStore.subscribe((_state, fx) => {
      this.syncRosterActors();
      this.refreshAirportVisuals();
      if (fx) this.handleFxEvent(fx);
      if (gameStore.conflict.phase === 'quick_chat_battle') {
        this.openQuickChatModal();
      }
      this.renderCornerHud();

      const activePop = getActivePopoverKey();
      if (activePop === 'airport_xray') {
        this.openXrayPopover();
      } else if (activePop === 'airport_queue') {
        this.openQueuePopover();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearQuickChatTimer();
      this.unsubscribe?.();
      closeQuickPopover();
      closeModal();
    });

    gameStore.notify();
  }

  private syncRosterActors(): void {
    const slots = new Set<CharacterId>(['player', 'buddy', ...gameStore.trip.connectedSlots]);
    for (const slot of slots) {
      const charState = gameStore.trip.characters[slot];
      if (!charState) continue;
      if (!this.actors.has(slot)) {
        const idx = ['player', 'buddy', 'p3', 'p4'].indexOf(slot);
        const actor = new PaperDollActor(
          this,
          480 - idx * 115,
          870 + (idx % 2) * 32,
          charState,
        );
        this.actors.set(slot, actor);
      }
      this.actors.get(slot)?.syncFromState(charState);
    }
  }

  private handleFxEvent(fx: FxEvent): void {
    if (fx.type === 'friendly_fire' && fx.targetSlot) {
      const target = this.actors.get(fx.targetSlot);
      soundManager.playHeadBonk();
      juiceService.hitStop(this, 60, 0.08);
      juiceService.addTrauma('large');
      if (target) {
        juiceService.burstImpactParticles(this, target.x, target.y - 140, 'U ĐẦU!');
        target.triggerKnockback(-1);
        target.say('Á! Đấm nhau giữa sảnh Nội Bài!');
      }
    }
  }

  private drawAirportHall(): void {
    // Tầng 0: Bối cảnh sân bay bên ngoài kính (AI 4K Upscaled)
    const extKey = this.textures.exists('bg_airport_exterior')
      ? 'bg_airport_exterior'
      : 'bg_airport_noibai';
    this.add.image(960, 540, extKey).setDisplaySize(1920, 1080).setDepth(0);

    // Tầng 1: Mây kem trôi nhẹ sau khung kính toàn cảnh
    if (this.textures.exists('fx_mist')) {
      this.add.particles(-140, 210, 'fx_mist', {
        y: { min: 130, max: 320 },
        speedX: { min: 22, max: 42 },
        scale: { min: 0.72, max: 1.1 },
        alpha: { start: 0.36, end: 0 },
        frequency: 2600,
        lifespan: 24000,
      }).setDepth(6);
    }

    // Tầng 2 (Depth 10): Máy bay vẽ tay bay mờ nhẹ PHÍA SAU khung kính & cột sảnh
    const jetKey = this.textures.exists('prop_airplane_cozy') ? 'prop_airplane_cozy' : undefined;
    const jet = jetKey
      ? this.add
          .image(420, 315, jetKey)
          .setDisplaySize(320, 210)
          .setAlpha(0.76)
          .setTint(0xdcf0f7)
          .setDepth(10)
      : this.add.container(420, 315).setDepth(10);

    this.tweens.add({
      targets: jet,
      x: 2120,
      y: 135,
      duration: 18000,
      repeat: -1,
      ease: 'Linear',
      onRepeat: () => {
        jet.setPosition(-220, 330);
      },
    });

    // Tầng 3 (Depth 14): Lớp ánh phản chiếu kính mờ chéo nhẹ lên máy bay & bầu trời ngoài
    const glassGlare = this.add.graphics().setDepth(14);
    glassGlare.fillStyle(0xfffcf2, 0.13);
    for (const gx of [120, 480, 920, 1380, 1720]) {
      glassGlare.fillPoints(
        [
          new Phaser.Geom.Point(gx, 45),
          new Phaser.Geom.Point(gx + 95, 45),
          new Phaser.Geom.Point(gx - 150, 620),
          new Phaser.Geom.Point(gx - 245, 620),
        ],
        true,
      );
    }

    // Tầng 4 (Depth 20): Sảnh nội thất Nội Bài AI 4K đã cắt trong suốt toàn bộ ô kính
    const intKey = this.textures.exists('bg_airport_interior')
      ? 'bg_airport_interior'
      : 'bg_airport_noibai';
    this.add.image(960, 540, intKey).setDisplaySize(1920, 1080).setDepth(20);

    // Khớp chính xác màn hình cân hành lý trên bg_airport_interior (1212, 527)
    this.scaleText = this.add
      .text(1212, 527, '0.00 / 7.0 kg', {
        fontFamily: '"Baloo 2", monospace',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#6ef3b3',
        backgroundColor: '#1d4f58',
        padding: { x: 8, y: 4 },
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(520);

    // Khớp chính xác vòm đèn báo trên nóc máy soi an ninh bg_airport_interior (1663, 428)
    this.beaconGlow = this.add
      .circle(1663, 428, 22, 0x38b27b, 0.9)
      .setStrokeStyle(3.5, 0x4a251b)
      .setDepth(520);
    this.tweens.add({
      targets: this.beaconGlow,
      alpha: 0.35,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    this.alarmBanner = this.add
      .text(1663, 354, 'MÁY SOI AN NINH', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#28a3ec',
        padding: { x: 18, y: 7 },
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(520);

    // 4 hành khách Chibi siêu nét xếp hàng trước quầy
    const npcSlots = [
      { key: 'npc_traveler_1', x: 645, y: 842 },
      { key: 'npc_traveler_2', x: 755, y: 862 },
      { key: 'npc_traveler_3', x: 865, y: 840 },
      { key: 'npc_traveler_4', x: 975, y: 860 },
    ];
    npcSlots.forEach((slot, idx) => {
      const npcContainer = this.add.container(slot.x, slot.y).setDepth(slot.y);
      const shadow = this.add.ellipse(0, 4, 86, 22, 0x4a251b, 0.24);
      const sprite = this.textures.exists(slot.key)
        ? this.add.image(0, 2, slot.key).setOrigin(0.5, 0.96).setDisplaySize(148, 176)
        : this.add.circle(0, -60, 28, 0xffe5aa);
      npcContainer.add([shadow, sprite]);
      this.tweens.add({
        targets: npcContainer,
        y: slot.y - 4,
        duration: 950 + idx * 140,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    });

    const rope = this.add.graphics();
    rope.fillStyle(0xd8c3a5, 1);
    rope.lineStyle(3.5, 0x4a251b, 1);
    for (const sx of [604, 812, 1020]) {
      rope.fillRoundedRect(sx - 8, 862, 16, 72, 6);
      rope.strokeRoundedRect(sx - 8, 862, 16, 72, 6);
    }
    rope.lineStyle(9, 0xff574d, 1);
    rope.lineBetween(604, 876, 1020, 876);
    rope.setDepth(930);
  }

  private refreshAirportVisuals(): void {
    const report = evaluateAirportInspection(gameStore.trip);
    this.scaleText.setText(`${report.totalWeightKg.toFixed(2)} / ${report.carryOnLimitKg} kg`);
    this.scaleText.setColor(report.overweightKg > 0 ? '#ff7c6b' : '#6ef3b3');

    if (report.xrayFindings.length > 0 || report.overweightKg > 0 || !report.hasEssentialId) {
      this.alarmBanner.setText('CÒI HÚ BÁO ĐỘNG!');
      this.alarmBanner.setBackgroundColor('#f24c38');
      this.beaconGlow.setFillStyle(0xf24c38, 1);
      if (!this.alarmPlayed) {
        this.alarmPlayed = true;
        soundManager.playXRayAlarm();
        juiceService.addTrauma('small');
        juiceService.popScale(this, this.alarmBanner, 1.2, 0.88, 220);
      }
    } else {
      this.alarmBanner.setText('SOI CHIẾU HỢP LỆ');
      this.alarmBanner.setBackgroundColor('#489412');
      this.beaconGlow.setFillStyle(0x77d426, 1);
    }
  }

  private openQueuePopover(): void {
    const conflict = gameStore.conflict;
    const crowdHtml = !gameStore.trip.crowdResolved
      ? `
        <p class="subtle-note">Hàng làm thủ tục dài dằng dặc. Bạn chọn đứng đợi văn minh hay chơi liều chen ngang?</p>
        <div class="btn-row">
          <button class="btn-cushion btn-lime btn-full" id="btn-wait-queue">
            ${uiIcon('clock', 18)} ĐỨNG XẾP HÀNG (+45 PHÚT)
          </button>
          <button class="btn-cushion btn-coral btn-full" id="btn-cut-line">
            ${uiIcon('warning_triangle', 18)} BẤM "CHEN HÀNG!"
          </button>
        </div>
      `
      : `<p class="subtle-note"><strong>Trạng thái hàng đợi:</strong> ${conflict.resolutionNote || 'Đã qua hàng đợi.'}</p>`;

    openQuickPopover({
      key: 'airport_queue',
      anchor: 'bottom-left',
      title: 'HÀNG ĐỢI CHECK-IN',
      html: crowdHtml,
      onBind: (container) => {
        container.querySelector('#btn-wait-queue')?.addEventListener('click', () => {
          soundManager.playUiClick();
          gameStore.dispatch({ type: 'action_wait_queue' });
        });
        container.querySelector('#btn-cut-line')?.addEventListener('click', () => {
          soundManager.playUiClick();
          const fx = gameStore.dispatch({ type: 'action_cut_line' });
          if (!fx && gameStore.conflict.phase === 'cut_success') {
            const local = this.actors.get(gameStore.localSlot);
            if (local) {
              local.x = 910;
              local.say('Lách phát lên đầu hàng luôn, ez!');
            }
          }
        });
      },
    });
  }

  private openXrayPopover(): void {
    const report = evaluateAirportInspection(gameStore.trip);

    const findingsHtml = [
      report.overweightKg > 0
        ? `<li><strong>Quá cân ${report.overweightKg}kg</strong> (Phạt ${formatVnd(report.overweightFineVnd)})</li>`
        : '',
      !report.hasEssentialId
        ? `<li><strong>Quên thẻ CCCD ở nhà!</strong> (Phí xác minh ${formatVnd(report.missingIdFineVnd)})</li>`
        : '',
      ...report.xrayFindings.map(
        (f) =>
          `<li><strong>${f.itemName}:</strong> ${f.reason} ${
            f.fineVnd > 0 ? `(Phạt ${formatVnd(f.fineVnd)})` : '(Tịch thu)'
          }</li>`,
      ),
    ]
      .filter(Boolean)
      .join('');

    const discardButtonsHtml = report.xrayFindings
      .map(
        (f) =>
          `<button class="btn-cushion btn-mini btn-coral" data-discard-id="${f.itemId}">
            ${uiIcon('trash', 14)} Vứt ${f.itemName}
          </button>`,
      )
      .join('');

    openQuickPopover({
      key: 'airport_xray',
      anchor: 'bottom-left',
      title: 'MÁY SOI AN NINH',
      html: `
        <div class="xray-box ${report.passedClean ? '' : 'alarm'}">
          <div><strong>Cân nặng:</strong> ${report.totalWeightKg.toFixed(2)} kg / Giới hạn ${report.carryOnLimitKg.toFixed(1)} kg</div>
          <div><strong>Quỹ phạt dự kiến:</strong> ${formatVnd(report.totalFineVnd)}</div>
          ${
            findingsHtml
              ? `<ul class="finding-list">${findingsHtml}</ul>`
              : `<p style="margin:6px 0 0;">Vali sạch bóng không vi phạm gì.</p>`
          }
        </div>
        <div class="btn-row">
          <button class="btn-cushion btn-amber btn-full" id="btn-wear-shirt" ${report.wearableCountInSuitcase === 0 ? 'disabled' : ''}>
            ${uiIcon('shirt_layer', 18)} Mặc chồng áo lên người (${report.wearableCountInSuitcase} đồ mặc được)
          </button>
          ${discardButtonsHtml}
        </div>
      `,
      onBind: (container) => {
        container.querySelector('#btn-wear-shirt')?.addEventListener('click', () => {
          soundManager.playPackItem(true);
          const local = this.actors.get(gameStore.localSlot);
          if (local) juiceService.popScale(this, local, 1.22, 0.84, 210);
          gameStore.dispatch({ type: 'action_wear_shirt' });
        });

        container.querySelectorAll<HTMLButtonElement>('[data-discard-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            soundManager.playPackItem(false);
            const id = btn.dataset.discardId;
            if (id) gameStore.dispatch({ type: 'action_discard_item', itemId: id });
          });
        });
      },
    });
  }

  private renderCornerHud(): void {
    if (gameStore.trip.currentScene !== 'airport') return;

    const dockLeft = document.getElementById('hud-dock-left');
    const dockRight = document.getElementById('hud-dock-right');
    if (!dockLeft || !dockRight) return;

    const report = evaluateAirportInspection(gameStore.trip);
    const activePop = getActivePopoverKey();

    dockLeft.innerHTML = `
      <button class="squircle-tile tycoon-dock-tile ${activePop === 'airport_queue' ? 'active' : ''}" id="dock-tab-queue" data-popover-trigger="1" title="Hàng đợi làm thủ tục">
        ${!gameStore.trip.crowdResolved ? `<span class="badge-bang">!</span>` : ''}
        <span class="squircle-icon">${uiIcon('queue_ticket', 38)}</span>
        <span class="squircle-label">Xếp Hàng</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile ${activePop === 'airport_xray' ? 'active' : ''}" id="dock-tab-xray" data-popover-trigger="1" title="Soi chiếu & Cân hành lý">
        ${!report.passedClean ? `<span class="badge-bang">!</span>` : ''}
        <span class="squircle-icon">${uiIcon('xray_scanner', 38)}</span>
        <span class="squircle-label">Soi Chiếu</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile" id="dock-tab-avatar" title="Tủ đồ & Camera AI">
        <span class="squircle-icon">${uiIcon('wardrobe', 38)}</span>
        <span class="squircle-label">Tủ Đồ</span>
      </button>
    `;

    dockRight.innerHTML = `
      <button class="tycoon-hero-cta" id="btn-board-flight">
        <span class="hero-cta-icon">${uiIcon('plane_next', 36)}</span>
        <span class="primary-cta-text">BAY ĐÀ NẴNG</span>
      </button>
    `;

    dockLeft.querySelector('#dock-tab-queue')?.addEventListener('click', () => {
      soundManager.playUiClick();
      if (getActivePopoverKey() === 'airport_queue') {
        closeQuickPopover();
      } else {
        this.openQueuePopover();
      }
      this.renderCornerHud();
    });

    dockLeft.querySelector('#dock-tab-xray')?.addEventListener('click', () => {
      soundManager.playUiClick();
      if (getActivePopoverKey() === 'airport_xray') {
        closeQuickPopover();
      } else {
        this.openXrayPopover();
      }
      this.renderCornerHud();
    });

    dockLeft.querySelector('#dock-tab-avatar')?.addEventListener('click', () => {
      soundManager.playUiClick();
      openTravelTrunkModal('avatar');
    });

    dockRight.querySelector('#btn-board-flight')?.addEventListener('click', () => {
      const rep = evaluateAirportInspection(gameStore.trip);
      if (rep.totalFineVnd > 0) {
        soundManager.playCashPenalty();
        juiceService.spawnFloatingMoney(this, 1020, 560, `-${formatVnd(rep.totalFineVnd)}`, true);
      } else {
        soundManager.playUiClick();
      }
      closeQuickPopover();
      gameStore.dispatch({ type: 'action_board_flight' });
    });
  }

  private openQuickChatModal(): void {
    const renderModal = () => {
      const c = gameStore.conflict;
      if (c.phase !== 'quick_chat_battle') {
        this.clearQuickChatTimer();
        const headline =
          c.phase === 'brawl'
            ? 'XÔ XÁT ĐÁM ĐÔNG!'
            : c.phase === 'security_resolved'
              ? 'BIÊN BẢN AN NINH'
              : 'THOÁT HIỂM TRONG GANG TẤC';

        const root = openModal(`
          <div class="ms-reward-modal">
            ${msRainbowHeaderSvg(headline)}
            ${msPeekCharacterSvg('left')}
            ${msPeekCharacterSvg('right')}
            <div class="ms-reward-body">
              <div class="receipt-paper">
                <p style="margin:0;">${c.npcLine}</p>
                <p style="margin:0;"><strong>Kết quả:</strong> ${c.resolutionNote}</p>
              </div>
              <button class="btn-cushion btn-lime btn-full" id="btn-close-conflict">
                ${uiIcon('check', 18)} TIẾP TỤC SOI CHIẾU HÀNH LÝ
              </button>
            </div>
            ${msGrassHillsSvg()}
          </div>
        `);
        root?.querySelector('#btn-close-conflict')?.addEventListener('click', () => {
          soundManager.playUiClick();
          closeModal();
        });
        return;
      }

      const optionsHtml = QUICK_CHAT_OPTIONS.map(
        (opt) => `
          <button class="btn-cushion ${opt.tone === 'sweet_talk' ? 'btn-lime' : 'btn-coral'} btn-full" data-chat-id="${opt.id}">
            ${opt.label}
          </button>
        `,
      ).join('');

      const root = openModal(
        `
        <div class="ms-reward-modal">
          ${msRainbowHeaderSvg(`CHEN HÀNG! (${c.timeRemainingSec}s)`)}
          ${msPeekCharacterSvg('left')}
          ${msPeekCharacterSvg('right')}
          <div class="ms-reward-body">
            <div class="receipt-paper">
              <p style="margin:0;">${c.npcLine}</p>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:800;margin-bottom:5px;">
                <span>Thanh Nóng Giận Đám Đông</span>
                <span>${c.aggro}%</span>
              </div>
              <div class="aggro-bar-wrap">
                <div class="aggro-bar-fill" style="width:${c.aggro}%"></div>
              </div>
            </div>
            <div class="btn-row" style="flex-direction:column;">
              ${optionsHtml}
              <button class="btn-cushion btn-sky btn-full" id="btn-call-security">
                ${uiIcon('security_shield', 18)} Bấm Gọi An Ninh / Công An Sân Bay!
              </button>
            </div>
          </div>
          ${msGrassHillsSvg()}
        </div>
      `,
        { lockEscape: true },
      );
      if (!root) return;

      root.querySelectorAll<HTMLButtonElement>('[data-chat-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.clearQuickChatTimer();
          soundManager.playUiClick();
          const chatId = btn.dataset.chatId!;
          gameStore.dispatch({ type: 'action_quick_chat', optionId: chatId });
          renderModal();
        });
      });

      root.querySelector('#btn-call-security')?.addEventListener('click', () => {
        this.clearQuickChatTimer();
        soundManager.playCashPenalty();
        gameStore.dispatch({ type: 'action_call_security' });
        renderModal();
      });
    };

    renderModal();

    if (!this.quickChatTimer) {
      this.quickChatTimer = setInterval(() => {
        if (gameStore.conflict.phase !== 'quick_chat_battle') {
          this.clearQuickChatTimer();
          return;
        }
        gameStore.conflict.timeRemainingSec -= 1;
        if (gameStore.conflict.timeRemainingSec <= 0) {
          this.clearQuickChatTimer();
          gameStore.dispatch({ type: 'action_quick_chat_timeout' });
        }
        renderModal();
      }, 1000);
    }
  }

  private clearQuickChatTimer(): void {
    if (this.quickChatTimer) {
      clearInterval(this.quickChatTimer);
      this.quickChatTimer = undefined;
    }
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    juiceService.stepTrauma(this, dt);
    for (const actor of this.actors.values()) {
      actor.stepAnimation(dt, 0, 0);
    }
  }
}
