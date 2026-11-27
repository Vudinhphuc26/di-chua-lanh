import {
  createInitialConflictState,
  createInitialTripState,
  formatClockLabel,
  formatVnd,
  getSuitcaseWeightKg,
  type CheckinPose,
  type CrowdConflictState,
  type FallbackFacePreset,
  type TripState,
} from '@dichualanh/shared';

type Listener = (state: TripState) => void;

class GameStore {
  public trip: TripState = createInitialTripState();
  public conflict: CrowdConflictState = createInitialConflictState();
  public activePose: CheckinPose = 'normal';
  private listeners = new Set<Listener>();

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.trip);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public notify(): void {
    this.syncHudDom();
    for (const listener of this.listeners) {
      listener(this.trip);
    }
  }

  public resetTrip(): void {
    this.trip = createInitialTripState();
    this.conflict = createInitialConflictState();
    this.activePose = 'normal';
    this.notify();
  }

  public setFallbackFace(preset: FallbackFacePreset): void {
    this.trip.characters.player.fallbackFace = preset;
    this.notify();
  }

  public syncHudDom(): void {
    const sceneTitles: Record<TripState['currentScene'], string> = {
      home: 'Cảnh 1: Căn Phòng Hà Nội',
      airport: 'Cảnh 2: Sân Bay Nội Bài',
      golden_bridge: 'Cảnh 3: Đỉnh Cầu Vàng Đà Nẵng',
    };

    const titleEl = document.getElementById('hud-scene-title');
    const clockEl = document.getElementById('hud-clock');
    const budgetEl = document.getElementById('hud-budget');
    const budgetWrap = budgetEl?.closest('.hud-budget');
    const signalEl = document.getElementById('hud-signal');
    const weightEl = document.getElementById('hud-weight');
    const toastEl = document.getElementById('event-toast');

    if (titleEl) titleEl.textContent = sceneTitles[this.trip.currentScene];
    if (clockEl) clockEl.textContent = formatClockLabel(this.trip.clockMinutes);
    if (budgetEl) budgetEl.textContent = formatVnd(this.trip.budgetVnd);
    if (budgetWrap) {
      budgetWrap.classList.toggle('negative', this.trip.budgetVnd < 0);
    }
    if (signalEl) signalEl.textContent = this.trip.signalStrength;
    if (weightEl) {
      weightEl.textContent = `${getSuitcaseWeightKg(this.trip.suitcase).toFixed(2)} kg`;
    }
    if (toastEl) toastEl.textContent = this.trip.lastEventMessage;
  }
}

export const gameStore = new GameStore();
