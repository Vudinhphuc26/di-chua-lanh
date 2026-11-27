import Phaser from 'phaser';
import {
  CARRY_ON_LIMIT_KG,
  QUICK_CHAT_OPTIONS,
  attemptLineCut,
  callAirportOrParkSecurity,
  commitAirportResolution,
  createInitialConflictState,
  discardSuitcaseItem,
  evaluateAirportInspection,
  formatVnd,
  submitQuickChatLine,
  timeoutQuickChatBattle,
  waitPolitelyInQueue,
  wearShirtFromSuitcase,
} from '@dichualanh/shared';
import { PaperDollActor } from '../entities/PaperDollActor';
import { gameStore } from '../state/gameStore';

export class AirportTransitScene extends Phaser.Scene {
  private player!: PaperDollActor;
  private buddy!: PaperDollActor;
  private scaleText!: Phaser.GameObjects.Text;
  private alarmBanner!: Phaser.GameObjects.Text;
  private quickChatTimer?: ReturnType<typeof setInterval>;
  private unsubscribe?: () => void;

  constructor() {
    super('AirportTransitScene');
  }

  public create(): void {
    gameStore.trip.currentScene = 'airport';
    gameStore.conflict = createInitialConflictState();
    this.drawAirportHall();

    this.player = new PaperDollActor(this, 240, 415, gameStore.trip.characters.player);
    this.buddy = new PaperDollActor(this, 165, 430, gameStore.trip.characters.buddy);

    this.unsubscribe = gameStore.subscribe(() => {
      this.refreshAirportVisuals();
      this.renderSidePanel();
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearQuickChatTimer();
      this.unsubscribe?.();
      this.closeModal();
    });

    gameStore.notify();
  }

  private drawAirportHall(): void {
    const g = this.add.graphics();

    // Sảnh Nội Bài hiện đại
    g.fillStyle(0xe5eff5, 1);
    g.fillRect(0, 0, 960, 250);

    // Sàn đá bóng
    g.fillStyle(0xd3dce0, 1);
    g.fillRect(0, 250, 960, 290);
    g.lineStyle(3, 0x2c241e, 1);
    g.lineBetween(0, 250, 960, 250);

    // Quầy Soi Chiếu X-Quang & Cân Hành Lý bên phải
    g.fillStyle(0x2d3b45, 1);
    g.fillRoundedRect(580, 195, 290, 120, 12);
    g.strokeRoundedRect(580, 195, 290, 120, 12);

    // Màn hình X-quang phát sáng xanh
    g.fillStyle(0x14332a, 1);
    g.fillRoundedRect(605, 212, 130, 74, 6);
    g.strokeRoundedRect(605, 212, 130, 74, 6);

    // Cân điện tử
    g.fillStyle(0x4a5b68, 1);
    g.fillRoundedRect(470, 355, 110, 42, 6);
    g.strokeRoundedRect(470, 355, 110, 42, 6);

    this.scaleText = this.add
      .text(525, 336, '0.00 kg', {
        fontFamily: 'monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#2e7d5b',
        backgroundColor: '#1d262b',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    this.alarmBanner = this.add
      .text(725, 155, 'MÁY SOI AN NINH', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff',
        backgroundColor: '#2b8ead',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5);

    // Hàng NPC đứng xếp hàng
    const npcColors = [0x8e44ad, 0x2b8ead, 0xd35400, 0x16a085];
    npcColors.forEach((col, i) => {
      const nx = 345 + i * 48;
      const ny = 390 + (i % 2) * 14;
      const npc = this.add.graphics();
      npc.fillStyle(col, 1);
      npc.lineStyle(2.5, 0x2c241e, 1);
      npc.fillRoundedRect(nx - 14, ny - 45, 28, 36, 8);
      npc.strokeRoundedRect(nx - 14, ny - 45, 28, 36, 8);
      npc.fillStyle(0xffdfba, 1);
      npc.fillCircle(nx, ny - 60, 14);
      npc.strokeCircle(nx, ny - 60, 14);
      npc.setDepth(ny);
    });

    // Dây chắn hàng
    g.lineStyle(4, 0xe05a47, 1);
    g.lineBetween(275, 445, 515, 445);

    this.add
      .text(24, 18, 'SÂN BAY NỘI BÀI • 07:15 — XẾP HÀNG & SOI CHIẾU HÀNH LÝ', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2c241e',
        backgroundColor: '#f5b041',
        padding: { x: 10, y: 5 },
      })
      .setDepth(5000);
  }

  private refreshAirportVisuals(): void {
    this.player.syncFromState(gameStore.trip.characters.player);
    this.buddy.syncFromState(gameStore.trip.characters.buddy);

    const report = evaluateAirportInspection(gameStore.trip);
    this.scaleText.setText(`${report.totalWeightKg.toFixed(2)} / ${CARRY_ON_LIMIT_KG} kg`);
    this.scaleText.setColor(report.overweightKg > 0 ? '#ff6b57' : '#6ef3b3');

    if (report.xrayFindings.length > 0 || report.overweightKg > 0 || !report.hasEssentialId) {
      this.alarmBanner.setText('🚨 CÒI HÚ BÁO ĐỘNG!');
      this.alarmBanner.setBackgroundColor('#e05a47');
    } else {
      this.alarmBanner.setText('✅ SOI CHIẾU HỢP LỆ');
      this.alarmBanner.setBackgroundColor('#2e7d5b');
    }
  }

  private renderSidePanel(): void {
    const panel = document.getElementById('side-panel');
    if (!panel || gameStore.trip.currentScene !== 'airport') return;

    const report = evaluateAirportInspection(gameStore.trip);
    const conflict = gameStore.conflict;

    const findingsHtml = [
      report.overweightKg > 0
        ? `<li>⚖️ <strong>Quá cân ${report.overweightKg}kg</strong> (Phạt ${formatVnd(report.overweightFineVnd)})</li>`
        : '',
      !report.hasEssentialId
        ? `<li>🪪 <strong>Quên thẻ CCCD ở nhà!</strong> (Phí xác minh hỏa tốc ${formatVnd(report.missingIdFineVnd)})</li>`
        : '',
      ...report.xrayFindings.map(
        (f) =>
          `<li>${f.icon} <strong>${f.itemName}:</strong> ${f.reason} ${
            f.fineVnd > 0 ? `(Phạt ${formatVnd(f.fineVnd)})` : '(Tịch thu)'
          }</li>`,
      ),
    ]
      .filter(Boolean)
      .join('');

    const crowdHtml = !gameStore.trip.crowdResolved
      ? `
        <p class="subtle-note">Hàng làm thủ tục dài dằng dặc. Bạn chọn làm người văn minh hay chơi liều?</p>
        <div class="btn-row">
          <button class="btn btn-primary" id="btn-wait-queue">🧍 Đứng xếp hàng (+45 phút)</button>
          <button class="btn btn-danger" id="btn-cut-line">⚡ Bấm "CHEN HÀNG!"</button>
        </div>
      `
      : `<p class="subtle-note"><strong>Trạng thái hàng đợi:</strong> ${conflict.resolutionNote || 'Đã qua hàng đợi.'}</p>`;

    const discardButtonsHtml = report.xrayFindings
      .map(
        (f) =>
          `<button class="btn" data-discard-id="${f.itemId}">🗑️ Vứt ${f.icon} ${f.itemName}</button>`,
      )
      .join('');

    panel.innerHTML = `
      <div class="panel-section">
        <h3>🚶 Bước 1: Xếp Hàng Làm Thủ Tục</h3>
        ${crowdHtml}
      </div>

      <div class="panel-section">
        <h3>🔍 Bước 2: Cân Hành Lý & Máy Soi X-Quang</h3>
        <div class="xray-box ${report.passedClean ? '' : 'alarm'}">
          <div><strong>Cân nặng:</strong> ${report.totalWeightKg.toFixed(2)} kg / Giới hạn ${CARRY_ON_LIMIT_KG.toFixed(1)} kg</div>
          <div><strong>Quỹ phạt dự kiến:</strong> ${formatVnd(report.totalFineVnd)}</div>
          ${
            findingsHtml
              ? `<ul class="finding-list">${findingsHtml}</ul>`
              : `<p style="margin:6px 0 0;">✨ Tuyệt vời! Vali sạch bóng không vi phạm gì.</p>`
          }
        </div>

        <div class="btn-row">
          <button class="btn btn-amber" id="btn-wear-shirt" ${report.wearableCountInSuitcase === 0 ? 'disabled' : ''}>
            👕 Mặc chồng áo lên người (${report.wearableCountInSuitcase} đồ mặc được)
          </button>
          ${discardButtonsHtml}
        </div>
      </div>

      <button class="btn btn-primary btn-full" id="btn-board-flight">
        ✈️ Chốt Thông Quan & Bay Vào Đà Nẵng →
      </button>
    `;

    panel.querySelector('#btn-wait-queue')?.addEventListener('click', () => {
      gameStore.conflict = waitPolitelyInQueue(gameStore.trip);
      this.player.say('Xếp hàng từ từ cho văn minh vậy...');
      gameStore.notify();
    });

    panel.querySelector('#btn-cut-line')?.addEventListener('click', () => {
      gameStore.conflict = attemptLineCut(gameStore.trip);
      if (gameStore.conflict.phase === 'cut_success') {
        this.player.x = 460;
        this.player.say('Lách phát lên đầu hàng luôn, ez!');
        gameStore.notify();
      } else {
        this.openQuickChatModal();
      }
    });

    panel.querySelector('#btn-wear-shirt')?.addEventListener('click', () => {
      const res = wearShirtFromSuitcase(gameStore.trip, 'player');
      if (res.wornItemName) {
        this.player.say(`Mặc chồng ${res.layers} lớp áo luôn, khỏi phạt!`);
      }
      gameStore.notify();
    });

    panel.querySelectorAll<HTMLButtonElement>('[data-discard-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.discardId;
        if (id) {
          discardSuitcaseItem(gameStore.trip, id);
          gameStore.notify();
        }
      });
    });

    panel.querySelector('#btn-board-flight')?.addEventListener('click', () => {
      if (!gameStore.trip.crowdResolved) {
        gameStore.conflict = waitPolitelyInQueue(gameStore.trip);
      }
      commitAirportResolution(gameStore.trip);
      this.scene.start('GoldenBridgeCheckinScene');
    });
  }

  private openQuickChatModal(): void {
    this.clearQuickChatTimer();
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const renderModal = () => {
      const c = gameStore.conflict;
      if (c.phase !== 'quick_chat_battle') {
        modalRoot.innerHTML = `
          <div class="modal-card">
            <h2>${c.phase === 'brawl' ? '💥 XÔ XÁT ĐÁM ĐÔNG!' : c.phase === 'security_resolved' ? '👮 BIÊN BẢN AN NINH' : '😅 THOÁT HIỂM TRONG GANG TẤC'}</h2>
            <p>${c.npcLine}</p>
            <p><strong>Kết quả:</strong> ${c.resolutionNote}</p>
            <button class="btn btn-primary" id="btn-close-conflict">Tiếp tục soi chiếu hành lý</button>
          </div>
        `;
        modalRoot.querySelector('#btn-close-conflict')?.addEventListener('click', () => {
          this.closeModal();
          gameStore.notify();
        });
        return;
      }

      const optionsHtml = QUICK_CHAT_OPTIONS.map(
        (opt) => `
          <button class="btn ${opt.tone === 'sweet_talk' ? 'btn-primary' : 'btn-danger'}" data-chat-id="${opt.id}">
            ${opt.label}
          </button>
        `,
      ).join('');

      modalRoot.innerHTML = `
        <div class="modal-card">
          <h2>🚨 BỊ BẮT QUẢ TANG CHEN HÀNG! (${c.timeRemainingSec}s)</h2>
          <p>${c.npcLine}</p>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;margin-bottom:4px;">
              <span>Thanh Nóng Giận Đám Đông</span>
              <span>${c.aggro}%</span>
            </div>
            <div class="aggro-bar-wrap">
              <div class="aggro-bar-fill" style="width:${c.aggro}%"></div>
            </div>
          </div>
          <div class="btn-row" style="flex-direction:column;">
            ${optionsHtml}
            <button class="btn btn-coastal" id="btn-call-security">👮 Bấm Gọi An Ninh / Công An Sân Bay!</button>
          </div>
        </div>
      `;

      modalRoot.querySelectorAll<HTMLButtonElement>('[data-chat-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.clearQuickChatTimer();
          const chatId = btn.dataset.chatId!;
          gameStore.conflict = submitQuickChatLine(gameStore.trip, gameStore.conflict, chatId);
          if (gameStore.conflict.phase === 'brawl') {
            this.player.triggerKnockback(-1);
            this.player.say('Á! Đấm nhau giữa sảnh Nội Bài!');
          } else {
            this.player.say('Dạ em cảm ơn chị đẹp!');
          }
          renderModal();
          gameStore.notify();
        });
      });

      modalRoot.querySelector('#btn-call-security')?.addEventListener('click', () => {
        this.clearQuickChatTimer();
        gameStore.conflict = callAirportOrParkSecurity(gameStore.trip, gameStore.conflict);
        this.player.say('Toang! Tự gọi công an xong tự nộp phạt!');
        renderModal();
        gameStore.notify();
      });
    };

    modalRoot.classList.remove('hidden');
    renderModal();

    this.quickChatTimer = setInterval(() => {
      if (gameStore.conflict.phase !== 'quick_chat_battle') {
        this.clearQuickChatTimer();
        return;
      }
      gameStore.conflict.timeRemainingSec -= 1;
      if (gameStore.conflict.timeRemainingSec <= 0) {
        this.clearQuickChatTimer();
        gameStore.conflict = timeoutQuickChatBattle(gameStore.trip, gameStore.conflict);
        this.player.triggerKnockback(-1);
        gameStore.notify();
      }
      renderModal();
    }, 1000);
  }

  private clearQuickChatTimer(): void {
    if (this.quickChatTimer) {
      clearInterval(this.quickChatTimer);
      this.quickChatTimer = undefined;
    }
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
