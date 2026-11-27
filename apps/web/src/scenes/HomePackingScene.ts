import Phaser from 'phaser';
import {
  HOME_ITEMS_CATALOG,
  applyFriendlyFire,
  getSuitcaseWeightKg,
  isItemInSuitcase,
  sneakPrankRock,
  toggleHomeDevice,
  togglePackItem,
} from '@dichualanh/shared';
import { PaperDollActor } from '../entities/PaperDollActor';
import { gameStore } from '../state/gameStore';

export class HomePackingScene extends Phaser.Scene {
  private player!: PaperDollActor;
  private buddy!: PaperDollActor;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<string, Phaser.Input.Keyboard.Key>;
  private moveTarget: { x: number; y: number } | null = null;
  private heaterVisual!: Phaser.GameObjects.Container;
  private faucetVisual!: Phaser.GameObjects.Container;
  private itemBadges = new Map<string, Phaser.GameObjects.Container>();
  private unsubscribe?: () => void;

  constructor() {
    super('HomePackingScene');
  }

  public create(): void {
    gameStore.trip.currentScene = 'home';
    this.drawApartmentRoom();
    this.drawInteractiveDevices();
    this.drawScatteredItems();

    this.player = new PaperDollActor(this, 310, 420, gameStore.trip.characters.player);
    this.buddy = new PaperDollActor(this, 560, 415, gameStore.trip.characters.buddy);

    this.buddy.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      this.performFriendlyFire('sandal_throw');
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = this.input.keyboard.addKeys('W,A,S,D') as Record<
        string,
        Phaser.Input.Keyboard.Key
      >;
    }

    // Click sàn nhà để di chuyển nhân vật
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: unknown[]) => {
      if (currentlyOver.length === 0) {
        this.moveTarget = {
          x: Phaser.Math.Clamp(pointer.x, 70, 890),
          y: Phaser.Math.Clamp(pointer.y, 275, 505),
        };
      }
    });

    this.unsubscribe = gameStore.subscribe(() => {
      this.refreshVisuals();
      this.renderSidePanel();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribe?.();
    });

    gameStore.notify();
  }

  private drawApartmentRoom(): void {
    const g = this.add.graphics();

    // Tường phòng trọ Hà Nội màu kem ấm
    g.fillStyle(0xf8ebd2, 1);
    g.fillRect(0, 0, 960, 270);

    // Sàn gỗ
    g.fillStyle(0xd9b382, 1);
    g.fillRect(0, 270, 960, 270);
    g.lineStyle(2, 0xb88f5d, 0.65);
    for (let y = 270; y <= 540; y += 34) {
      g.lineBetween(0, y, 960, y);
    }

    // Đường chân tường
    g.lineStyle(4, 0x2c241e, 1);
    g.lineBetween(0, 270, 960, 270);

    // Cửa sổ nhìn ra phố Hà Nội sáng sớm
    g.fillStyle(0xaedcf2, 1);
    g.fillRoundedRect(380, 48, 190, 128, 8);
    g.strokeRoundedRect(380, 48, 190, 128, 8);
    g.lineBetween(475, 48, 475, 176);
    g.lineBetween(380, 112, 570, 112);

    // Giường & Bàn học bên trái
    g.fillStyle(0xe89b72, 1);
    g.fillRoundedRect(36, 190, 165, 92, 10);
    g.strokeRoundedRect(36, 190, 165, 92, 10);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(48, 198, 52, 32, 8);
    g.strokeRoundedRect(48, 198, 52, 32, 8);

    // Bàn học
    g.fillStyle(0xb67e4c, 1);
    g.fillRoundedRect(230, 210, 180, 74, 6);
    g.strokeRoundedRect(230, 210, 180, 74, 6);

    // Khu bếp & nhà tắm bên phải
    g.fillStyle(0xdde7eb, 1);
    g.fillRect(670, 40, 260, 230);
    g.strokeRect(670, 40, 260, 230);

    // Vali mở sẵn giữa phòng
    g.fillStyle(0x2b8ead, 1);
    g.fillRoundedRect(435, 345, 95, 68, 12);
    g.strokeRoundedRect(435, 345, 95, 68, 12);
    g.fillStyle(0x1f6b84, 1);
    g.fillRoundedRect(445, 354, 75, 50, 8);

    this.add
      .text(482, 422, 'VALI XÁCH TAY', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2c241e',
        backgroundColor: '#fff8ea',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);

    this.add
      .text(24, 18, 'HÀ NỘI • 05:30 SÁNG — CHUẨN BỊ RA SÂN BAY', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2c241e',
        backgroundColor: '#f5b041',
        padding: { x: 10, y: 5 },
      })
      .setDepth(5000);
  }

  private drawInteractiveDevices(): void {
    // Công tắc Bình Nóng Lạnh (mặc định ĐANG BẬT!)
    this.heaterVisual = this.add.container(730, 115);
    const hBox = this.add.graphics();
    hBox.fillStyle(0xffffff, 1);
    hBox.lineStyle(3, 0x2c241e, 1);
    hBox.fillRoundedRect(-44, -30, 88, 60, 8);
    hBox.strokeRoundedRect(-44, -30, 88, 60, 8);
    const hLight = this.add.circle(24, -10, 7, 0xe05a47).setName('heaterLight');
    const hText = this.add
      .text(0, 10, 'NÓNG LẠNH', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#2c241e',
      })
      .setOrigin(0.5);
    this.heaterVisual.add([hBox, hLight, hText]);
    this.heaterVisual.setSize(88, 60);
    this.heaterVisual.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      toggleHomeDevice(gameStore.trip, 'waterHeater');
      gameStore.notify();
    });

    // Vòi nước bồn rửa (mặc định ĐANG NHỎ GIỌT!)
    this.faucetVisual = this.add.container(855, 195);
    const fBox = this.add.graphics();
    fBox.fillStyle(0x95b8c9, 1);
    fBox.lineStyle(3, 0x2c241e, 1);
    fBox.fillRoundedRect(-42, -26, 84, 52, 8);
    fBox.strokeRoundedRect(-42, -26, 84, 52, 8);
    const fDrop = this.add.circle(0, 10, 6, 0x2b8ead).setName('faucetDrop');
    const fText = this.add
      .text(0, -10, 'VÒI NƯỚC', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#2c241e',
      })
      .setOrigin(0.5);
    this.faucetVisual.add([fBox, fDrop, fText]);
    this.faucetVisual.setSize(84, 52);
    this.faucetVisual.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      toggleHomeDevice(gameStore.trip, 'faucet');
      gameStore.notify();
    });

    // Nhỏ giọt animation
    this.tweens.add({
      targets: fDrop,
      y: 22,
      alpha: 0.25,
      duration: 650,
      repeat: -1,
    });
  }

  private drawScatteredItems(): void {
    for (const item of HOME_ITEMS_CATALOG) {
      const container = this.add.container(item.roomX, item.roomY);
      const bg = this.add.circle(0, 0, 20, 0xfff8ea, 0.95).setStrokeStyle(2.5, 0x2c241e);
      const icon = this.add.text(0, 0, item.icon, { fontSize: '22px' }).setOrigin(0.5);
      container.add([bg, icon]);
      container.setSize(42, 42);
      container.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        togglePackItem(gameStore.trip, item.id, 'player');
        gameStore.notify();
      });
      container.setDepth(item.roomY);
      this.itemBadges.set(item.id, container);
    }
  }

  private performFriendlyFire(action: 'bonk' | 'sandal_throw'): void {
    const msg = applyFriendlyFire(gameStore.trip, 'buddy', action);
    this.buddy.triggerKnockback(1);
    this.buddy.say(action === 'sandal_throw' ? 'Ối! Sao lại ném dép vào mặt tao?!' : 'Á đau đầu quá!');
    this.player.say(action === 'sandal_throw' ? 'Ăn dép tổ ong này!' : 'Cho chừa cái tội láo!');

    if (action === 'sandal_throw') {
      const sandal = this.add.text(this.player.x, this.player.y - 50, '🩴', { fontSize: '28px' });
      sandal.setDepth(6000);
      this.tweens.add({
        targets: sandal,
        x: this.buddy.x,
        y: this.buddy.y - 68,
        angle: 540,
        duration: 240,
        onComplete: () => sandal.destroy(),
      });
    }

    gameStore.trip.lastEventMessage = msg;
    gameStore.notify();
  }

  private refreshVisuals(): void {
    this.player.syncFromState(gameStore.trip.characters.player);
    this.buddy.syncFromState(gameStore.trip.characters.buddy);

    const hLight = this.heaterVisual.getByName('heaterLight') as Phaser.GameObjects.Arc;
    if (hLight) {
      hLight.setFillStyle(gameStore.trip.home.waterHeaterOn ? 0xe05a47 : 0x2e7d5b);
    }
    const fDrop = this.faucetVisual.getByName('faucetDrop') as Phaser.GameObjects.Arc;
    if (fDrop) {
      fDrop.setVisible(gameStore.trip.home.faucetRunning);
    }

    for (const item of HOME_ITEMS_CATALOG) {
      const badge = this.itemBadges.get(item.id);
      if (badge) {
        badge.setVisible(!isItemInSuitcase(gameStore.trip, item.id));
      }
    }
  }

  private renderSidePanel(): void {
    const panel = document.getElementById('side-panel');
    if (!panel || gameStore.trip.currentScene !== 'home') return;

    const weight = getSuitcaseWeightKg(gameStore.trip.suitcase);
    const { waterHeaterOn, faucetRunning } = gameStore.trip.home;

    const itemsHtml = HOME_ITEMS_CATALOG.map((item) => {
      const packed = isItemInSuitcase(gameStore.trip, item.id);
      return `
        <button class="item-chip ${packed ? 'packed' : ''}" data-pack-id="${item.id}" title="${item.flavorHint}">
          <span class="item-icon">${item.icon}</span>
          <span class="item-meta">
            <span class="item-name">${item.name}</span>
            <span class="item-kg">${item.weightKg} kg ${packed ? '• Trong vali' : ''}</span>
          </span>
        </button>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="panel-section">
        <h3>
          <span>🧳 Soạn Vali Tự Do (Không Luật Cấm)</span>
          <span>${weight.toFixed(2)} kg</span>
        </h3>
        <p class="subtle-note">
          Nhấn đồ trên sàn hoặc bên dưới để nhét vào vali. Game sẽ <strong>không nhắc luật</strong> lúc ở nhà!
        </p>
        <div class="item-grid">${itemsHtml}</div>
      </div>

      <div class="panel-section">
        <h3>🏠 Thiết Bị Trong Phòng (Tùy Bạn Xử Lý)</h3>
        <div class="switch-row">
          <span>🔥 Bình nóng lạnh</span>
          <div class="btn-row">
            <span class="status-pill ${waterHeaterOn ? 'status-on' : 'status-off'}">
              ${waterHeaterOn ? 'ĐANG BẬT' : 'ĐÃ TẮT'}
            </span>
            <button class="btn" id="btn-toggle-heater">Bấm công tắc</button>
          </div>
        </div>
        <div class="switch-row">
          <span>🚰 Vòi nước bồn rửa</span>
          <div class="btn-row">
            <span class="status-pill ${faucetRunning ? 'status-on' : 'status-off'}">
              ${faucetRunning ? 'ĐANG CHẢY' : 'ĐÃ KHÓA'}
            </span>
            <button class="btn" id="btn-toggle-faucet">Vặn khóa</button>
          </div>
        </div>
      </div>

      <div class="panel-section">
        <h3>🥊 Tương Tác "Tác Động Vật Lý" Bạn Thân</h3>
        <div class="btn-row">
          <button class="btn btn-amber" id="btn-bonk-buddy">👊 Cốc đầu bạn</button>
          <button class="btn btn-danger" id="btn-sandal-buddy">🩴 Ném dép tổ ong</button>
          <button class="btn" id="btn-prank-rock">🪨 Bạn nhét trộm đá 3kg</button>
        </div>
      </div>

      <button class="btn btn-primary btn-full" id="btn-go-airport">
        🚕 Xong Rồi! Ra Sân Bay Nội Bài →
      </button>
    `;

    panel.querySelectorAll<HTMLButtonElement>('[data-pack-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.packId;
        if (id) {
          togglePackItem(gameStore.trip, id, 'player');
          gameStore.notify();
        }
      });
    });

    panel.querySelector('#btn-toggle-heater')?.addEventListener('click', () => {
      toggleHomeDevice(gameStore.trip, 'waterHeater');
      gameStore.notify();
    });

    panel.querySelector('#btn-toggle-faucet')?.addEventListener('click', () => {
      toggleHomeDevice(gameStore.trip, 'faucet');
      gameStore.notify();
    });

    panel.querySelector('#btn-bonk-buddy')?.addEventListener('click', () => {
      this.performFriendlyFire('bonk');
    });

    panel.querySelector('#btn-sandal-buddy')?.addEventListener('click', () => {
      this.performFriendlyFire('sandal_throw');
    });

    panel.querySelector('#btn-prank-rock')?.addEventListener('click', () => {
      const added = sneakPrankRock(gameStore.trip);
      if (added) {
        this.buddy.say('Hê hê, nhét cục đá 3kg vào đáy vali cho mày tập tạ!');
      } else {
        this.buddy.say('Đá nằm sẵn dưới đáy vali rồi bạn hiền!');
      }
      gameStore.notify();
    });

    panel.querySelector('#btn-go-airport')?.addEventListener('click', () => {
      gameStore.trip.clockMinutes = 7 * 60 + 15;
      gameStore.trip.currentScene = 'airport';
      gameStore.trip.lastEventMessage =
        '07:15 tại Sân Bay Nội Bài — Đông nghẹt người xếp hàng trước quầy soi chiếu!';
      this.scene.start('AirportTransitScene');
    });
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    let vx = 0;
    let vy = 0;
    const speed = 210;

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
      const dx = this.moveTarget.x - this.player.x;
      const dy = this.moveTarget.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        vx = (dx / dist) * speed;
        vy = (dy / dist) * speed;
      } else {
        this.moveTarget = null;
      }
    }

    this.player.x = Phaser.Math.Clamp(this.player.x + vx * dt, 70, 890);
    this.player.y = Phaser.Math.Clamp(this.player.y + vy * dt, 275, 505);
    this.player.stepAnimation(dt, vx, vy);
    this.buddy.stepAnimation(dt, 0, 0);
  }
}
