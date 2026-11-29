import { findCatalogItem } from './itemsCatalog';
import {
  applyDestinationPlanConsequences,
  createDefaultTripPlan,
  getEffectiveCarryOnLimitKg,
} from './tripPlanner';
import type {
  AirportInspectionReport,
  CharacterAppearance,
  CharacterId,
  CharacterState,
  FinalSettlementReport,
  LedgerEntry,
  SuitcaseItem,
  TripState,
  XRayFinding,
} from './types';

export const CARRY_ON_LIMIT_KG = 7.0;
export const OVERWEIGHT_FINE_VND = 1_000_000;
export const MISSING_ID_FINE_VND = 300_000;
export const SHARP_WEAPON_FINE_VND = 500_000;
export const ODOROUS_BANNED_FINE_VND = 500_000;
export const WATER_HEATER_EVN_FINE_VND = 2_000_000;
export const FAUCET_FLOOD_FINE_VND = 1_500_000;

const SLOT_DEFAULTS: Record<CharacterId, { name: string; appearance: CharacterAppearance }> = {
  player: {
    name: 'Bạn (Trưởng đoàn)',
    appearance: {
      outfitId: 'denim_overalls',
      hairStyle: 'long_wavy',
      hairColor: '#ffde37',
      skinTone: '#fed7b2',
      shirtColor: 0x709eb9,
      expression: 'chill',
      accessory: 'none',
    },
  },
  buddy: {
    name: 'Thằng Bạn Thân',
    appearance: {
      outfitId: 'ao_dai_vn',
      hairStyle: 'short_spiky',
      hairColor: '#582b26',
      skinTone: '#fed7b2',
      shirtColor: 0xe5595d,
      expression: 'laugh',
      accessory: 'non_la',
    },
  },
  p3: {
    name: 'Bạn Thân #3',
    appearance: {
      outfitId: 'hoodie_street',
      hairStyle: 'bun_top',
      hairColor: '#582b26',
      skinTone: '#fed7b2',
      shirtColor: 0x5ea8dc,
      expression: 'laugh',
      accessory: 'hoa_su',
    },
  },
  p4: {
    name: 'Bạn Thân #4',
    appearance: {
      outfitId: 'vip_chic',
      hairStyle: 'long_wavy',
      hairColor: '#784436',
      skinTone: '#fed7b2',
      shirtColor: 0xbf7a6b,
      expression: 'shock',
      accessory: 'mu_tai_beo',
    },
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function formatClockLabel(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function createCharacterState(
  id: CharacterId,
  customName?: string,
  isOnline = false,
): CharacterState {
  const preset = SLOT_DEFAULTS[id];
  const appearance: CharacterAppearance = { ...preset.appearance };
  return {
    id,
    name: customName?.trim() || preset.name,
    shirtColor: appearance.shirtColor,
    fallbackFace: appearance.expression,
    appearance,
    isOnline,
    physiology: {
      stamina: 95,
      hydration: 90,
      bodyTempC: 36.7,
      bladderUrgency: 10,
      stress: 10,
      chill: 70,
      bruiseLevel: 0,
      sunburnLevel: 0,
      extraShirtLayers: 0,
      faceDoodle: false,
    },
  };
}

export function updateCharacterAppearance(
  state: TripState,
  slot: CharacterId,
  patch: Partial<CharacterAppearance>,
  customName?: string,
): CharacterState {
  const char = ensureCharacterSlot(state, slot, customName, state.characters[slot]?.isOnline ?? false);
  char.appearance = {
    ...char.appearance,
    ...patch,
  };
  char.shirtColor = char.appearance.shirtColor;
  char.fallbackFace = char.appearance.expression;
  if (customName !== undefined && customName.trim()) {
    char.name = customName.trim().slice(0, 24);
  }
  state.lastEventMessage = `${char.name} vừa thay đổi diện mạo!`;
  return char;
}

export function ensureCharacterSlot(
  state: TripState,
  slot: CharacterId,
  customName?: string,
  isOnline = true,
): CharacterState {
  if (!state.characters[slot]) {
    state.characters[slot] = createCharacterState(slot, customName, isOnline);
  } else {
    if (customName?.trim()) {
      state.characters[slot].name = customName.trim();
    }
    state.characters[slot].isOnline = isOnline;
  }

  if (!state.connectedSlots.includes(slot)) {
    state.connectedSlots.push(slot);
  }
  return state.characters[slot];
}

export function createInitialTripState(): TripState {
  return {
    currentScene: 'home',
    clockMinutes: 5 * 60 + 30, // 05:30 sáng
    initialBudgetVnd: 5_000_000,
    budgetVnd: 5_000_000,
    signalStrength: '5G',
    home: {
      waterHeaterOn: true, // Bẫy ngầm mặc định đang bật!
      faucetRunning: true, // Bẫy ngầm mặc định đang nhỏ giọt!
      frontDoorLocked: false,
    },
    suitcase: [],
    characters: {
      player: createCharacterState('player', 'Bạn (Trưởng đoàn)', false),
      buddy: createCharacterState('buddy', 'Thằng Bạn Thân', false),
    },
    connectedSlots: ['player'],
    plan: createDefaultTripPlan(),
    planModified: false,
    ledger: [],
    airportResolved: false,
    homeReturnEvaluated: false,
    crowdResolved: false,
    checkinPhotosCount: 0,
    lastEventMessage: '05:30 tại Hà Nội — Vali đang mở, thích nhét gì thì nhét rồi ra sân bay!',
  };
}

export function getSuitcaseWeightKg(suitcase: SuitcaseItem[]): number {
  const sum = suitcase.reduce((acc, item) => acc + item.weightKg, 0);
  return Math.round(sum * 100) / 100;
}

export function isItemInSuitcase(state: TripState, itemId: string): boolean {
  return state.suitcase.some((item) => item.id === itemId);
}

/**
 * Thêm hoặc bỏ đồ khỏi vali một cách hoàn toàn tự do, không hiện bất kỳ cảnh báo luật lệ nào.
 */
export function togglePackItem(
  state: TripState,
  itemId: string,
  packedByPlayerId: CharacterId = 'player',
): { packed: boolean; itemName: string } {
  const existingIdx = state.suitcase.findIndex((item) => item.id === itemId);
  if (existingIdx >= 0) {
    const [removed] = state.suitcase.splice(existingIdx, 1);
    state.lastEventMessage = `Đã lấy "${removed.name}" ra khỏi vali.`;
    return { packed: false, itemName: removed.name };
  }

  const catalogItem = findCatalogItem(itemId);
  if (!catalogItem) {
    throw new Error(`Không tìm thấy vật phẩm với id: ${itemId}`);
  }

  state.suitcase.push({
    id: catalogItem.id,
    name: catalogItem.name,
    weightKg: catalogItem.weightKg,
    icon: catalogItem.icon,
    tags: [...catalogItem.tags],
    packedByPlayerId,
  });
  state.lastEventMessage = `Đã nhét "${catalogItem.name}" vào vali.`;
  return { packed: true, itemName: catalogItem.name };
}

/**
 * Dọn sạch toàn bộ vật phẩm đang nằm trong vali trả về đúng vị trí trong phòng.
 */
export function clearSuitcase(state: TripState): number {
  const count = state.suitcase.length;
  state.suitcase = [];
  if (count > 0) {
    state.lastEventMessage = 'Đã dọn sạch toàn bộ đồ khỏi vali trả về phòng.';
  }
  return count;
}

/**
 * Nhét trộm cục đá 3kg vào vali như trò đùa của đồng đội.
 */
export function sneakPrankRock(state: TripState, actorId: CharacterId = 'buddy'): boolean {
  if (isItemInSuitcase(state, 'cuc_da_3kg')) {
    return false;
  }
  const rock = findCatalogItem('cuc_da_3kg');
  if (!rock) return false;
  state.suitcase.push({
    id: rock.id,
    name: rock.name,
    weightKg: rock.weightKg,
    icon: rock.icon,
    tags: [...rock.tags],
    packedByPlayerId: actorId,
  });
  const actorName = state.characters[actorId]?.name ?? 'Thằng Bạn Thân';
  state.lastEventMessage = `${actorName} cười khúc khích vừa lén nhét gì đó vào đáy vali...`;
  return true;
}

export function toggleHomeDevice(
  state: TripState,
  device: 'waterHeater' | 'faucet',
): boolean {
  if (device === 'waterHeater') {
    state.home.waterHeaterOn = !state.home.waterHeaterOn;
    state.lastEventMessage = state.home.waterHeaterOn
      ? 'Đã bật công tắc Bình nóng lạnh (đèn đỏ sáng).'
      : 'Đã tắt Bình nóng lạnh.';
    return state.home.waterHeaterOn;
  }

  state.home.faucetRunning = !state.home.faucetRunning;
  state.lastEventMessage = state.home.faucetRunning
    ? 'Vòi nước bồn rửa vẫn đang nhỏ giọt tí tách.'
    : 'Đã khóa chặt vòi nước.';
  return state.home.faucetRunning;
}

export function applyFriendlyFire(
  state: TripState,
  targetId: CharacterId,
  action: 'bonk' | 'sandal_throw' | 'shove',
): string {
  const target = ensureCharacterSlot(state, targetId, undefined, state.characters[targetId]?.isOnline ?? false);
  target.physiology.bruiseLevel = clamp(target.physiology.bruiseLevel + 1, 0, 3);
  target.physiology.stress = clamp(target.physiology.stress + 18, 0, 100);
  target.physiology.chill = clamp(target.physiology.chill - 10, 0, 100);

  const actionLabels: Record<typeof action, string> = {
    bonk: 'cốc một phát nổ đom đóm mắt',
    sandal_throw: 'phi thẳng dép tổ ong vào mặt',
    shove: 'đẩy ngã sấp mặt xuống sàn',
  };

  const msg = `${target.name} vừa bị ${actionLabels[action]}! (U đầu cấp ${target.physiology.bruiseLevel})`;
  state.lastEventMessage = msg;
  return msg;
}

/**
 * Chiêu "Mặc chồng áo lên người" ngay tại sảnh sân bay để lách phí quá cân.
 */
export function wearShirtFromSuitcase(
  state: TripState,
  wearerId: CharacterId = 'player',
): { wornItemName: string | null; newWeightKg: number; layers: number } {
  const idx = state.suitcase.findIndex((item) => item.tags.includes('wearable_layer'));
  const char = ensureCharacterSlot(state, wearerId, undefined, state.characters[wearerId]?.isOnline ?? false);
  if (idx < 0) {
    return {
      wornItemName: null,
      newWeightKg: getSuitcaseWeightKg(state.suitcase),
      layers: char.physiology.extraShirtLayers,
    };
  }

  const [item] = state.suitcase.splice(idx, 1);
  char.physiology.extraShirtLayers = clamp(char.physiology.extraShirtLayers + 1, 0, 5);
  char.physiology.bodyTempC = Math.round((char.physiology.bodyTempC + 0.4) * 10) / 10;
  char.physiology.stress = clamp(char.physiology.stress + 6, 0, 100);

  const newWeightKg = getSuitcaseWeightKg(state.suitcase);
  state.lastEventMessage = `${char.name} mặc chồng "${item.name}" lên người! Vali giảm còn ${newWeightKg}kg (đang mặc ${char.physiology.extraShirtLayers} lớp).`;

  return {
    wornItemName: item.name,
    newWeightKg,
    layers: char.physiology.extraShirtLayers,
  };
}

export function discardSuitcaseItem(state: TripState, itemId: string): boolean {
  const idx = state.suitcase.findIndex((item) => item.id === itemId);
  if (idx < 0) return false;
  const [removed] = state.suitcase.splice(idx, 1);
  state.lastEventMessage = `Đã ngậm ngùi vứt "${removed.name}" vào thùng rác an ninh sân bay.`;
  return true;
}

export function evaluateAirportInspection(state: TripState): AirportInspectionReport {
  const carryOnLimitKg = getEffectiveCarryOnLimitKg(state);
  const totalWeightKg = getSuitcaseWeightKg(state.suitcase);
  const overweightKg = Math.max(0, Math.round((totalWeightKg - carryOnLimitKg) * 100) / 100);
  const overweightFineVnd = overweightKg > 0 ? OVERWEIGHT_FINE_VND : 0;

  const hasEssentialId = state.suitcase.some((item) => item.tags.includes('essential_id'));
  const missingIdFineVnd = hasEssentialId ? 0 : MISSING_ID_FINE_VND;

  const xrayFindings: XRayFinding[] = [];
  for (const item of state.suitcase) {
    if (item.tags.includes('sharp_weapon')) {
      xrayFindings.push({
        itemId: item.id,
        itemName: item.name,
        icon: item.icon,
        reason: 'Vật sắc nhọn cấm mang lên khoang hành khách',
        fineVnd: SHARP_WEAPON_FINE_VND,
        confiscated: true,
        isPrank: false,
        packedByPlayerId: item.packedByPlayerId,
      });
    } else if (item.tags.includes('liquid_over_100ml')) {
      xrayFindings.push({
        itemId: item.id,
        itemName: item.name,
        icon: item.icon,
        reason: 'Chất lỏng trên 100ml — An ninh tịch thu thẳng tay!',
        fineVnd: 0,
        confiscated: true,
        isPrank: false,
        packedByPlayerId: item.packedByPlayerId,
      });
    } else if (item.tags.includes('odorous_banned')) {
      xrayFindings.push({
        itemId: item.id,
        itemName: item.name,
        icon: item.icon,
        reason: 'Còi hú sầu riêng nồng nặc — Phạt vệ sinh & giữ lại tại cửa',
        fineVnd: ODOROUS_BANNED_FINE_VND,
        confiscated: true,
        isPrank: false,
        packedByPlayerId: item.packedByPlayerId,
      });
    } else if (item.tags.includes('heavy_prank')) {
      xrayFindings.push({
        itemId: item.id,
        itemName: item.name,
        icon: item.icon,
        reason: 'Phát hiện cục đá 3kg nhét trộm gây quá cân!',
        fineVnd: 0,
        confiscated: true,
        isPrank: true,
        packedByPlayerId: item.packedByPlayerId,
      });
    }
  }

  const xrayFineSum = xrayFindings.reduce((sum, f) => sum + f.fineVnd, 0);
  const totalFineVnd = overweightFineVnd + missingIdFineVnd + xrayFineSum;
  const wearableCountInSuitcase = state.suitcase.filter((i) => i.tags.includes('wearable_layer')).length;

  return {
    totalWeightKg,
    carryOnLimitKg,
    overweightKg,
    overweightFineVnd,
    hasEssentialId,
    missingIdFineVnd,
    xrayFindings,
    totalFineVnd,
    wearableCountInSuitcase,
    passedClean: totalFineVnd === 0 && xrayFindings.length === 0,
  };
}

export function addLedgerEntry(
  state: TripState,
  title: string,
  amountVnd: number,
  culpritId: CharacterId | 'group',
  scene: LedgerEntry['scene'],
): void {
  state.budgetVnd += amountVnd;
  state.ledger.push({
    id: `ledger_${state.ledger.length + 1}`,
    title,
    amountVnd,
    culpritId,
    scene,
    timestampLabel: formatClockLabel(state.clockMinutes),
  });
}

/**
 * Chốt kiểm tra sân bay: trừ tiền phạt vào quỹ chung, tịch thu hàng cấm, bay vào Đà Nẵng.
 */
export function commitAirportResolution(state: TripState): AirportInspectionReport {
  const report = evaluateAirportInspection(state);
  if (state.airportResolved) {
    return report;
  }

  if (report.overweightFineVnd > 0) {
    addLedgerEntry(
      state,
      `Phạt hành lý xách tay quá cân (${report.totalWeightKg}kg / ${report.carryOnLimitKg}kg)`,
      -report.overweightFineVnd,
      'group',
      'airport',
    );
  }

  if (report.missingIdFineVnd > 0) {
    addLedgerEntry(
      state,
      'Quên CCCD ở Hà Nội — Phí hỏa tốc xác minh & gửi xe ôm ra Nội Bài',
      -report.missingIdFineVnd,
      'player',
      'airport',
    );
    state.characters.player.physiology.stress = clamp(
      state.characters.player.physiology.stress + 25,
      0,
      100,
    );
  }

  for (const finding of report.xrayFindings) {
    if (finding.fineVnd > 0) {
      addLedgerEntry(
        state,
        `An ninh sân bay: ${finding.itemName} (${finding.reason})`,
        -finding.fineVnd,
        finding.packedByPlayerId,
        'airport',
      );
    } else {
      state.ledger.push({
        id: `ledger_${state.ledger.length + 1}`,
        title: `Bị thu giữ tại cửa soi chiếu: ${finding.itemName}`,
        amountVnd: 0,
        culpritId: finding.packedByPlayerId,
        scene: 'airport',
        timestampLabel: formatClockLabel(state.clockMinutes),
      });
    }

    if (finding.confiscated) {
      const idx = state.suitcase.findIndex((item) => item.id === finding.itemId);
      if (idx >= 0) {
        state.suitcase.splice(idx, 1);
      }
    }
  }

  // Chi phí vé máy bay dựa theo lựa chọn trên Trip Planner
  if (state.plan.flightTier === 'budget_2am') {
    addLedgerEntry(
      state,
      'Vé máy bay siêu rẻ bay 2h sáng + Taxi về Đà Nẵng (rớt thể lực)',
      -800_000,
      state.plan.flightBookedBy,
      'airport',
    );
    for (const ch of Object.values(state.characters)) {
      ch.physiology.stamina = clamp(ch.physiology.stamina - 15, 0, 100);
      ch.physiology.stress = clamp(ch.physiology.stress + 12, 0, 100);
    }
  } else {
    addLedgerEntry(state, 'Vé máy bay giá rẻ + Taxi về Đà Nẵng', -1_800_000, 'group', 'airport');
  }

  state.airportResolved = true;
  state.currentScene = 'golden_bridge';
  state.clockMinutes = 9 * 60 + 20; // 09:20 sáng hôm sau trên đỉnh Cầu Vàng
  state.signalStrength = 'E'; // Lên đỉnh núi Bà Nà tụt sóng!

  const planNotes = state.planModified ? applyDestinationPlanConsequences(state) : [];

  state.lastEventMessage =
    planNotes.length > 0
      ? `Tới Đà Nẵng! ${planNotes[0]}`
      : report.totalFineVnd > 0
        ? `Bay tới Đà Nẵng với cái ví nhẹ bẫng sau ${formatVnd(report.totalFineVnd)} tiền phạt sân bay!`
        : 'Thông quan trót lọt không mất đồng phạt nào! Lên thẳng Cầu Vàng thôi!';

  return report;
}

export function evaluateHomeReturnConsequences(state: TripState): string[] {
  const triggered: string[] = [];

  if (state.home.waterHeaterOn) {
    triggered.push('Quên tắt Bình nóng lạnh ở Hà Nội suốt chuyến đi -> Hóa đơn EVN nhảy số!');
  }
  if (state.home.faucetRunning) {
    triggered.push('Quên khóa vòi nước bồn rửa -> Sàn nhà trọ ngập lênh láng, đền chủ nhà!');
  }

  if (state.homeReturnEvaluated) {
    return triggered;
  }

  state.clockMinutes += 180;

  if (state.home.waterHeaterOn) {
    addLedgerEntry(
      state,
      'Hóa đơn EVN: Quên tắt bình nóng lạnh ở nhà',
      -WATER_HEATER_EVN_FINE_VND,
      'player',
      'settlement',
    );
  }

  if (state.home.faucetRunning) {
    addLedgerEntry(
      state,
      'Đền bù ngập sàn nhà trọ do quên khóa vòi nước',
      -FAUCET_FLOOD_FINE_VND,
      'group',
      'settlement',
    );
  }

  state.homeReturnEvaluated = true;
  return triggered;
}

export function buildFinalSettlement(state: TripState): FinalSettlementReport {
  const homeBillsTriggered = evaluateHomeReturnConsequences(state);
  const totalSpentAndFinedVnd = state.ledger
    .filter((entry) => entry.amountVnd < 0)
    .reduce((sum, entry) => sum + Math.abs(entry.amountVnd), 0);

  const remainingBudgetVnd = state.budgetVnd;
  const isBroke = remainingBudgetVnd < 0;
  const brokeConsequence = isBroke
    ? `Âm quỹ ${formatVnd(Math.abs(remainingBudgetVnd))}! Cả đội bị giữ lại quán Mì Quảng rửa bát thuê 3 ngày để gạt nợ.`
    : null;

  const playerBruiseLevel = state.characters.player.physiology.bruiseLevel;
  const buddyBruiseLevel = state.characters.buddy.physiology.bruiseLevel;
  const extraShirtLayers = state.characters.player.physiology.extraShirtLayers;

  let tripTitle = 'Đoàn Du Lịch Văn Minh Gương Mẫu';
  if (isBroke && (playerBruiseLevel > 0 || buddyBruiseLevel > 0)) {
    tripTitle = 'Biệt Đội Vỡ Nợ & Tác Động Vật Lý';
  } else if (isBroke) {
    tripTitle = 'Chiến Thần Rửa Bát Trả Nợ';
  } else if (extraShirtLayers >= 2) {
    tripTitle = 'Hành Lý Sống Mặc Chồng 5 Lớp Áo';
  } else if (homeBillsTriggered.length > 0) {
    tripTitle = 'Nhà Tài Trợ Vàng Cho Tập Đoàn Điện Nước';
  } else if (playerBruiseLevel + buddyBruiseLevel >= 2) {
    tripTitle = 'Tình Anh Em Chắc Có Bền Lâu?';
  }

  return {
    initialBudgetVnd: state.initialBudgetVnd,
    totalSpentAndFinedVnd,
    remainingBudgetVnd,
    isBroke,
    brokeConsequence,
    tripTitle,
    ledger: [...state.ledger],
    homeBillsTriggered,
    playerBruiseLevel,
    buddyBruiseLevel,
    extraShirtLayers,
  };
}
