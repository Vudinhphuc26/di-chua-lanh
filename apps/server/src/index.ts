import { DurableObject } from 'cloudflare:workers';
import {
  applyRoomAction,
  createInitialRoomSnapshot,
  ensureCharacterSlot,
  type CharacterId,
  type ClientMessage,
  type RoomSnapshot,
  type ServerMessage,
} from '@dichualanh/shared';

const SLOT_ORDER: CharacterId[] = ['player', 'buddy', 'p3', 'p4'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_FACE_DATA_URL_LEN = 65_536;

interface WsAttachment {
  slot: CharacterId;
  clientToken: string;
  playerName: string;
}

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function generateRoomCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export class TripRoomDO extends DurableObject<Env> {
  private snapshot: RoomSnapshot | null = null;
  private tokenToSlot = new Map<string, CharacterId>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_state (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          snapshot TEXT NOT NULL,
          tokens TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )
      `);

      const rows = this.ctx.storage.sql
        .exec<{ snapshot: string; tokens: string }>('SELECT snapshot, tokens FROM room_state WHERE id = 1')
        .toArray();
      if (rows.length > 0) {
        this.snapshot = JSON.parse(rows[0].snapshot) as RoomSnapshot;
        const parsedTokens = JSON.parse(rows[0].tokens) as Array<[string, CharacterId]>;
        this.tokenToSlot = new Map(parsedTokens);
      }
    });
  }

  private ensureSnapshot(roomCode: string): RoomSnapshot {
    if (!this.snapshot) {
      this.snapshot = createInitialRoomSnapshot(roomCode);
      this.persist();
    }
    return this.snapshot;
  }

  private persist(): void {
    if (!this.snapshot) return;
    this.ctx.storage.sql.exec(
      'INSERT OR REPLACE INTO room_state (id, snapshot, tokens, updated_at) VALUES (1, ?, ?, ?)',
      JSON.stringify(this.snapshot),
      JSON.stringify([...this.tokenToSlot.entries()]),
      Date.now(),
    );
  }

  private sendTo(ws: WebSocket, msg: ServerMessage): void {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // Ignore closed socket errors during broadcast
    }
  }

  private broadcast(msg: ServerMessage, excludeWs?: WebSocket): void {
    const raw = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === excludeWs) continue;
      try {
        ws.send(raw);
      } catch {
        // Socket closing
      }
    }
  }

  private assignSlot(clientToken: string, playerName: string, roomCode: string): CharacterId | null {
    const snap = this.ensureSnapshot(roomCode);
    const existing = this.tokenToSlot.get(clientToken);
    if (existing) {
      ensureCharacterSlot(snap.trip, existing, playerName, true);
      this.persist();
      return existing;
    }

    const usedSlots = new Set(this.tokenToSlot.values());
    const freeSlot = SLOT_ORDER.find((slot) => !usedSlots.has(slot));
    if (!freeSlot) {
      return null;
    }

    this.tokenToSlot.set(clientToken, freeSlot);
    ensureCharacterSlot(snap.trip, freeSlot, playerName, true);
    if (!snap.cursors[freeSlot]) {
      const idx = SLOT_ORDER.indexOf(freeSlot);
      snap.cursors[freeSlot] = {
        slot: freeSlot,
        x: 240 + idx * 85,
        y: 410 + (idx % 2) * 18,
        vx: 0,
        vy: 0,
      };
    }
    snap.trip.lastEventMessage = `${snap.trip.characters[freeSlot]?.name ?? freeSlot} đã vào phòng Co-op (${snap.trip.connectedSlots.length}/4P)!`;
    this.persist();
    return freeSlot;
  }

  async initRoom(roomCode: string): Promise<{ roomCode: string }> {
    this.ensureSnapshot(roomCode);
    return { roomCode };
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const roomCode = url.pathname.split('/').pop()?.toUpperCase() || 'CHUALA';
    this.ensureSnapshot(roomCode);

    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json(this.snapshot, { headers: corsHeaders() });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Tạm gắn attachment mặc định; slot chính thức gán khi nhận join_room
    const placeholder: WsAttachment = {
      slot: 'player',
      clientToken: '',
      playerName: 'Khách',
    };
    server.serializeAttachment(placeholder);
    this.ctx.acceptWebSocket(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws: WebSocket, message: ArrayBuffer | string): Promise<void> {
    if (typeof message !== 'string') return;

    let parsed: ClientMessage;
    try {
      parsed = JSON.parse(message) as ClientMessage;
    } catch {
      this.sendTo(ws, { type: 'error', message: 'Invalid JSON message' });
      return;
    }

    const snap = this.ensureSnapshot('CHUALA');

    if (parsed.type === 'join_room') {
      const token = (parsed.clientToken || crypto.randomUUID()).slice(0, 64);
      const name = (parsed.playerName || '').trim().slice(0, 24);
      const assigned = this.assignSlot(token, name, snap.roomCode);
      if (!assigned) {
        this.sendTo(ws, { type: 'error', message: 'Phòng đã đủ 4 người chơi!' });
        ws.close(1008, 'Room full');
        return;
      }

      const attachment: WsAttachment = {
        slot: assigned,
        clientToken: token,
        playerName: snap.trip.characters[assigned]?.name ?? assigned,
      };
      ws.serializeAttachment(attachment);

      this.sendTo(ws, {
        type: 'welcome',
        assignedSlot: assigned,
        snapshot: snap,
      });
      this.broadcast({ type: 'state_sync', snapshot: snap }, ws);
      return;
    }

    const attachment = ws.deserializeAttachment() as WsAttachment | null;
    if (!attachment || !attachment.clientToken) {
      this.sendTo(ws, { type: 'error', message: 'Must send join_room first' });
      return;
    }

    const actorSlot = attachment.slot;

    if (parsed.type === 'move_cursor') {
      const cursor = {
        slot: actorSlot,
        x: Math.max(50, Math.min(910, parsed.x)),
        y: Math.max(250, Math.min(520, parsed.y)),
        vx: parsed.vx,
        vy: parsed.vy,
      };
      snap.cursors[actorSlot] = cursor;
      this.broadcast({ type: 'cursor_sync', cursor }, ws);
      return;
    }

    if (parsed.type === 'action_face_snapshot') {
      if (
        typeof parsed.dataUrl === 'string' &&
        parsed.dataUrl.startsWith('data:image/') &&
        parsed.dataUrl.length <= MAX_FACE_DATA_URL_LEN
      ) {
        snap.faceFrames[actorSlot] = parsed.dataUrl;
        this.persist();
        this.broadcast({ type: 'face_sync', slot: actorSlot, dataUrl: parsed.dataUrl }, ws);
      }
      return;
    }

    if (parsed.type === 'rtc_signal') {
      for (const peerWs of this.ctx.getWebSockets()) {
        const peerAtt = peerWs.deserializeAttachment() as WsAttachment | null;
        if (peerAtt && peerAtt.slot === parsed.targetSlot) {
          this.sendTo(peerWs, {
            type: 'rtc_signal',
            fromSlot: actorSlot,
            payload: parsed.payload,
          });
        }
      }
      return;
    }

    const fx = applyRoomAction(snap, actorSlot, parsed);
    this.persist();
    this.broadcast({
      type: 'state_sync',
      snapshot: snap,
      fx,
    });
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    if (code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code)) {
      ws.close(code, reason);
    } else {
      ws.close();
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, 'WebSocket error');
    } catch {
      // Ignore already closed socket
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return Response.json({ ok: true }, { headers: corsHeaders() });
    }

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const roomCode = generateRoomCode();
      const stub = env.TRIP_ROOM.getByName(roomCode);
      await stub.initRoom(roomCode);
      return Response.json({ roomCode }, { headers: corsHeaders() });
    }

    if (url.pathname.startsWith('/ws/')) {
      const roomCode = url.pathname.slice(4).trim().toUpperCase();
      if (!/^[A-Z0-9]{4,12}$/.test(roomCode)) {
        return new Response('Invalid room code', { status: 400, headers: corsHeaders() });
      }
      const stub = env.TRIP_ROOM.getByName(roomCode);
      return stub.fetch(request);
    }

    return new Response('Đi Chữa Lành Co-op Room Worker', {
      status: 200,
      headers: corsHeaders(),
    });
  },
} satisfies ExportedHandler<Env>;
