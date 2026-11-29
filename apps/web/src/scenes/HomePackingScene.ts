import Phaser from 'phaser';
import {
  DANANG_STOPS_CATALOG,
  FLIGHT_OPTIONS,
  HOME_ITEMS_CATALOG,
  HOTEL_OPTIONS,
  getSuitcaseWeightKg,
  isItemInSuitcase,
  type CharacterId,
  type FxEvent,
} from '@dichualanh/shared';
import { ensureFallbackPropTextures, registerGameArtTextures } from '../art/ItemSprites';
import { preloadSceneBackdrop, registerVectorBackdrop } from '../art/VectorBackdrops';
import { PaperDollActor } from '../entities/PaperDollActor';
import { coopClient } from '../services/CoopClient';
import { juiceService } from '../services/JuiceService';
import { soundManager } from '../services/SoundManager';
import { voiceDeadZoneService } from '../services/VoiceDeadZoneService';
import { gameStore } from '../state/gameStore';
import { uiIcon } from '../ui/GameUiIcons';
import { closeModal } from '../ui/ModalStack';
import {
  closeQuickPopover,
  getActivePopoverKey,
  openQuickPopover,
} from '../ui/QuickPopover';
import { openTravelTrunkModal } from '../ui/TravelTrunkModal';

const ITEM_DISPLAY_SIZES: Record<string, number> = {
  cccd: 88,
  kem_chong_nang: 92,
  keo_cat_ga: 94,
  nuoc_mam_500ml: 112,
  sau_rieng_ri6: 120,
  ao_hoa_chuoi: 120,
  ao_khoac_gio: 128,
  ao_ba_lo: 112,
  ao_len_cuu: 120,
  quan_bo_thung: 124,
  cuc_da_3kg: 110,
  dep_to_ong: 106,
};

export class HomePackingScene extends Phaser.Scene {
  private actors = new Map<CharacterId, PaperDollActor>();
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private moveTarget: { x: number; y: number } | null = null;
  private suitcaseSprite!: Phaser.GameObjects.Image;
  private suitcaseShadow!: Phaser.GameObjects.Ellipse;
  private suitcaseLabel!: Phaser.GameObjects.Text;
  private heaterVisual!: Phaser.GameObjects.Container;
  private faucetVisual!: Phaser.GameObjects.Container;
  private faucetWaterGfx!: Phaser.GameObjects.Graphics;
  private faucetPhase = 0;
  private lastDropY = -1;
  private wasFaucetRunning = true;
  private itemSprites = new Map<string, Phaser.GameObjects.Image>();
  private itemShadows = new Map<string, Phaser.GameObjects.Ellipse>();
  private hoverTooltip!: Phaser.GameObjects.Text;
  private previousPackedSet = new Set<string>();
  private suitcaseModalOpen = false;
  private unsubscribe?: () => void;

  constructor() {
    super('HomePackingScene');
  }

  public preload(): void {
    preloadSceneBackdrop(this, 'bg_home_hanoi');
    registerGameArtTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
  }

  public create(): void {
    gameStore.trip.currentScene = 'home';
    if (!this.textures.exists('bg_home_hanoi')) {
      registerVectorBackdrop(this, 'bg_home_hanoi');
    }
    ensureFallbackPropTextures(
      this,
      HOME_ITEMS_CATALOG.map((item) => item.id),
    );
    this.actors.clear();
    this.itemSprites.clear();
    this.itemShadows.clear();
    this.suitcaseModalOpen = false;
    this.previousPackedSet = new Set(gameStore.trip.suitcase.map((i) => i.id));

    this.drawApartmentRoom();
    this.drawInteractiveDevices();
    this.drawScatteredItems();
    this.syncRosterActors();

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<
        string,
        Phaser.Input.Keyboard.Key
      >;
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: unknown[]) => {
      closeQuickPopover();
      if (currentlyOver.length === 0) {
        this.moveTarget = {
          x: Phaser.Math.Clamp(pointer.x, 150, 1770),
          y: Phaser.Math.Clamp(pointer.y, 765, 995),
        };
      }
    });

    this.unsubscribe = gameStore.subscribe((_state, fx) => {
      this.syncRosterActors();
      this.refreshVisuals();
      if (fx) this.handleFxEvent(fx);
      this.renderCornerHud();
      if (getActivePopoverKey() === 'home_devices') {
        this.openDevicesPopover();
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribe?.();
      soundManager.setFaucetRunningSound(false);
      closeQuickPopover();
      closeModal();
    });

    gameStore.notify();
  }

  private getVisibleSlots(): CharacterId[] {
    const slots = new Set<CharacterId>(['player', 'buddy', ...gameStore.trip.connectedSlots]);
    return [...slots];
  }

  private syncRosterActors(): void {
    for (const slot of this.getVisibleSlots()) {
      const charState = gameStore.trip.characters[slot];
      if (!charState) continue;
      if (!this.actors.has(slot)) {
        const cursor = gameStore.roomSnapshot.cursors[slot];
        const idx = ['player', 'buddy', 'p3', 'p4'].indexOf(slot);
        const actor = new PaperDollActor(
          this,
          cursor?.x ?? 520 + idx * 240,
          cursor?.y ?? 870 + (idx % 2) * 30,
          charState,
        );
        actor.setInteractive({
          hitArea: new Phaser.Geom.Rectangle(-68, -238, 136, 270),
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true,
        });
        actor.on('pointerdown', () => {
          if (slot !== gameStore.localSlot) {
            gameStore.dispatch({
              type: 'action_friendly_fire',
              targetId: slot,
              action: 'sandal_throw',
            });
          }
        });
        this.actors.set(slot, actor);
      }
      this.actors.get(slot)?.syncFromState(charState);
    }
  }

  private handleFxEvent(fx: FxEvent): void {
    if (fx.type === 'friendly_fire' && fx.targetSlot) {
      const target = this.actors.get(fx.targetSlot);
      const attacker = this.actors.get(fx.actorSlot);

      if (fx.action === 'sandal_throw') {
        soundManager.playSandalSlap();
      } else {
        soundManager.playHeadBonk();
      }

      const fireImpact = () => {
        if (!target) return;
        juiceService.hitStop(this, 55, 0.08);
        juiceService.addTrauma('medium');
        juiceService.popScale(this, target, 1.25, 0.78, 220);
        juiceService.burstImpactParticles(
          this,
          target.x,
          target.y - 140,
          fx.action === 'sandal_throw' ? 'CHÁT!' : 'BỐP!',
        );
        target.triggerKnockback(1);
        target.say(
          fx.action === 'sandal_throw' ? 'Ối! Sao lại ném dép vào mặt tao?!' : 'Á đau đầu quá!',
        );
      };

      if (fx.action === 'sandal_throw' && attacker && target && this.textures.exists('item_dep_to_ong')) {
        const sandal = this.add
          .image(attacker.x, attacker.y - 104, 'item_dep_to_ong')
          .setScale(0.45)
          .setDepth(6000);
        this.tweens.add({
          targets: sandal,
          x: target.x,
          y: target.y - 140,
          angle: 540,
          duration: 210,
          onComplete: () => {
            sandal.destroy();
            fireImpact();
          },
        });
      } else {
        fireImpact();
      }
    } else if (fx.type === 'speech' && fx.text) {
      soundManager.playPackItem(true);
      juiceService.popScale(this, this.suitcaseSprite, 1.18, 0.85, 220);
      this.actors.get(fx.actorSlot)?.say(fx.text);
    }
  }

  private openSuitcaseTrunk(): void {
    soundManager.playUiClick();
    this.suitcaseModalOpen = true;
    this.refreshSuitcaseAppearance();
    openTravelTrunkModal('suitcase', () => {
      this.suitcaseModalOpen = false;
      this.refreshSuitcaseAppearance();
    });
  }

  private refreshSuitcaseAppearance(): void {
    if (!this.suitcaseSprite || !this.suitcaseLabel) return;
    const isOpen = this.suitcaseModalOpen || gameStore.trip.suitcase.length > 0;
    this.suitcaseSprite.setTexture(isOpen ? 'prop_suitcase_open' : 'prop_suitcase_closed');
    this.suitcaseSprite.setDisplaySize(isOpen ? 236 : 220, isOpen ? 236 : 220);
    const count = gameStore.trip.suitcase.length;
    const weight = getSuitcaseWeightKg(gameStore.trip.suitcase);
    this.suitcaseLabel.setText(
      count > 0
        ? `VALI (${count} món • ${weight.toFixed(2)} kg) — Bấm mở rương`
        : 'VALI TRỐNG — Bấm để mở rương xếp đồ',
    );
  }

  private drawApartmentRoom(): void {
    // Tầng 0: Bầu trời & Mái ngói Hà Nội bên ngoài cửa sổ (AI 4K Upscaled)
    if (this.textures.exists('bg_home_sky_rooftops')) {
      this.add.image(960, 540, 'bg_home_sky_rooftops').setDisplaySize(1920, 1080).setDepth(0);
    }

    // Tầng 1: Mây trôi nhẹ & 2 chú chim nhỏ bay qua ô cửa sổ phía sau rèm gỗ
    if (this.textures.exists('fx_mist')) {
      this.add
        .particles(820, 265, 'fx_mist', {
          y: { min: 215, max: 325 },
          speedX: { min: 14, max: 24 },
          scale: { min: 0.42, max: 0.65 },
          alpha: { start: 0.4, end: 0 },
          frequency: 2800,
          lifespan: 14000,
        })
        .setDepth(4);
    }

    for (let b = 0; b < 2; b++) {
      const bird = this.add.graphics().setPosition(1170 + b * 48, 252 + b * 18).setDepth(5);
      bird.lineStyle(3, 0x4a251b, 0.72);
      bird.beginPath();
      bird.moveTo(-10, 4);
      bird.lineTo(-5, -2);
      bird.lineTo(0, 2);
      bird.lineTo(5, -2);
      bird.lineTo(10, 4);
      bird.strokePath();
      this.tweens.add({
        targets: bird,
        x: 830,
        y: bird.y - 18,
        duration: 9500 + b * 1800,
        repeat: -1,
        onRepeat: () => {
          bird.setPosition(1190, 245 + b * 22);
        },
      });
    }

    // Tầng 2: Căn phòng Hà Nội AI 4K đã đục ô kính cửa sổ (lọt sáng tự nhiên giữ nguyên đèn bàn)
    const roomKey = this.textures.exists('bg_home_hanoi_room') ? 'bg_home_hanoi_room' : 'bg_home_hanoi';
    this.add.image(960, 540, roomKey).setDisplaySize(1920, 1080).setDepth(10);

    // Tia nắng sớm ấm áp chéo qua cửa sổ phòng Hà Nội
    const sunBeam = this.add.graphics().setDepth(35);
    sunBeam.fillStyle(0xffe8a3, 0.13);
    sunBeam.fillPoints([
      new Phaser.Geom.Point(870, 185),
      new Phaser.Geom.Point(1185, 185),
      new Phaser.Geom.Point(940, 860),
      new Phaser.Geom.Point(480, 860),
    ], true);
    this.tweens.add({
      targets: sunBeam,
      alpha: 0.65,
      duration: 2800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    if (this.textures.exists('fx_dust')) {
      const sunMotes = this.add.particles(880, 420, 'fx_dust', {
        x: { min: -280, max: 200 },
        y: { min: -140, max: 240 },
        speedX: { min: -26, max: -8 },
        speedY: { min: 10, max: 24 },
        scale: { start: 0.34, end: 0.08 },
        alpha: { start: 0.42, end: 0 },
        tint: 0xffe4a0,
        frequency: 360,
        lifespan: 3400,
      });
      sunMotes.setDepth(50);
    }

    this.suitcaseShadow = this.add
      .ellipse(960, 962, 198, 46, 0x4a251b, 0.28)
      .setDepth(890);

    this.suitcaseSprite = this.add
      .image(960, 895, 'prop_suitcase_closed')
      .setDisplaySize(220, 220)
      .setDepth(895)
      .setInteractive({ useHandCursor: true });

    const baseScale = this.suitcaseSprite.scaleX;
    this.suitcaseSprite.on('pointerover', () => {
      this.tweens.add({
        targets: this.suitcaseSprite,
        scaleX: baseScale * 1.08,
        scaleY: baseScale * 1.08,
        duration: 120,
        ease: 'Back.Out',
      });
    });
    this.suitcaseSprite.on('pointerout', () => {
      this.tweens.add({
        targets: this.suitcaseSprite,
        scaleX: baseScale,
        scaleY: baseScale,
        duration: 120,
      });
    });
    this.suitcaseSprite.on('pointerdown', () => {
      juiceService.popScale(this, this.suitcaseSprite, 1.15, 0.88, 190);
      this.openSuitcaseTrunk();
    });

    this.suitcaseLabel = this.add
      .text(960, 1002, 'VALI TRỐNG — Bấm để mở rương xếp đồ', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#4a251b',
        backgroundColor: '#fff8e8',
        padding: { x: 16, y: 5 },
        resolution: 2,
      })
      .setOrigin(0.5, 0)
      .setDepth(1004)
      .setInteractive({ useHandCursor: true });

    this.suitcaseLabel.on('pointerdown', () => {
      this.openSuitcaseTrunk();
    });
  }

  private drawInteractiveDevices(): void {
    // Khớp chính xác bình nóng lạnh vẽ trên nền AI 4K tường phòng tắm bên phải (1688, 286)
    this.heaterVisual = this.add.container(1688, 286);
    const hRing = this.add.graphics();
    hRing.fillStyle(0xfff8e8, 0.98);
    hRing.lineStyle(3.5, 0x4a251b, 1);
    hRing.fillRoundedRect(-84, 92, 168, 40, 14);
    hRing.strokeRoundedRect(-84, 92, 168, 40, 14);
    const hLight = this.add.circle(60, 112, 10, 0xff574d).setName('heaterLight');
    const hText = this.add
      .text(-14, 112, 'NÓNG LẠNH', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#4a251b',
        resolution: 2,
      })
      .setOrigin(0.5);
    this.heaterVisual.add([hRing, hLight, hText]);
    this.heaterVisual.setDepth(350);
    this.heaterVisual.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-96, -110, 192, 245),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });
    this.heaterVisual.on('pointerdown', () => {
      soundManager.playSwitchToggle();
      juiceService.popScale(this, this.heaterVisual, 1.12, 0.9, 160);
      gameStore.dispatch({ type: 'action_toggle_device', device: 'waterHeater' });
    });

    // Khớp chính xác vòi nước (1805, 524) & chậu rửa sứ trắng (1797, 556) trên nền AI 4K
    this.faucetWaterGfx = this.add.graphics().setDepth(555);
    this.wasFaucetRunning = gameStore.trip.home.faucetRunning;

    this.faucetVisual = this.add.container(1792, 540);
    const fBadge = this.add.graphics();
    fBadge.fillStyle(0xfff8e8, 0.98);
    fBadge.lineStyle(3.5, 0x4a251b, 1);
    fBadge.fillRoundedRect(-74, 64, 148, 38, 14);
    fBadge.strokeRoundedRect(-74, 64, 148, 38, 14);
    const fText = this.add
      .text(0, 83, 'VÒI NƯỚC', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#4a251b',
        resolution: 2,
      })
      .setOrigin(0.5);
    this.faucetVisual.add([fBadge, fText]);
    this.faucetVisual.setDepth(560);
    this.faucetVisual.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-90, -78, 180, 185),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });
    this.faucetVisual.on('pointerdown', () => {
      soundManager.playSwitchToggle();
      juiceService.popScale(this, this.faucetVisual, 1.12, 0.9, 160);
      gameStore.dispatch({ type: 'action_toggle_device', device: 'faucet' });
    });
  }

  private drawScatteredItems(): void {
    this.hoverTooltip = this.add
      .text(0, 0, '', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#fff8e8',
        backgroundColor: '#4a251b',
        padding: { x: 12, y: 4 },
        resolution: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(5200)
      .setVisible(false);

    for (const item of HOME_ITEMS_CATALOG) {
      const size = ITEM_DISPLAY_SIZES[item.id] ?? 104;
      const shadow = this.add
        .ellipse(item.roomX, item.roomY + size * 0.36, size * 0.72, size * 0.2, 0x4a251b, 0.24)
        .setDepth(item.roomY - 1);
      this.itemShadows.set(item.id, shadow);

      const sprite = this.add
        .image(item.roomX, item.roomY, `item_${item.id}`)
        .setDisplaySize(size, size)
        .setDepth(item.roomY)
        .setInteractive({ useHandCursor: true });

      const baseScaleX = sprite.scaleX;
      const baseScaleY = sprite.scaleY;

      sprite.on('pointerover', () => {
        sprite.setTint(0xfff1cc);
        sprite.setScale(baseScaleX * 1.15, baseScaleY * 1.15);
        this.hoverTooltip
          .setText(`${item.name} (${item.weightKg.toFixed(2)} kg)`)
          .setPosition(item.roomX, item.roomY - size * 0.54)
          .setVisible(true);
      });

      sprite.on('pointerout', () => {
        sprite.clearTint();
        sprite.setScale(baseScaleX, baseScaleY);
        this.hoverTooltip.setVisible(false);
      });

      sprite.on('pointerdown', () => {
        this.hoverTooltip.setVisible(false);
        gameStore.dispatch({ type: 'action_pack_item', itemId: item.id });
      });

      this.itemSprites.set(item.id, sprite);
    }
  }

  private refreshVisuals(): void {
    const hLight = this.heaterVisual.getByName('heaterLight') as Phaser.GameObjects.Arc;
    if (hLight) {
      hLight.setFillStyle(gameStore.trip.home.waterHeaterOn ? 0xf24c38 : 0x77d426);
    }
    const faucetOn = gameStore.trip.home.faucetRunning;
    if (this.wasFaucetRunning && !faucetOn) {
      soundManager.playWaterDrip();
      this.lastDropY = 526;
    }
    this.wasFaucetRunning = faucetOn;
    soundManager.setFaucetRunningSound(faucetOn);

    this.refreshSuitcaseAppearance();

    const currentPacked = new Set(gameStore.trip.suitcase.map((i) => i.id));
    for (const item of HOME_ITEMS_CATALOG) {
      const isPacked = isItemInSuitcase(gameStore.trip, item.id);
      const wasPacked = this.previousPackedSet.has(item.id);
      const sprite = this.itemSprites.get(item.id);
      const shadow = this.itemShadows.get(item.id);
      if (sprite) {
        sprite.setVisible(!isPacked);
      }
      if (shadow) {
        shadow.setVisible(!isPacked);
      }

      if (!wasPacked && isPacked) {
        soundManager.playPackItem(true);
        juiceService.flyItemArc(
          this,
          item.roomX,
          item.roomY,
          this.suitcaseSprite.x,
          this.suitcaseSprite.y - 18,
          `item_${item.id}`,
          () => {
            juiceService.popScale(this, this.suitcaseSprite, 1.15, 0.85, 190);
          },
        );
      } else if (wasPacked && !isPacked) {
        soundManager.playPackItem(false);
        if (sprite) {
          const size = ITEM_DISPLAY_SIZES[item.id] ?? 96;
          sprite.setDisplaySize(size, size);
          this.tweens.add({
            targets: sprite,
            scaleX: sprite.scaleX * 1.2,
            scaleY: sprite.scaleY * 1.2,
            duration: 140,
            yoyo: true,
            ease: 'Back.Out',
          });
        }
      }
    }
    this.previousPackedSet = currentPacked;
  }

  private openDevicesPopover(): void {
    const { waterHeaterOn, faucetRunning } = gameStore.trip.home;
    const plan = gameStore.trip.plan;
    const flightTitle = FLIGHT_OPTIONS.find((f) => f.id === plan.flightTier)?.title ?? '';
    const hotelTitle = HOTEL_OPTIONS.find((h) => h.id === plan.hotelTier)?.title ?? '';
    const stopsText = (['morning', 'afternoon', 'evening'] as const)
      .map((s) => DANANG_STOPS_CATALOG.find((d) => d.id === plan.itinerary[s])?.title ?? '')
      .join(' → ');

    openQuickPopover({
      key: 'home_devices',
      anchor: 'bottom-left',
      title: 'PHÒNG TRỌ HÀ NỘI',
      html: `
        <p class="subtle-note">${flightTitle} • ${hotelTitle}</p>
        <p class="subtle-note">Lộ trình: ${stopsText}</p>
        <div class="switch-row">
          <span>Bình nóng lạnh</span>
          <div class="btn-row">
            <span class="status-pill ${waterHeaterOn ? 'status-on' : 'status-off'}">
              ${waterHeaterOn ? 'ĐANG BẬT' : 'ĐÃ TẮT'}
            </span>
            <button class="btn-cushion btn-mini btn-amber" id="btn-toggle-heater">Bấm công tắc</button>
          </div>
        </div>
        <div class="switch-row">
          <span>Vòi nước bồn rửa</span>
          <div class="btn-row">
            <span class="status-pill ${faucetRunning ? 'status-on' : 'status-off'}">
              ${faucetRunning ? 'ĐANG CHẢY' : 'ĐÃ KHÓA'}
            </span>
            <button class="btn-cushion btn-mini btn-sky" id="btn-toggle-faucet">Vặn khóa</button>
          </div>
        </div>
      `,
      onBind: (container) => {
        container.querySelector('#btn-toggle-heater')?.addEventListener('click', () => {
          soundManager.playSwitchToggle();
          gameStore.dispatch({ type: 'action_toggle_device', device: 'waterHeater' });
        });
        container.querySelector('#btn-toggle-faucet')?.addEventListener('click', () => {
          soundManager.playSwitchToggle();
          gameStore.dispatch({ type: 'action_toggle_device', device: 'faucet' });
        });
      },
    });
  }

  private openPranksPopover(): void {
    const targetSlot: CharacterId = gameStore.localSlot === 'player' ? 'buddy' : 'player';
    const targetName = gameStore.trip.characters[targetSlot]?.name ?? 'Đồng đội';

    openQuickPopover({
      key: 'home_pranks',
      anchor: 'bottom-left',
      title: `CHỌC ${targetName.toUpperCase()}`,
      html: `
        <p class="subtle-note">
          Tương tác vật lý hoặc nhét trộm cục đá 3kg vào đáy vali — mọi vết sưng sẽ lưu thẳng lên ảnh Check-in!
        </p>
        <div class="btn-row">
          <button class="btn-cushion btn-amber btn-full" id="btn-bonk-buddy">
            ${uiIcon('bonk_fist', 20)} CỐC ĐẦU
          </button>
          <button class="btn-cushion btn-coral btn-full" id="btn-sandal-buddy">
            ${uiIcon('prank_sandal', 20)} NÉM DÉP TỔ ONG
          </button>
          <button class="btn-cushion btn-cream btn-full" id="btn-prank-rock">
            ${uiIcon('rock_heavy', 20)} NHÉT TRỘM ĐÁ 3KG
          </button>
        </div>
      `,
      onBind: (container) => {
        container.querySelector('#btn-bonk-buddy')?.addEventListener('click', () => {
          gameStore.dispatch({ type: 'action_friendly_fire', targetId: targetSlot, action: 'bonk' });
        });
        container.querySelector('#btn-sandal-buddy')?.addEventListener('click', () => {
          gameStore.dispatch({
            type: 'action_friendly_fire',
            targetId: targetSlot,
            action: 'sandal_throw',
          });
        });
        container.querySelector('#btn-prank-rock')?.addEventListener('click', () => {
          gameStore.dispatch({ type: 'action_sneak_rock' });
        });
      },
    });
  }

  private renderCornerHud(): void {
    if (gameStore.trip.currentScene !== 'home') return;

    const dockLeft = document.getElementById('hud-dock-left');
    const dockRight = document.getElementById('hud-dock-right');
    if (!dockLeft || !dockRight) return;

    const packedCount = gameStore.trip.suitcase.length;
    const { waterHeaterOn, faucetRunning } = gameStore.trip.home;
    const activePop = getActivePopoverKey();

    dockLeft.innerHTML = `
      <button class="squircle-tile tycoon-dock-tile" id="dock-btn-suitcase" title="Mở Rương Vali">
        <span class="badge-count">${packedCount}/${HOME_ITEMS_CATALOG.length}</span>
        <span class="squircle-icon">${uiIcon('suitcase', 38)}</span>
        <span class="squircle-label">Vali</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile" id="dock-btn-planner" title="Lịch trình Đà Nẵng">
        ${!gameStore.hasReviewedPlan ? `<span class="badge-bang">!</span>` : ''}
        <span class="squircle-icon">${uiIcon('planner', 38)}</span>
        <span class="squircle-label">Lên Plan</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile" id="dock-tab-avatar" title="Tủ đồ & Camera AI">
        <span class="squircle-icon">${uiIcon('wardrobe', 38)}</span>
        <span class="squircle-label">Tủ Đồ</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile ${activePop === 'home_devices' ? 'active' : ''}" id="dock-tab-devices" data-popover-trigger="1" title="Công tắc trong phòng">
        ${waterHeaterOn || faucetRunning ? `<span class="badge-bang">!</span>` : ''}
        <span class="squircle-icon">${uiIcon('room_switch', 38)}</span>
        <span class="squircle-label">Phòng Trọ</span>
      </button>

      <button class="squircle-tile tycoon-dock-tile ${activePop === 'home_pranks' ? 'active' : ''}" id="dock-tab-pranks" data-popover-trigger="1" title="Chọc ghẹo bạn thân">
        <span class="squircle-icon">${uiIcon('prank_sandal', 38)}</span>
        <span class="squircle-label">Chọc Bạn</span>
      </button>
    `;

    dockRight.innerHTML = `
      <button class="tycoon-hero-cta" id="btn-go-airport">
        <span class="hero-cta-icon">${uiIcon('taxi_next', 36)}</span>
        <span class="primary-cta-text">RA SÂN BAY</span>
      </button>
    `;

    dockLeft.querySelector('#dock-btn-suitcase')?.addEventListener('click', () => {
      this.openSuitcaseTrunk();
    });

    dockLeft.querySelector('#dock-btn-planner')?.addEventListener('click', () => {
      soundManager.playUiClick();
      openTravelTrunkModal('planner');
    });

    dockLeft.querySelector('#dock-tab-avatar')?.addEventListener('click', () => {
      soundManager.playUiClick();
      openTravelTrunkModal('avatar');
    });

    dockLeft.querySelector('#dock-tab-devices')?.addEventListener('click', () => {
      soundManager.playUiClick();
      if (getActivePopoverKey() === 'home_devices') {
        closeQuickPopover();
      } else {
        this.openDevicesPopover();
      }
      this.renderCornerHud();
    });

    dockLeft.querySelector('#dock-tab-pranks')?.addEventListener('click', () => {
      soundManager.playUiClick();
      if (getActivePopoverKey() === 'home_pranks') {
        closeQuickPopover();
      } else {
        this.openPranksPopover();
      }
      this.renderCornerHud();
    });

    dockRight.querySelector('#btn-go-airport')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeQuickPopover();
      gameStore.dispatch({ type: 'action_go_airport' });
    });
  }

  private stepFaucetWaterEffect(dt: number): void {
    if (!this.faucetWaterGfx) return;
    const g = this.faucetWaterGfx;
    g.clear();

    const spoutX = 1805;
    const spoutY = 524;
    const poolY = 556;

    if (gameStore.trip.home.faucetRunning) {
      this.faucetPhase += dt * 9.5;
      const t = this.faucetPhase;

      // 1. Mặt nước đọng gọn trong lòng chậu rửa sứ trắng (cx = spoutX - 8)
      g.fillStyle(0x63daf7, 0.45);
      g.fillEllipse(spoutX - 8, poolY + 2, 62, 14);
      g.fillStyle(0xdcf8ff, 0.48);
      g.fillEllipse(spoutX - 10 + Math.sin(t) * 3, poolY + 1, 30, 6);

      // 2. Hai vòng gợn sóng đồng tâm lan tỏa khi nước rơi vào chậu
      for (let i = 0; i < 2; i++) {
        const rip = (t * 0.42 + i * 0.5) % 1;
        g.lineStyle(2.2, 0xffffff, (1 - rip) * 0.72);
        g.strokeEllipse(spoutX - 2, poolY + 1, 10 + rip * 44, 3.5 + rip * 11);
      }

      // 3. Dòng nước rơi thẳng mượt từ miệng vòi (1805, 524) -> (1805, 556)
      const segs = 10;
      const pts: Array<{ x: number; y: number; w: number }> = [];
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const y = spoutY + (poolY - spoutY) * u;
        const sway = Math.sin(u * 4.5 - t * 2.2) * (0.8 + u * 1.1);
        const width = 6.2 + Math.sin(u * 6.0 - t * 3.0) * 1.0 + u * 1.6;
        pts.push({ x: spoutX + sway, y, w: width });
      }

      // Lớp viền xanh dịu ngoài
      for (let s = 0; s < segs; s++) {
        g.lineStyle(pts[s].w + 4, 0x39b6eb, 0.34);
        g.lineBetween(pts[s].x, pts[s].y, pts[s + 1].x, pts[s + 1].y);
      }
      // Lõi dòng nước trong suốt ánh cyan
      for (let s = 0; s < segs; s++) {
        g.lineStyle(pts[s].w, 0x72e2ff, 0.88);
        g.lineBetween(pts[s].x, pts[s].y, pts[s + 1].x, pts[s + 1].y);
      }
      // Vệt sáng trắng chảy xiết dọc thân dòng nước
      for (let s = 0; s < segs; s++) {
        const alpha = 0.55 + 0.35 * Math.sin(s * 0.9 - t * 3.8);
        g.lineStyle(2.6, 0xffffff, Math.max(0.2, alpha));
        g.lineBetween(pts[s].x - 1.5, pts[s].y, pts[s + 1].x - 1.5, pts[s + 1].y);
      }

      // 4. Bọt nước sủi trắng & 5 giọt bắn tung tóe tự nhiên quanh điểm va đập
      g.fillStyle(0xffffff, 0.85);
      g.fillEllipse(spoutX, poolY - 1, 16 + Math.sin(t * 2) * 2.5, 6);
      for (let d = 0; d < 5; d++) {
        const arcPhase = (t * 0.85 + d * 0.21) % 1;
        const dir = d % 2 === 0 ? -1 : 1;
        const dx = dir * (6 + arcPhase * (18 + d * 3));
        const dy = -Math.sin(arcPhase * Math.PI) * (12 + (d % 3) * 5);
        const r = Math.max(1.5, (1 - arcPhase) * 3.4);
        g.fillStyle(0xd8f8ff, (1 - arcPhase) * 0.92);
        g.fillCircle(spoutX + dx, poolY + dy, r);
      }
    } else if (this.lastDropY >= spoutY && this.lastDropY <= poolY) {
      // Giọt nước cuối cùng rơi xuống sau khi vừa khóa vòi
      this.lastDropY += dt * 210;
      const u = (this.lastDropY - spoutY) / (poolY - spoutY);
      g.fillStyle(0x63daf7, 0.9);
      g.fillEllipse(spoutX, this.lastDropY, 6, 9);
      g.fillStyle(0xffffff, 0.8);
      g.fillCircle(spoutX - 1, this.lastDropY - 2, 2);
      if (u > 0.85) {
        g.lineStyle(2, 0xffffff, (1 - u) * 4);
        g.strokeEllipse(spoutX, poolY, 24, 7);
      }
      if (this.lastDropY > poolY) {
        this.lastDropY = -1;
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    juiceService.stepTrauma(this, dt);
    this.stepFaucetWaterEffect(dt);

    const localActor = this.actors.get(gameStore.localSlot);
    if (localActor) {
      let vx = 0;
      let vy = 0;
      const speed = 430;

      if (this.cursors?.left.isDown || this.wasd?.A?.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D?.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W?.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S?.isDown) vy += 1;

      if (vx !== 0 || vy !== 0) {
        this.moveTarget = null;
        const len = Math.hypot(vx, vy);
        vx = (vx / len) * speed;
        vy = (vy / len) * speed;
      } else if (this.moveTarget) {
        const dx = this.moveTarget.x - localActor.x;
        const dy = this.moveTarget.y - localActor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          vx = (dx / dist) * speed;
          vy = (dy / dist) * speed;
        } else {
          this.moveTarget = null;
        }
      }

      localActor.x = Phaser.Math.Clamp(localActor.x + vx * dt, 150, 1770);
      localActor.y = Phaser.Math.Clamp(localActor.y + vy * dt, 765, 995);
      localActor.stepAnimation(dt, vx, vy);
      coopClient.sendCursorThrottled(localActor.x, localActor.y, vx, vy);
    }

    const distances: Partial<Record<CharacterId, number>> = {};
    for (const [slot, actor] of this.actors.entries()) {
      if (slot === gameStore.localSlot) continue;
      const cursor = gameStore.roomSnapshot.cursors[slot];
      if (cursor) {
        actor.x = Phaser.Math.Linear(actor.x, cursor.x, 0.22);
        actor.y = Phaser.Math.Linear(actor.y, cursor.y, 0.22);
        actor.stepAnimation(dt, cursor.vx, cursor.vy);
      } else {
        actor.stepAnimation(dt, 0, 0);
      }
      if (localActor) {
        distances[slot] = Math.hypot(actor.x - localActor.x, actor.y - localActor.y);
      }
    }
    voiceDeadZoneService.updateDeadZoneFilter(gameStore.trip.signalStrength, distances);
  }
}
