export type HiddenItemTag =
  | 'sharp_weapon'
  | 'liquid_over_100ml'
  | 'odorous_banned'
  | 'heavy_prank'
  | 'essential_id'
  | 'sun_protection'
  | 'wearable_layer';

export type CharacterId = 'player' | 'buddy';

export type SignalStrength = '5G' | '4G' | 'E' | 'NO_SERVICE';

export type FallbackFacePreset = 'chill' | 'laugh' | 'shock' | 'derp';

export type CheckinPose = 'normal' | 'heart' | 'peace' | 'handstand';

export interface CatalogItem {
  id: string;
  name: string;
  weightKg: number;
  icon: string;
  roomX: number;
  roomY: number;
  flavorHint: string;
  tags: HiddenItemTag[];
}

export interface SuitcaseItem {
  id: string;
  name: string;
  weightKg: number;
  icon: string;
  tags: HiddenItemTag[];
  packedByPlayerId: CharacterId;
}

export interface PlayerPhysiology {
  stamina: number;
  hydration: number;
  bodyTempC: number;
  bladderUrgency: number;
  stress: number;
  chill: number;
  bruiseLevel: number; // 0..3
  sunburnLevel: number; // 0..2
  extraShirtLayers: number; // 0..5
  faceDoodle: boolean;
}

export interface CharacterState {
  id: CharacterId;
  name: string;
  shirtColor: number;
  physiology: PlayerPhysiology;
  fallbackFace: FallbackFacePreset;
}

export interface HomeEnvironmentState {
  waterHeaterOn: boolean;
  faucetRunning: boolean;
  frontDoorLocked: boolean;
}

export interface LedgerEntry {
  id: string;
  title: string;
  amountVnd: number; // negative = expense/fine, positive = income
  culpritId: CharacterId | 'group';
  scene: 'home' | 'airport' | 'golden_bridge' | 'settlement';
  timestampLabel: string;
}

export interface XRayFinding {
  itemId: string;
  itemName: string;
  icon: string;
  reason: string;
  fineVnd: number;
  confiscated: boolean;
  isPrank: boolean;
  packedByPlayerId: CharacterId;
}

export interface AirportInspectionReport {
  totalWeightKg: number;
  carryOnLimitKg: number;
  overweightKg: number;
  overweightFineVnd: number;
  hasEssentialId: boolean;
  missingIdFineVnd: number;
  xrayFindings: XRayFinding[];
  totalFineVnd: number;
  wearableCountInSuitcase: number;
  passedClean: boolean;
}

export type CrowdConflictPhase =
  | 'idle'
  | 'waiting_politely'
  | 'cut_success'
  | 'quick_chat_battle'
  | 'talked_out'
  | 'brawl'
  | 'security_resolved';

export interface QuickChatOption {
  id: string;
  label: string;
  tone: 'sweet_talk' | 'trash_talk';
  aggroDelta: number;
  replyText: string;
}

export interface CrowdConflictState {
  phase: CrowdConflictPhase;
  initiator: 'player' | 'npc';
  aggro: number;
  timeRemainingSec: number;
  npcLine: string;
  resolutionNote: string;
  fineAppliedVnd: number;
}

export interface FinalSettlementReport {
  initialBudgetVnd: number;
  totalSpentAndFinedVnd: number;
  remainingBudgetVnd: number;
  isBroke: boolean;
  brokeConsequence: string | null;
  tripTitle: string;
  ledger: LedgerEntry[];
  homeBillsTriggered: string[];
  playerBruiseLevel: number;
  buddyBruiseLevel: number;
  extraShirtLayers: number;
}

export interface TripState {
  currentScene: 'home' | 'airport' | 'golden_bridge';
  clockMinutes: number; // minutes from 00:00
  initialBudgetVnd: number;
  budgetVnd: number;
  signalStrength: SignalStrength;
  home: HomeEnvironmentState;
  suitcase: SuitcaseItem[];
  characters: Record<CharacterId, CharacterState>;
  ledger: LedgerEntry[];
  airportResolved: boolean;
  homeReturnEvaluated: boolean;
  crowdResolved: boolean;
  checkinPhotosCount: number;
  lastEventMessage: string;
}
