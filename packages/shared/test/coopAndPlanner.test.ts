import { describe, expect, it } from 'vitest';
import {
  OVERWEIGHT_FINE_VND,
  applyRoomAction,
  buildFinalSettlement,
  commitAirportResolution,
  createInitialRoomSnapshot,
  createInitialTripState,
  ensureCharacterSlot,
  evaluateAirportInspection,
  pinItineraryStop,
  selectFlightTier,
  selectHotelTier,
  toggleHomeDevice,
  togglePackItem,
} from '../src/index';

describe('Đi Chữa Lành Phase 1 — Trip Planner & 1-4P Co-op Protocol', () => {
  it('1. Budget 2am flight silently drops carry-on limit to 5.0kg and adds red-eye fatigue', () => {
    const state = createInitialTripState();
    selectFlightTier(state, 'budget_2am', 'buddy');
    togglePackItem(state, 'cccd', 'player'); // 0.05
    togglePackItem(state, 'quan_bo_thung', 'player'); // 1.5
    togglePackItem(state, 'ao_khoac_gio', 'player'); // 1.2
    togglePackItem(state, 'cuc_da_3kg', 'buddy'); // 3.0 -> 5.75kg (under 7kg, over 5kg!)

    const report = evaluateAirportInspection(state);
    expect(report.carryOnLimitKg).toBe(5.0);
    expect(report.overweightKg).toBeCloseTo(0.75, 2);
    expect(report.overweightFineVnd).toBe(OVERWEIGHT_FINE_VND);

    commitAirportResolution(state);
    expect(state.characters.player.physiology.stamina).toBeLessThan(95);
  });

  it('2. Fake Sea View hotel, My Khe noon without sunscreen, Hai Van dead-zone, and VIP Massage culprit attribution', () => {
    const state = createInitialTripState();
    ensureCharacterSlot(state, 'p3', 'Minh Khôi');
    selectHotelTier(state, 'fake_sea_view', 'buddy');
    pinItineraryStop(state, 'morning', 'my_khe_noon', 'player');
    pinItineraryStop(state, 'afternoon', 'deo_hai_van', 'p3');
    pinItineraryStop(state, 'evening', 'spa_massage_vip', 'buddy');

    togglePackItem(state, 'cccd', 'player');
    toggleHomeDevice(state, 'waterHeater');
    toggleHomeDevice(state, 'faucet');

    commitAirportResolution(state);

    expect(state.characters.player.physiology.sunburnLevel).toBe(2);
    expect(state.signalStrength).toBe('NO_SERVICE');

    const settlement = buildFinalSettlement(state);
    const massageEntry = settlement.ledger.find((e) => e.title.includes('Massage Đá Nóng VIP'));
    expect(massageEntry?.culpritId).toBe('buddy');
    expect(massageEntry?.amountVnd).toBe(-1_200_000);
  });

  it('3. Multi-player room reducer applies actions across 4 slots consistently', () => {
    const snap = createInitialRoomSnapshot('TEST99');
    ensureCharacterSlot(snap.trip, 'p3', 'Khách 3');
    ensureCharacterSlot(snap.trip, 'p4', 'Khách 4');

    expect(snap.trip.connectedSlots).toEqual(['player', 'p3', 'p4']);

    applyRoomAction(snap, 'p3', { type: 'action_plan_flight', tier: 'budget_2am' });
    applyRoomAction(snap, 'p4', { type: 'action_pack_item', itemId: 'sau_rieng_ri6' });
    applyRoomAction(snap, 'p3', { type: 'action_friendly_fire', targetId: 'p4', action: 'sandal_throw' });

    expect(snap.trip.plan.flightTier).toBe('budget_2am');
    expect(snap.trip.suitcase.some((i) => i.id === 'sau_rieng_ri6' && i.packedByPlayerId === 'p4')).toBe(true);
    expect(snap.trip.characters.p4?.physiology.bruiseLevel).toBe(1);
  });

  it('4. Character appearance customization updates hair, expression, shirtColor, accessory, and customName', () => {
    const snap = createInitialRoomSnapshot('STYLE1');
    ensureCharacterSlot(snap.trip, 'buddy', 'Tí Đô');

    applyRoomAction(snap, 'buddy', {
      type: 'action_update_appearance',
      customName: 'Tí Nón Lá',
      patch: {
        hairStyle: 'bun_top',
        hairColor: '#6e2c1b',
        skinTone: '#ecc19c',
        shirtColor: 0xe05a47,
        expression: 'laugh',
        accessory: 'non_la',
      },
    });

    const buddy = snap.trip.characters.buddy;
    expect(buddy.name).toBe('Tí Nón Lá');
    expect(buddy.shirtColor).toBe(0xe05a47);
    expect(buddy.fallbackFace).toBe('laugh');
    expect(buddy.appearance.hairStyle).toBe('bun_top');
    expect(buddy.appearance.accessory).toBe('non_la');
  });

  it('5. action_clear_suitcase empties all packed items cleanly back to room', () => {
    const snap = createInitialRoomSnapshot('CLR01');
    applyRoomAction(snap, 'player', { type: 'action_pack_item', itemId: 'cccd' });
    applyRoomAction(snap, 'player', { type: 'action_pack_item', itemId: 'sau_rieng_ri6' });
    expect(snap.trip.suitcase).toHaveLength(2);

    applyRoomAction(snap, 'player', { type: 'action_clear_suitcase' });
    expect(snap.trip.suitcase).toHaveLength(0);
    expect(snap.trip.lastEventMessage).toContain('dọn sạch');
  });
});
