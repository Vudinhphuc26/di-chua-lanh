import { describe, expect, it } from 'vitest';
import {
  CARRY_ON_LIMIT_KG,
  FAUCET_FLOOD_FINE_VND,
  MISSING_ID_FINE_VND,
  ODOROUS_BANNED_FINE_VND,
  OVERWEIGHT_FINE_VND,
  SECURITY_FINE_VND,
  SHARP_WEAPON_FINE_VND,
  WATER_HEATER_EVN_FINE_VND,
  applyFriendlyFire,
  attemptLineCut,
  buildFinalSettlement,
  callAirportOrParkSecurity,
  commitAirportResolution,
  createInitialConflictState,
  createInitialTripState,
  evaluateAirportInspection,
  getSuitcaseWeightKg,
  sneakPrankRock,
  submitQuickChatLine,
  toggleHomeDevice,
  togglePackItem,
  wearShirtFromSuitcase,
} from '../src/index';

describe('Đi Chữa Lành — Consequence Engine & Crowd Conflict', () => {
  it('1. Silent packing allows overweight without warnings and detects overweight at airport', () => {
    const state = createInitialTripState();
    togglePackItem(state, 'cccd');
    togglePackItem(state, 'ao_hoa_chuoi'); // 0.6
    togglePackItem(state, 'ao_khoac_gio'); // 1.2
    togglePackItem(state, 'quan_bo_thung'); // 1.5
    togglePackItem(state, 'ao_len_cuu'); // 1.1
    sneakPrankRock(state); // 3.0 -> total 7.45kg > 7.0kg

    const weight = getSuitcaseWeightKg(state.suitcase);
    expect(weight).toBeGreaterThan(CARRY_ON_LIMIT_KG);

    const report = evaluateAirportInspection(state);
    expect(report.overweightKg).toBeCloseTo(weight - CARRY_ON_LIMIT_KG, 2);
    expect(report.overweightFineVnd).toBe(OVERWEIGHT_FINE_VND);
    expect(report.xrayFindings.some((f) => f.isPrank && f.itemId === 'cuc_da_3kg')).toBe(true);
  });

  it('2. Wearing shirt layers at airport reduces suitcase weight and raises bodyTempC', () => {
    const state = createInitialTripState();
    togglePackItem(state, 'cccd');
    togglePackItem(state, 'ao_hoa_chuoi'); // 0.6
    togglePackItem(state, 'ao_khoac_gio'); // 1.2
    togglePackItem(state, 'quan_bo_thung'); // 1.5
    togglePackItem(state, 'ao_len_cuu'); // 1.1
    togglePackItem(state, 'cuc_da_3kg'); // 3.0 -> 7.45kg

    const beforeTemp = state.characters.player.physiology.bodyTempC;
    const res = wearShirtFromSuitcase(state, 'player'); // removes first wearable_layer (0.6kg)

    expect(res.wornItemName).toBe('Áo sơ mi hoa chuối');
    expect(res.layers).toBe(1);
    expect(res.newWeightKg).toBeLessThan(CARRY_ON_LIMIT_KG);
    expect(state.characters.player.physiology.bodyTempC).toBeCloseTo(beforeTemp + 0.4, 1);
  });

  it('3. Airport X-ray detects sharp_weapon, liquid_over_100ml, and odorous_banned with exact fines', () => {
    const state = createInitialTripState();
    togglePackItem(state, 'cccd');
    togglePackItem(state, 'keo_cat_ga');
    togglePackItem(state, 'nuoc_mam_500ml');
    togglePackItem(state, 'sau_rieng_ri6');

    const report = evaluateAirportInspection(state);
    expect(report.xrayFindings).toHaveLength(3);
    expect(report.totalFineVnd).toBe(SHARP_WEAPON_FINE_VND + ODOROUS_BANNED_FINE_VND);

    commitAirportResolution(state);
    expect(state.suitcase).toHaveLength(1); // Only CCCD remains
    expect(state.suitcase[0].id).toBe('cccd');
    expect(state.signalStrength).toBe('E');
  });

  it('4. Missing CCCD triggers emergency verification fine', () => {
    const state = createInitialTripState();
    togglePackItem(state, 'ao_hoa_chuoi');

    const report = evaluateAirportInspection(state);
    expect(report.hasEssentialId).toBe(false);
    expect(report.missingIdFineVnd).toBe(MISSING_ID_FINE_VND);
  });

  it('5. Leaving waterHeaterOn and faucetRunning explodes on final settlement and triggers broke dishwashing', () => {
    const state = createInitialTripState();
    // Leave both default traps ON! Pack banned items to drain budget into negative.
    togglePackItem(state, 'keo_cat_ga');
    togglePackItem(state, 'sau_rieng_ri6');
    togglePackItem(state, 'cuc_da_3kg');
    togglePackItem(state, 'nuoc_mam_500ml');
    commitAirportResolution(state);

    const settlement = buildFinalSettlement(state);
    expect(settlement.homeBillsTriggered).toHaveLength(2);
    expect(
      settlement.ledger.some((e) => e.amountVnd === -WATER_HEATER_EVN_FINE_VND),
    ).toBe(true);
    expect(
      settlement.ledger.some((e) => e.amountVnd === -FAUCET_FLOOD_FINE_VND),
    ).toBe(true);
    expect(settlement.isBroke).toBe(true);
    expect(settlement.brokeConsequence).toContain('rửa bát');
  });

  it('6. Turning OFF waterHeater and faucet in Scene 1 avoids home bills completely', () => {
    const state = createInitialTripState();
    togglePackItem(state, 'cccd');
    togglePackItem(state, 'ao_hoa_chuoi');
    toggleHomeDevice(state, 'waterHeater');
    toggleHomeDevice(state, 'faucet');
    commitAirportResolution(state);

    const settlement = buildFinalSettlement(state);
    expect(settlement.homeBillsTriggered).toHaveLength(0);
    expect(settlement.isBroke).toBe(false);
    expect(settlement.remainingBudgetVnd).toBe(5_000_000 - 1_800_000);
  });

  it('7. Crowd line-cutting deterministic rolls: 30% cut_success vs 70% quick_chat_battle', () => {
    const stateA = createInitialTripState();
    const successConflict = attemptLineCut(stateA, 0.25);
    expect(successConflict.phase).toBe('cut_success');

    const stateB = createInitialTripState();
    const battleConflict = attemptLineCut(stateB, 0.45);
    expect(battleConflict.phase).toBe('quick_chat_battle');

    const calmed = submitQuickChatLine(stateB, battleConflict, 'sweet_flight');
    expect(calmed.phase).toBe('talked_out');
  });

  it('8. Trash-talk triggers brawl with bruiseLevel increase & Security fines line-cutting initiator', () => {
    const state = createInitialTripState();
    const conflict = attemptLineCut(state, 0.8);
    const brawl = submitQuickChatLine(state, conflict, 'trash_first');

    expect(brawl.phase).toBe('brawl');
    expect(state.characters.player.physiology.bruiseLevel).toBe(1);

    const secResult = callAirportOrParkSecurity(state, brawl);
    expect(secResult.phase).toBe('security_resolved');
    expect(secResult.fineAppliedVnd).toBe(SECURITY_FINE_VND);
    expect(state.budgetVnd).toBe(5_000_000 - SECURITY_FINE_VND);
  });

  it('9. Friendly fire caps bruiseLevel at 3 and preserves damage on state', () => {
    const state = createInitialTripState();
    applyFriendlyFire(state, 'buddy', 'sandal_throw');
    applyFriendlyFire(state, 'buddy', 'bonk');
    applyFriendlyFire(state, 'buddy', 'shove');
    applyFriendlyFire(state, 'buddy', 'bonk');

    expect(state.characters.buddy.physiology.bruiseLevel).toBe(3);
  });

  it('10. Initial conflict helper starts idle', () => {
    expect(createInitialConflictState().phase).toBe('idle');
  });
});
