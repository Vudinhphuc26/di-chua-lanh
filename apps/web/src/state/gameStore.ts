import {
  applyRoomAction,
  createInitialRoomSnapshot,
  formatClockLabel,
  formatVnd,
  getSuitcaseWeightKg,
  type CharacterId,
  type ClientMessage,
  type CrowdConflictState,
  type FallbackFacePreset,
  type FxEvent,
  type PlayerCursorState,
  type RoomSnapshot,
  type TripState,
} from '@dichualanh/shared';
import { coopClient } from '../services/CoopClient';
import { faceCamService } from '../services/FaceCamService';
import { juiceService } from '../services/JuiceService';
import { soundManager } from '../services/SoundManager';
import { voiceDeadZoneService } from '../services/VoiceDeadZoneService';
import { uiIcon } from '../ui/GameUiIcons';
import {
  closeQuickPopover,
  getActivePopoverKey,
  openQuickPopover,
} from '../ui/QuickPopover';
import { openTravelTrunkModal } from '../ui/TravelTrunkModal';

type Listener = (state: TripState, fx?: FxEvent) => void;

class GameStore {
  public roomSnapshot: RoomSnapshot = createInitialRoomSnapshot('SOLO');
  public hasReviewedPlan = false;
  private listeners = new Set<Listener>();
  private sceneChangeHandler?: (nextScene: TripState['currentScene']) => void;
  private remoteFaceImages = new Map<CharacterId, HTMLImageElement>();
  private toastTimer?: number;
  private lastToastText = '';
  private staticIconsHydrated = false;

  constructor() {
    coopClient.bindCallbacks({
      onWelcome: (_slot, snapshot) => {
        const prevScene = this.roomSnapshot.trip.currentScene;
        this.roomSnapshot = snapshot;
        this.syncFaceImagesFromSnapshot(snapshot);
        if (prevScene !== snapshot.trip.currentScene) {
          this.sceneChangeHandler?.(snapshot.trip.currentScene);
        }
        this.notify();
      },
      onStateSync: (snapshot, fx) => {
        const prevScene = this.roomSnapshot.trip.currentScene;
        this.roomSnapshot = snapshot;
        this.syncFaceImagesFromSnapshot(snapshot);
        if (prevScene !== snapshot.trip.currentScene) {
          this.sceneChangeHandler?.(snapshot.trip.currentScene);
        }
        this.notify(fx);
      },
      onCursorSync: (cursor: PlayerCursorState) => {
        this.roomSnapshot.cursors[cursor.slot] = cursor;
      },
      onFaceSync: (slot, dataUrl) => {
        this.roomSnapshot.faceFrames[slot] = dataUrl;
        this.cacheFaceImage(slot, dataUrl);
      },
      onRtcSignal: (fromSlot, payload) => {
        void voiceDeadZoneService.handleSignal(fromSlot, payload);
      },
      onStatusChange: () => {
        this.syncHudDom();
      },
    });
  }

  public get trip(): TripState {
    return this.roomSnapshot.trip;
  }

  public get conflict(): CrowdConflictState {
    return this.roomSnapshot.conflict;
  }

  public set conflict(val: CrowdConflictState) {
    this.roomSnapshot.conflict = val;
  }

  public get activePose() {
    return this.roomSnapshot.activePose;
  }

  public set activePose(pose) {
    this.roomSnapshot.activePose = pose;
  }

  public get localSlot(): CharacterId {
    return coopClient.isConnected ? coopClient.localSlot : 'player';
  }

  public setSceneChangeHandler(handler: (nextScene: TripState['currentScene']) => void): void {
    this.sceneChangeHandler = handler;
  }

  public markPlanReviewed(): void {
    if (!this.hasReviewedPlan) {
      this.hasReviewedPlan = true;
      this.notify();
    }
  }

  private syncFaceImagesFromSnapshot(snap: RoomSnapshot): void {
    for (const [slot, dataUrl] of Object.entries(snap.faceFrames) as Array<
      [CharacterId, string | undefined]
    >) {
      if (dataUrl) {
        this.cacheFaceImage(slot, dataUrl);
      }
    }
  }

  private cacheFaceImage(slot: CharacterId, dataUrl: string): void {
    const img = new Image();
    img.src = dataUrl;
    this.remoteFaceImages.set(slot, img);
  }

  public getRemoteFaceImage(slot: CharacterId): HTMLImageElement | null {
    const img = this.remoteFaceImages.get(slot);
    if (img && img.complete && img.naturalWidth > 0) {
      return img;
    }
    return null;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.trip);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public notify(fx?: FxEvent): void {
    this.syncHudDom();
    for (const listener of this.listeners) {
      listener(this.trip, fx);
    }
  }

  public dispatch(msg: ClientMessage): FxEvent | undefined {
    if (coopClient.isConnected) {
      coopClient.send(msg);
      return undefined;
    }

    const prevScene = this.roomSnapshot.trip.currentScene;
    const fx = applyRoomAction(this.roomSnapshot, 'player', msg);
    if (prevScene !== this.roomSnapshot.trip.currentScene) {
      this.sceneChangeHandler?.(this.roomSnapshot.trip.currentScene);
    }
    this.notify(fx);
    return fx;
  }

  public resetTrip(): void {
    this.hasReviewedPlan = false;
    this.dispatch({ type: 'action_reset_trip' });
  }

  public setFallbackFace(preset: FallbackFacePreset): void {
    this.dispatch({ type: 'action_set_face', preset });
  }

  public closePopovers(): void {
    closeQuickPopover();
  }

  private ensureStaticHudIcons(): void {
    if (this.staticIconsHydrated) return;
    const coinEl = document.getElementById('res-icon-coin');
    const clockEl = document.getElementById('res-icon-clock');
    const moodEl = document.getElementById('res-icon-mood');
    const coopEl = document.getElementById('res-icon-coop');
    const menuBtn = document.getElementById('btn-open-menu');
    const addBudget = document.getElementById('btn-add-budget');
    const addMood = document.getElementById('btn-add-mood');
    const addCoop = document.getElementById('btn-add-coop');

    if (coinEl) coinEl.innerHTML = uiIcon('coin', 32);
    if (clockEl) clockEl.innerHTML = uiIcon('clock', 24);
    if (moodEl) moodEl.innerHTML = uiIcon('pose_heart', 26);
    if (coopEl) coopEl.innerHTML = uiIcon('coop_party', 26);
    if (menuBtn) menuBtn.innerHTML = uiIcon('gear', 28);
    if (addBudget) addBudget.innerHTML = uiIcon('plus_orb', 20);
    if (addMood) addMood.innerHTML = uiIcon('plus_orb', 20);
    if (addCoop) addCoop.innerHTML = uiIcon('plus_orb', 20);

    this.staticIconsHydrated = Boolean(coinEl && menuBtn);
  }

  public syncHudDom(): void {
    this.ensureStaticHudIcons();

    const sceneMeta: Record<TripState['currentScene'], { title: string; label: string; pct: number }> = {
      home: { title: 'Phòng Hà Nội', label: 'CHẶNG 1/3', pct: 33 },
      airport: { title: 'Sân Bay Nội Bài', label: 'CHẶNG 2/3', pct: 66 },
      golden_bridge: { title: 'Cầu Vàng', label: 'CHẶNG 3/3', pct: 100 },
    };

    const meta = sceneMeta[this.trip.currentScene];
    const localChar = this.trip.characters[this.localSlot] ?? this.trip.characters.player;

    const avatarMini = document.getElementById('hud-avatar-mini') as HTMLCanvasElement | null;
    if (avatarMini) {
      const mctx = avatarMini.getContext('2d');
      if (mctx) {
        const src = faceCamService.getUpdatedFaceCanvas(localChar.appearance, true);
        mctx.clearRect(0, 0, 96, 96);
        mctx.drawImage(src, 0, 0, 96, 96);
      }
    }

    const nameEl = document.getElementById('hud-player-name');
    const stageLabelEl = document.getElementById('hud-stage-label');
    const stagePctEl = document.getElementById('hud-stage-pct');
    const stageFillEl = document.getElementById('hud-journey-fill');
    const sceneLabelEl = document.getElementById('hud-scene-label');
    const budgetEl = document.getElementById('hud-budget-val');
    const budgetWrap = budgetEl?.closest('.hud-budget');
    const moodEl = document.getElementById('hud-mood-val');
    const coopEl = document.getElementById('hud-coop-val');
    const toastEl = document.getElementById('event-toast');

    if (nameEl) nameEl.textContent = localChar.name;
    if (stageLabelEl) stageLabelEl.textContent = meta.label;
    if (stagePctEl) stagePctEl.textContent = `${meta.pct}%`;
    if (stageFillEl) stageFillEl.style.width = `${meta.pct}%`;
    if (sceneLabelEl) {
      sceneLabelEl.textContent = `${formatClockLabel(this.trip.clockMinutes)} • ${this.trip.signalStrength} • ${meta.title}`;
    }
    if (budgetEl) budgetEl.textContent = formatVnd(this.trip.budgetVnd);
    if (budgetWrap) {
      budgetWrap.classList.toggle('negative', this.trip.budgetVnd < 0);
    }
    if (moodEl) {
      const moodPct = Math.max(0, Math.min(100, Math.round(localChar.physiology.stamina - localChar.physiology.stress * 0.4)));
      moodEl.textContent = `${moodPct}%`;
    }
    if (coopEl) {
      coopEl.textContent = coopClient.isConnected
        ? `${coopClient.roomCode} (${this.trip.connectedSlots.length}/4)`
        : `${this.trip.connectedSlots.length}/4P`;
    }

    if (toastEl && this.trip.lastEventMessage !== this.lastToastText) {
      this.lastToastText = this.trip.lastEventMessage;
      toastEl.textContent = this.trip.lastEventMessage;
      toastEl.classList.remove('faded');
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        toastEl.classList.add('faded');
      }, 3600);
    }

    this.bindHudButtons();
  }

  private bindHudButtons(): void {
    const avatarBtn = document.getElementById('btn-hud-avatar');
    const menuBtn = document.getElementById('btn-open-menu');
    const addBudget = document.getElementById('btn-add-budget');
    const addMood = document.getElementById('btn-add-mood');
    const addCoop = document.getElementById('btn-add-coop');

    if (avatarBtn) {
      avatarBtn.onclick = () => {
        soundManager.playUiClick();
        openTravelTrunkModal('avatar');
      };
    }

    if (menuBtn) {
      menuBtn.onclick = () => {
        soundManager.playUiClick();
        if (getActivePopoverKey() === 'top_menu') {
          closeQuickPopover();
          return;
        }
        this.openMenuPopover();
      };
    }

    if (addBudget) {
      addBudget.onclick = () => {
        soundManager.playUiClick();
        openTravelTrunkModal('planner');
      };
    }

    if (addMood) {
      addMood.onclick = () => {
        soundManager.playUiClick();
        openTravelTrunkModal('avatar');
      };
    }

    if (addCoop) {
      addCoop.onclick = () => {
        soundManager.playUiClick();
        if (getActivePopoverKey() === 'top_menu') {
          closeQuickPopover();
          return;
        }
        this.openMenuPopover();
      };
    }
  }

  private openMenuPopover(): void {
    const volPct = Math.round(soundManager.masterSlider * 100);
    const slotLabelMap: Record<CharacterId, string> = {
      player: 'P1',
      buddy: 'P2',
      p3: 'P3',
      p4: 'P4',
    };
    const count = this.trip.connectedSlots.length;
    const coopSection = !coopClient.isConnected
      ? `
        <button class="btn-cushion btn-sky btn-full" id="btn-create-coop">
          ${uiIcon('coop_party', 18)} TẠO PHÒNG CO-OP (1–4P)
        </button>
        <div class="btn-row">
          <input class="coop-input" id="input-room-code" placeholder="MÃ PHÒNG" maxlength="8" aria-label="Mã phòng Co-op" />
          <button class="btn-cushion btn-lime" id="btn-join-coop">VÀO PHÒNG</button>
        </div>
      `
      : `
        <span class="coop-badge" id="coop-room-badge">
          Phòng ${coopClient.roomCode} (${count}/4P) • Bạn là ${slotLabelMap[coopClient.localSlot]}
        </span>
        <button class="btn-cushion btn-amber btn-full" id="btn-copy-invite">
          ${uiIcon('planner', 18)} COPY LINK MỜI BẠN
        </button>
        <button class="btn-cushion ${voiceDeadZoneService.isMicEnabled ? 'btn-lime' : 'btn-cream'} btn-full" id="btn-toggle-mic">
          ${uiIcon(voiceDeadZoneService.isMicEnabled ? 'mic_on' : 'mic_off', 18)}
          ${voiceDeadZoneService.isMicEnabled ? 'MIC VOICE: ĐANG BẬT' : 'MIC VOICE: TẮT'}
        </button>
      `;

    openQuickPopover({
      key: 'top_menu',
      anchor: 'top-right',
      title: 'MENU & CÀI ĐẶT',
      html: `
        <div class="ms-plot-section">
          <div class="btn-row" style="align-items:center;">
            ${uiIcon('speaker', 22)}
            <input
              id="input-master-vol"
              class="audio-slider"
              type="range"
              min="0"
              max="100"
              value="${volPct}"
              aria-label="Âm lượng tổng"
            />
            <strong style="font-family:var(--font-display);font-size:0.86rem;">${volPct}%</strong>
          </div>
          <div class="btn-row">
            <button class="btn-cushion btn-mini ${soundManager.musicEnabled ? 'btn-amber' : 'btn-cream'}" id="btn-toggle-music">
              ${uiIcon('music', 16)} ${soundManager.musicEnabled ? 'Nhạc: Bật' : 'Nhạc: Tắt'}
            </button>
            <button class="btn-cushion btn-mini ${juiceService.reduceMotion ? 'btn-lime' : 'btn-cream'}" id="btn-reduce-motion">
              ${uiIcon('sparkle', 16)} ${juiceService.reduceMotion ? 'Êm mắt: Bật' : 'Giảm rung'}
            </button>
          </div>
        </div>
        <div class="ms-plot-section">
          <p class="subtle-note" style="margin-bottom:4px;">Tổ đội Co-op (tối đa 4 người chung phòng)</p>
          ${coopSection}
        </div>
        <button class="btn-cushion btn-coral btn-mini btn-full" id="btn-menu-reset-trip">
          Chơi lại chuyến mới từ đầu
        </button>
      `,
      onBind: (container) => {
        container.querySelector<HTMLInputElement>('#input-master-vol')?.addEventListener('input', (e) => {
          const val = Number((e.target as HTMLInputElement).value) / 100;
          soundManager.setMasterVolume(val);
          this.openMenuPopover();
        });

        container.querySelector('#btn-toggle-music')?.addEventListener('click', () => {
          soundManager.toggleMusic();
          soundManager.playUiClick();
          this.openMenuPopover();
        });

        container.querySelector('#btn-reduce-motion')?.addEventListener('click', () => {
          juiceService.toggleReduceMotion();
          soundManager.playUiClick();
          this.openMenuPopover();
        });

        container.querySelector('#btn-create-coop')?.addEventListener('click', async () => {
          soundManager.playUiClick();
          try {
            await coopClient.createRoom();
            this.openMenuPopover();
          } catch (err) {
            this.trip.lastEventMessage = (err as Error).message;
            this.syncHudDom();
          }
        });

        container.querySelector('#btn-join-coop')?.addEventListener('click', async () => {
          soundManager.playUiClick();
          const input = container.querySelector<HTMLInputElement>('#input-room-code');
          const code = input?.value.trim().toUpperCase();
          if (code) {
            try {
              await coopClient.connectToRoom(code);
              this.openMenuPopover();
            } catch (err) {
              this.trip.lastEventMessage = (err as Error).message;
              this.syncHudDom();
            }
          }
        });

        container.querySelector('#btn-copy-invite')?.addEventListener('click', async () => {
          soundManager.playUiClick();
          const invite = coopClient.getInviteUrl();
          try {
            await navigator.clipboard.writeText(invite);
            this.trip.lastEventMessage = `Đã chép link mời phòng ${coopClient.roomCode}!`;
          } catch {
            this.trip.lastEventMessage = `Link mời phòng: ${invite}`;
          }
          this.syncHudDom();
        });

        container.querySelector('#btn-toggle-mic')?.addEventListener('click', async () => {
          soundManager.playUiClick();
          await voiceDeadZoneService.toggleMic(this.trip.connectedSlots, this.localSlot);
          this.openMenuPopover();
        });

        container.querySelector('#btn-menu-reset-trip')?.addEventListener('click', () => {
          soundManager.playUiClick();
          closeQuickPopover();
          this.resetTrip();
        });
      },
    });
  }
}

export const gameStore = new GameStore();
