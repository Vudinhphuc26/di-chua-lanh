---
name: dichualanh-consequence-author
description: >-
  Use when adding or modifying items, silent traps, physiology rules, crowd conflicts,
  or delayed consequences in packages/shared for Đi Chữa Lành. Enforces No Hand-Holding,
  deterministic shared logic, ledger culprit attribution, and Vitest coverage.
---

# Authoring Delayed Consequences & Hidden Rules in "Đi Chữa Lành"

## Core Design Invariants
1. **Zero Hand-Holding Rule:** Never show red warning badges, carry-on weight limits, or contraband notices during the origin action scene (e.g., `HomePackingScene`, hotel booking, street-food ordering, motorbike departure).
2. **Silent Fact Recording:** Store player choices and item properties silently via `HiddenItemTag` or flags in `TripState` (`packages/shared/src/types.ts`). Only surface the explosion at the downstream checkpoint (`AirportTransitScene`, `GoldenBridgeCheckinScene`, `buildFinalSettlement`).
3. **100% Deterministic Shared Core:** Keep all logic inside `packages/shared/src/` free of `window`, `document`, DOM APIs, or `Phaser` imports so the browser client and Phase 1 Cloudflare/PartyKit server execute identical rules.
4. **Ledger Culprit Attribution:** Every financial penalty or refund must record a `LedgerEntry` with `culpritId: CharacterId | 'group'` so the final settlement receipt calls out who cost the group money.

## Procedure
1. Add or update types in `packages/shared/src/types.ts` and item definitions in `packages/shared/src/itemsCatalog.ts`.
2. Implement the silent state mutator and downstream evaluator in `packages/shared/src/consequenceEngine.ts` or `packages/shared/src/crowdConflict.ts`.
3. Add deterministic unit tests in `packages/shared/test/` covering both the trap-triggered path and the avoided path.
4. Verify with:
   ```bash
   npm run typecheck && npm run test
   ```
