import { addLedgerEntry, formatVnd } from './consequenceEngine';
import type {
  CharacterId,
  DestinationStopId,
  FlightTier,
  HotelTier,
  ItinerarySlot,
  TripPlanState,
  TripState,
} from './types';

export interface FlightOptionMeta {
  id: FlightTier;
  title: string;
  priceVnd: number;
  marketingBlurb: string;
}

export interface HotelOptionMeta {
  id: HotelTier;
  title: string;
  priceVnd: number;
  marketingBlurb: string;
}

export interface DestinationStopMeta {
  id: DestinationStopId;
  title: string;
  icon: string;
  marketingBlurb: string;
}

export const FLIGHT_OPTIONS: FlightOptionMeta[] = [
  {
    id: 'standard_morning',
    title: 'Chuyến Sáng Phổ Thông (08:30)',
    priceVnd: 1_800_000,
    marketingBlurb: 'Giờ đẹp thảnh thơi, kèm hành lý xách tay tiêu chuẩn.',
  },
  {
    id: 'budget_2am',
    title: 'Vé Siêu Rẻ 2h Sáng (Deal Sốc!)',
    priceVnd: 800_000,
    marketingBlurb: 'Tiết kiệm hẳn 1 triệu đồng cho cả nhóm ăn hải sản!',
  },
];

export const HOTEL_OPTIONS: HotelOptionMeta[] = [
  {
    id: 'cozy_homestay',
    title: 'Homestay Gần Biển Mỹ Khê',
    priceVnd: 950_000,
    marketingBlurb: 'Sạch sẽ, đánh giá 4.9★, cô chủ tặng nước mát.',
  },
  {
    id: 'fake_sea_view',
    title: 'Khách Sạn "View Biển" Giá Hời',
    priceVnd: 250_000,
    marketingBlurb: 'Quảng cáo ghi "Mở cửa là thấy đại dương xanh ngát"!',
  },
];

export const DANANG_STOPS_CATALOG: DestinationStopMeta[] = [
  {
    id: 'my_khe_noon',
    title: 'Tắm Biển Mỹ Khê (12h Trưa)',
    icon: '🏖️',
    marketingBlurb: 'Nắng vàng rực rỡ, bãi cát vắng tha hồ chụp ảnh.',
  },
  {
    id: 'hai_san_via_he',
    title: 'Buffet Hải Sản Vỉa Hè + Trà Sữa Đá',
    icon: '🦀',
    marketingBlurb: 'Ăn thả ga tôm hùm ớt xiêm xanh cực đã.',
  },
  {
    id: 'cau_vang_bana',
    title: 'Check-in Cầu Vàng Bà Nà Hills',
    icon: '🌉',
    marketingBlurb: 'Điểm sống ảo huyền thoại không thể bỏ lỡ.',
  },
  {
    id: 'deo_hai_van',
    title: 'Phượt Xe Máy Đèo Hải Vân',
    icon: '🛵',
    marketingBlurb: 'Tự thuê xe số leo đèo ngắm vịnh Lăng Cô siêu chill.',
  },
  {
    id: 'cho_dem_son_tra',
    title: 'Lượn Chợ Đêm Sơn Trà',
    icon: '🏮',
    marketingBlurb: 'Thiên đường xiên bẩn, quà lưu niệm và mặc cả.',
  },
  {
    id: 'spa_massage_vip',
    title: 'Massage Đá Nóng VIP Thư Giãn',
    icon: '💆',
    marketingBlurb: 'Trải nghiệm chữa lành đẳng cấp thương gia.',
  },
];

export function createDefaultTripPlan(): TripPlanState {
  return {
    flightTier: 'standard_morning',
    flightBookedBy: 'player',
    hotelTier: 'cozy_homestay',
    hotelBookedBy: 'player',
    itinerary: {
      morning: 'cau_vang_bana',
      afternoon: 'my_khe_noon',
      evening: 'cho_dem_son_tra',
    },
    itineraryPinnedBy: {
      morning: 'player',
      afternoon: 'player',
      evening: 'player',
    },
  };
}

export function getEffectiveCarryOnLimitKg(state: TripState): number {
  return state.plan.flightTier === 'budget_2am' ? 5.0 : 7.0;
}

export function selectFlightTier(
  state: TripState,
  tier: FlightTier,
  actorId: CharacterId = 'player',
): void {
  state.plan.flightTier = tier;
  state.plan.flightBookedBy = actorId;
  state.planModified = true;
  const actorName = state.characters[actorId]?.name ?? actorId;
  const meta = FLIGHT_OPTIONS.find((f) => f.id === tier);
  state.lastEventMessage = `${actorName} vừa chốt vé máy bay: ${meta?.title ?? tier}.`;
}

export function selectHotelTier(
  state: TripState,
  tier: HotelTier,
  actorId: CharacterId = 'player',
): void {
  state.plan.hotelTier = tier;
  state.plan.hotelBookedBy = actorId;
  state.planModified = true;
  const actorName = state.characters[actorId]?.name ?? actorId;
  const meta = HOTEL_OPTIONS.find((h) => h.id === tier);
  state.lastEventMessage = `${actorName} vừa đặt phòng: ${meta?.title ?? tier}.`;
}

export function pinItineraryStop(
  state: TripState,
  slot: ItinerarySlot,
  stopId: DestinationStopId,
  actorId: CharacterId = 'player',
): void {
  state.plan.itinerary[slot] = stopId;
  state.plan.itineraryPinnedBy[slot] = actorId;
  state.planModified = true;
  const actorName = state.characters[actorId]?.name ?? actorId;
  const stop = DANANG_STOPS_CATALOG.find((s) => s.id === stopId);
  const slotLabel = slot === 'morning' ? 'Sáng' : slot === 'afternoon' ? 'Chiều' : 'Tối';
  state.lastEventMessage = `${actorName} vừa ghim lịch ${slotLabel}: ${stop?.icon ?? ''} ${stop?.title ?? stopId}.`;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Kích hoạt toàn bộ hệ quả ngầm từ Bảng Lên Plan Chung khi cả nhóm đáp xuống Đà Nẵng.
 */
export function applyDestinationPlanConsequences(state: TripState): string[] {
  const notes: string[] = [];
  const activeChars = Object.values(state.characters);

  // 1. Hệ quả Khách sạn
  if (state.plan.hotelTier === 'fake_sea_view') {
    addLedgerEntry(
      state,
      'Khách sạn "View Biển": Mở rèm thấy tấm poster vẽ biển dán tường nhà đối diện!',
      -250_000,
      state.plan.hotelBookedBy,
      'golden_bridge',
    );
    for (const ch of activeChars) {
      ch.physiology.stress = clamp(ch.physiology.stress + 20, 0, 100);
      ch.physiology.chill = clamp(ch.physiology.chill - 15, 0, 100);
    }
    notes.push('Khách sạn giá hời lừa đảo View Biển dán tường!');
  } else {
    addLedgerEntry(
      state,
      'Homestay Gần Biển Mỹ Khê (Nhận phòng êm ái)',
      -950_000,
      state.plan.hotelBookedBy,
      'golden_bridge',
    );
    for (const ch of activeChars) {
      ch.physiology.chill = clamp(ch.physiology.chill + 18, 0, 100);
    }
  }

  // 2. Hệ quả Lịch trình Sáng - Chiều - Tối (loại trùng lặp nếu ghim giống nhau)
  const visitedStops = new Map<DestinationStopId, CharacterId>();
  for (const slot of ['morning', 'afternoon', 'evening'] as ItinerarySlot[]) {
    const stopId = state.plan.itinerary[slot];
    if (!visitedStops.has(stopId)) {
      visitedStops.set(stopId, state.plan.itineraryPinnedBy[slot]);
    }
  }

  const hasSunscreen = state.suitcase.some((item) => item.tags.includes('sun_protection'));

  for (const [stopId, pinnedBy] of visitedStops.entries()) {
    if (stopId === 'my_khe_noon') {
      if (!hasSunscreen) {
        for (const ch of activeChars) {
          ch.physiology.sunburnLevel = 2;
          ch.physiology.bodyTempC = Math.min(40.2, Math.round((ch.physiology.bodyTempC + 1.6) * 10) / 10);
          ch.physiology.stamina = clamp(ch.physiology.stamina - 15, 0, 100);
        }
        addLedgerEntry(
          state,
          'Đi biển Mỹ Khê 12h trưa quên kem chống nắng -> Đỏ như tôm luộc, mua nước nha đam cấp cứu',
          -150_000,
          pinnedBy,
          'golden_bridge',
        );
        notes.push('Cháy nắng đỏ như tôm luộc tại Mỹ Khê!');
      } else {
        for (const ch of activeChars) {
          ch.physiology.chill = clamp(ch.physiology.chill + 12, 0, 100);
        }
      }
    } else if (stopId === 'hai_san_via_he') {
      addLedgerEntry(
        state,
        'Buffet Hải Sản Vỉa Hè + Trà đá (2h sau đau bụng giữa Cầu Vàng)',
        -600_000,
        pinnedBy,
        'golden_bridge',
      );
      for (const ch of activeChars) {
        ch.physiology.bladderUrgency = clamp(ch.physiology.bladderUrgency + 75, 0, 100);
        ch.physiology.stress = clamp(ch.physiology.stress + 15, 0, 100);
      }
      notes.push('Đau bụng quặn thắt vì ăn hải sản kèm nước đá!');
    } else if (stopId === 'deo_hai_van') {
      addLedgerEntry(
        state,
        'Thuê xe máy leo Đèo Hải Vân (Rà phanh cháy bố thắng + Mất sóng)',
        -300_000,
        pinnedBy,
        'golden_bridge',
      );
      state.signalStrength = 'NO_SERVICE';
      for (const ch of activeChars) {
        ch.physiology.stress = clamp(ch.physiology.stress + 18, 0, 100);
      }
      notes.push('Đèo Hải Vân mất sạch sóng điện thoại (NO SERVICE)!');
    } else if (stopId === 'cho_dem_son_tra') {
      addLedgerEntry(
        state,
        'Chợ Đêm Sơn Trà: Mặc cả 10% bị chủ sạp đốt vía & đền đồ rơi vỡ',
        -400_000,
        pinnedBy,
        'golden_bridge',
      );
      notes.push('Bị tiểu thương Chợ Đêm đốt vía rượt chạy!');
    } else if (stopId === 'spa_massage_vip') {
      const culpritName = state.characters[pinnedBy]?.name ?? pinnedBy;
      addLedgerEntry(
        state,
        `${culpritName} tự ý rút quỹ chung đi Massage Đá Nóng VIP!`,
        -1_200_000,
        pinnedBy,
        'golden_bridge',
      );
      notes.push(`Phát hiện ${culpritName} đốt ${formatVnd(1_200_000)} tiền quỹ vào Massage VIP!`);
    }
  }

  return notes;
}
