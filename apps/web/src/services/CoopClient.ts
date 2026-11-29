import type {
  CharacterId,
  ClientMessage,
  FxEvent,
  PlayerCursorState,
  RoomSnapshot,
  ServerMessage,
} from '@dichualanh/shared';

function getSessionToken(): string {
  const existing = sessionStorage.getItem('dcl_client_token');
  if (existing) return existing;
  const created =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  sessionStorage.setItem('dcl_client_token', created);
  return created;
}

function getSessionPlayerName(): string {
  const existing = sessionStorage.getItem('dcl_player_name');
  if (existing) return existing;
  const randomTag = Math.floor(10 + Math.random() * 89);
  const created = `Khách #${randomTag}`;
  sessionStorage.setItem('dcl_player_name', created);
  return created;
}

export interface CoopCallbacks {
  onWelcome: (slot: CharacterId, snapshot: RoomSnapshot) => void;
  onStateSync: (snapshot: RoomSnapshot, fx?: FxEvent) => void;
  onCursorSync: (cursor: PlayerCursorState) => void;
  onFaceSync: (slot: CharacterId, dataUrl: string) => void;
  onRtcSignal: (fromSlot: CharacterId, payload: unknown) => void;
  onStatusChange: () => void;
}

export class CoopClient {
  private ws: WebSocket | null = null;
  private callbacks: CoopCallbacks | null = null;
  private lastCursorSentAt = 0;
  public roomCode: string | null = null;
  public localSlot: CharacterId = 'player';
  public isConnected = false;
  public statusText = 'Chế độ Solo (Chơi thử 1 mình)';

  public bindCallbacks(cb: CoopCallbacks): void {
    this.callbacks = cb;
  }

  public async createRoom(): Promise<string> {
    const res = await fetch('/api/rooms', { method: 'POST' });
    if (!res.ok) {
      throw new Error('Không tạo được phòng Co-op. Hãy chắc chắn server Wrangler đang chạy!');
    }
    const data = (await res.json()) as { roomCode: string };
    await this.connectToRoom(data.roomCode);
    return data.roomCode;
  }

  public async connectToRoom(rawCode: string): Promise<void> {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    this.disconnect();
    this.roomCode = code;
    this.statusText = `Đang nối vào phòng ${code}...`;
    this.callbacks?.onStatusChange();

    // Cập nhật URL query ?room=XXXXXX để dễ copy mời bạn
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/${code}`;

    await new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.addEventListener('open', () => {
        this.isConnected = true;
        this.send({
          type: 'join_room',
          clientToken: getSessionToken(),
          playerName: getSessionPlayerName(),
        });
        resolve();
      });

      ws.addEventListener('error', () => {
        this.isConnected = false;
        this.statusText = `Lỗi kết nối phòng ${code}`;
        this.callbacks?.onStatusChange();
        reject(new Error(`Không kết nối được phòng ${code}`));
      });

      ws.addEventListener('close', () => {
        this.isConnected = false;
        if (this.roomCode === code) {
          this.statusText = `Đã ngắt kết nối phòng ${code}`;
          this.callbacks?.onStatusChange();
        }
      });

      ws.addEventListener('message', (event) => {
        if (typeof event.data !== 'string') return;
        let msg: ServerMessage;
        try {
          msg = JSON.parse(event.data) as ServerMessage;
        } catch {
          return;
        }

        if (msg.type === 'welcome') {
          this.localSlot = msg.assignedSlot;
          this.statusText = `Đã vào phòng ${code}`;
          this.callbacks?.onWelcome(msg.assignedSlot, msg.snapshot);
        } else if (msg.type === 'state_sync') {
          this.callbacks?.onStateSync(msg.snapshot, msg.fx);
        } else if (msg.type === 'cursor_sync') {
          this.callbacks?.onCursorSync(msg.cursor);
        } else if (msg.type === 'face_sync') {
          this.callbacks?.onFaceSync(msg.slot, msg.dataUrl);
        } else if (msg.type === 'rtc_signal') {
          this.callbacks?.onRtcSignal(msg.fromSlot, msg.payload);
        } else if (msg.type === 'error') {
          this.statusText = msg.message;
          this.callbacks?.onStatusChange();
        }
      });
    });
  }

  public disconnect(): void {
    if (this.ws) {
      try {
        this.ws.close(1000, 'Leave room');
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.isConnected = false;
    this.roomCode = null;
    this.localSlot = 'player';
    this.statusText = 'Chế độ Solo';
    this.callbacks?.onStatusChange();
  }

  public send(msg: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  public sendCursorThrottled(x: number, y: number, vx: number, vy: number): void {
    if (!this.isConnected) return;
    const now = performance.now();
    if (now - this.lastCursorSentAt < 65) return; // ~15Hz
    this.lastCursorSentAt = now;
    this.send({ type: 'move_cursor', x, y, vx, vy });
  }

  public getInviteUrl(): string {
    if (!this.roomCode) return window.location.href;
    const url = new URL(window.location.href);
    url.searchParams.set('room', this.roomCode);
    return url.toString();
  }
}

export const coopClient = new CoopClient();
