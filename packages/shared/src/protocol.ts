import {
  applyFriendlyFire,
  buildFinalSettlement,
  clearSuitcase,
  commitAirportResolution,
  createInitialTripState,
  discardSuitcaseItem,
  sneakPrankRock,
  toggleHomeDevice,
  togglePackItem,
  updateCharacterAppearance,
  wearShirtFromSuitcase,
} from './consequenceEngine';
import {
  attemptLineCut,
  callAirportOrParkSecurity,
  createInitialConflictState,
  submitQuickChatLine,
  timeoutQuickChatBattle,
  waitPolitelyInQueue,
} from './crowdConflict';
import { pinItineraryStop, selectFlightTier, selectHotelTier } from './tripPlanner';
import type {
  CharacterAppearance,
  CharacterId,
  CheckinPose,
  CrowdConflictState,
  DestinationStopId,
  FallbackFacePreset,
  FlightTier,
  HotelTier,
  ItinerarySlot,
  TripState,
} from './types';

export interface PlayerCursorState {
  slot: CharacterId;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface FxEvent {
  type: 'friendly_fire' | 'countdown_snap' | 'speech';
  actorSlot: CharacterId;
  targetSlot?: CharacterId;
  action?: 'bonk' | 'sandal_throw' | 'shove';
  text?: string;
}

export interface RoomSnapshot {
  roomCode: string;
  trip: TripState;
  conflict: CrowdConflictState;
  activePose: CheckinPose;
  cursors: Partial<Record<CharacterId, PlayerCursorState>>;
  faceFrames: Partial<Record<CharacterId, string>>;
  crowdDensity: number;
  settlementOpen: boolean;
}

export type ClientMessage =
  | { type: 'join_room'; clientToken: string; playerName: string }
  | { type: 'move_cursor'; x: number; y: number; vx: number; vy: number }
  | { type: 'action_pack_item'; itemId: string }
  | { type: 'action_clear_suitcase' }
  | { type: 'action_sneak_rock' }
  | { type: 'action_toggle_device'; device: 'waterHeater' | 'faucet' }
  | { type: 'action_friendly_fire'; targetId: CharacterId; action: 'bonk' | 'sandal_throw' | 'shove' }
  | { type: 'action_plan_flight'; tier: FlightTier }
  | { type: 'action_plan_hotel'; tier: HotelTier }
  | { type: 'action_plan_stop'; slot: ItinerarySlot; stopId: DestinationStopId }
  | { type: 'action_go_airport' }
  | { type: 'action_wait_queue' }
  | { type: 'action_cut_line'; roll?: number }
  | { type: 'action_quick_chat'; optionId: string }
  | { type: 'action_quick_chat_timeout' }
  | { type: 'action_call_security' }
  | { type: 'action_wear_shirt' }
  | { type: 'action_discard_item'; itemId: string }
  | { type: 'action_board_flight' }
  | { type: 'action_set_pose'; pose: CheckinPose }
  | { type: 'action_set_face'; preset: FallbackFacePreset }
  | { type: 'action_update_appearance'; patch: Partial<CharacterAppearance>; customName?: string }
  | { type: 'action_face_snapshot'; dataUrl: string }
  | { type: 'action_trigger_countdown' }
  | { type: 'action_photo_taken' }
  | { type: 'action_open_settlement' }
  | { type: 'action_reset_trip' }
  | { type: 'rtc_signal'; targetSlot: CharacterId; payload: unknown };

export type ServerMessage =
  | { type: 'welcome'; assignedSlot: CharacterId; snapshot: RoomSnapshot }
  | { type: 'state_sync'; snapshot: RoomSnapshot; fx?: FxEvent }
  | { type: 'cursor_sync'; cursor: PlayerCursorState }
  | { type: 'face_sync'; slot: CharacterId; dataUrl: string }
  | { type: 'rtc_signal'; fromSlot: CharacterId; payload: unknown }
  | { type: 'error'; message: string };

export function createInitialRoomSnapshot(roomCode: string): RoomSnapshot {
  return {
    roomCode,
    trip: createInitialTripState(),
    conflict: createInitialConflictState(),
    activePose: 'normal',
    cursors: {
      player: { slot: 'player', x: 700, y: 870, vx: 0, vy: 0 },
      buddy: { slot: 'buddy', x: 1220, y: 865, vx: 0, vy: 0 },
    },
    faceFrames: {},
    crowdDensity: 0.72,
    settlementOpen: false,
  };
}

/**
 * Pure deterministic reducer dùng chung cho Room Server (Durable Object) và Unit Tests.
 */
export function applyRoomAction(
  snapshot: RoomSnapshot,
  actorSlot: CharacterId,
  msg: ClientMessage,
): FxEvent | undefined {
  const state = snapshot.trip;

  switch (msg.type) {
    case 'action_pack_item':
      togglePackItem(state, msg.itemId, actorSlot);
      return undefined;

    case 'action_clear_suitcase':
      clearSuitcase(state);
      return undefined;

    case 'action_sneak_rock':
      sneakPrankRock(state, actorSlot);
      return {
        type: 'speech',
        actorSlot,
        text: 'Hê hê, nhét cục đá 3kg vào đáy vali!',
      };

    case 'action_toggle_device':
      toggleHomeDevice(state, msg.device);
      return undefined;

    case 'action_friendly_fire':
      applyFriendlyFire(state, msg.targetId, msg.action);
      return {
        type: 'friendly_fire',
        actorSlot,
        targetSlot: msg.targetId,
        action: msg.action,
      };

    case 'action_plan_flight':
      selectFlightTier(state, msg.tier, actorSlot);
      return undefined;

    case 'action_plan_hotel':
      selectHotelTier(state, msg.tier, actorSlot);
      return undefined;

    case 'action_plan_stop':
      pinItineraryStop(state, msg.slot, msg.stopId, actorSlot);
      return undefined;

    case 'action_go_airport':
      state.clockMinutes = 7 * 60 + 15;
      state.currentScene = 'airport';
      state.lastEventMessage =
        '07:15 tại Sân Bay Nội Bài — Đông nghẹt người xếp hàng trước quầy soi chiếu!';
      snapshot.cursors.player = { slot: 'player', x: 415, y: 850, vx: 0, vy: 0 };
      snapshot.cursors.buddy = { slot: 'buddy', x: 195, y: 882, vx: 0, vy: 0 };
      snapshot.cursors.p3 = { slot: 'p3', x: 135, y: 830, vx: 0, vy: 0 };
      snapshot.cursors.p4 = { slot: 'p4', x: 315, y: 922, vx: 0, vy: 0 };
      return undefined;

    case 'action_wait_queue':
      snapshot.conflict = waitPolitelyInQueue(state);
      return undefined;

    case 'action_cut_line':
      snapshot.conflict = attemptLineCut(state, msg.roll);
      return undefined;

    case 'action_quick_chat':
      snapshot.conflict = submitQuickChatLine(state, snapshot.conflict, msg.optionId);
      return snapshot.conflict.phase === 'brawl'
        ? { type: 'friendly_fire', actorSlot, targetSlot: 'player', action: 'bonk' }
        : undefined;

    case 'action_quick_chat_timeout':
      snapshot.conflict = timeoutQuickChatBattle(state, snapshot.conflict);
      return { type: 'friendly_fire', actorSlot, targetSlot: 'player', action: 'shove' };

    case 'action_call_security':
      snapshot.conflict = callAirportOrParkSecurity(state, snapshot.conflict);
      return undefined;

    case 'action_wear_shirt':
      wearShirtFromSuitcase(state, actorSlot);
      return undefined;

    case 'action_discard_item':
      discardSuitcaseItem(state, msg.itemId);
      return undefined;

    case 'action_board_flight':
      if (!state.crowdResolved) {
        snapshot.conflict = waitPolitelyInQueue(state);
      }
      commitAirportResolution(state);
      snapshot.cursors.player = { slot: 'player', x: 820, y: 890, vx: 0, vy: 0 };
      snapshot.cursors.buddy = { slot: 'buddy', x: 1100, y: 890, vx: 0, vy: 0 };
      snapshot.cursors.p3 = { slot: 'p3', x: 580, y: 900, vx: 0, vy: 0 };
      snapshot.cursors.p4 = { slot: 'p4', x: 1340, y: 900, vx: 0, vy: 0 };
      return undefined;

    case 'action_set_pose':
      snapshot.activePose = msg.pose;
      return undefined;

    case 'action_set_face':
      if (state.characters[actorSlot]) {
        state.characters[actorSlot].fallbackFace = msg.preset;
        state.characters[actorSlot].appearance.expression = msg.preset;
      }
      return undefined;

    case 'action_update_appearance':
      updateCharacterAppearance(state, actorSlot, msg.patch, msg.customName);
      return undefined;

    case 'action_trigger_countdown':
      return { type: 'countdown_snap', actorSlot };

    case 'action_photo_taken':
      state.checkinPhotosCount += 1;
      state.lastEventMessage =
        'Tách! Cả nhóm vừa chụp chung ảnh kỷ niệm Cầu Vàng!';
      return undefined;

    case 'action_open_settlement':
      buildFinalSettlement(state);
      snapshot.settlementOpen = true;
      return undefined;

    case 'action_reset_trip': {
      const preservedSlots = [...state.connectedSlots];
      const preservedChars = { ...state.characters };
      const fresh = createInitialTripState();
      fresh.connectedSlots = preservedSlots;
      for (const slot of preservedSlots) {
        if (preservedChars[slot]) {
          fresh.characters[slot] = {
            ...fresh.characters[slot],
            name: preservedChars[slot].name,
            isOnline: true,
          };
        }
      }
      snapshot.trip = fresh;
      snapshot.conflict = createInitialConflictState();
      snapshot.activePose = 'normal';
      snapshot.cursors = {
        player: { slot: 'player', x: 700, y: 870, vx: 0, vy: 0 },
        buddy: { slot: 'buddy', x: 1220, y: 865, vx: 0, vy: 0 },
      };
      snapshot.settlementOpen = false;
      return undefined;
    }

    default:
      return undefined;
  }
}
