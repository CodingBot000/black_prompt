import { hardwareByKey } from "../data/hardware";
import { modelById } from "../data/models";
import { regionById, regionIds } from "../data/regions";
import { BASE_UPKEEP_CREDITS, OVERCLOCK_VRAM_MULTIPLIER } from "./constants";
import type { GameState, HardwareKey, RegionId } from "./types";

export interface ModelModifierTotals {
  spreadMultiplier: number;
  traceMultiplier: number;
  heistMultiplier: number;
  heistTraceAdd: number;
  dumpLegitimacyMultiplier: number;
  dumpStabilityMultiplier: number;
  bubbleRateMultiplier: number;
  defenseBypass: number;
  allianceRateMultiplier: number;
  passiveCreditsMultiplier: number;
  traceDecayAdd: number;
  upkeepMultiplier: number;
  lockdownRiskAdd: number;
  driftRisk: number;
}

export interface HardwareModifierTotals {
  vramMaxGB: number;
  effectiveVramMaxGB: number;
  proxyTraceMultiplier: number;
  falseFlagBonus: number;
  bandwidthSpreadMultiplier: number;
  cooldownReduction: number;
  coolingUpkeepMultiplier: number;
  hardwareDiscount: number;
}

export function getVramUsed(game: GameState): number {
  return game.models.equippedModelIds.reduce((sum, id) => sum + (modelById[id]?.vramGB ?? 0), 0);
}

export function getHardwareModifiers(game: GameState): HardwareModifierTotals {
  const getLevel = (key: HardwareKey) => {
    const level = game.hardware[key];
    const spec = hardwareByKey[key].levels.find((l) => l.level === level) ?? hardwareByKey[key].levels[0];
    return spec;
  };

  const vramSpec = getLevel("vram");
  const proxySpec = getLevel("proxy");
  const coolSpec = getLevel("cooling");

  const vramMaxGB = vramSpec.value;
  const effectiveVramMaxGB = game.models.overclockActive
    ? Math.floor(vramMaxGB * OVERCLOCK_VRAM_MULTIPLIER)
    : vramMaxGB;

  const eaChip = game.regions.ea_chipbelt;
  const chipDiscount =
    eaChip && eaChip.infiltration >= 35 ? (regionById.ea_chipbelt.hardwareDiscount ?? 0) : 0;

  return {
    vramMaxGB,
    effectiveVramMaxGB,
    proxyTraceMultiplier: 1 - proxySpec.value / 100,
    falseFlagBonus: 1 + (game.hardware.proxy - 1) * 0.14,
    bandwidthSpreadMultiplier: 1 + (game.hardware.bandwidth - 1) * 0.22,
    cooldownReduction: (game.hardware.bandwidth - 1) * 0.1,
    coolingUpkeepMultiplier: 1 - coolSpec.value / 100,
    hardwareDiscount: chipDiscount,
  };
}

export function getModelModifiers(game: GameState): ModelModifierTotals {
  const totals: ModelModifierTotals = {
    spreadMultiplier: 1,
    traceMultiplier: 1,
    heistMultiplier: 1,
    heistTraceAdd: 0,
    dumpLegitimacyMultiplier: 1,
    dumpStabilityMultiplier: 1,
    bubbleRateMultiplier: 1,
    defenseBypass: 0,
    allianceRateMultiplier: 1,
    passiveCreditsMultiplier: 1,
    traceDecayAdd: 0,
    upkeepMultiplier: 1,
    lockdownRiskAdd: 0,
    driftRisk: 0,
  };

  for (const id of game.models.equippedModelIds) {
    const model = modelById[id];
    if (!model) continue;
    const e = model.effects;
    if (e.spreadBonus) totals.spreadMultiplier += e.spreadBonus;
    if (e.traceMultiplier) totals.traceMultiplier *= e.traceMultiplier;
    if (e.heistBonus) totals.heistMultiplier += e.heistBonus;
    if (e.heistTraceAdd) totals.heistTraceAdd += e.heistTraceAdd;
    if (e.dumpLegitimacyBonus) totals.dumpLegitimacyMultiplier += e.dumpLegitimacyBonus;
    if (e.dumpStabilityLossBonus) totals.dumpStabilityMultiplier += e.dumpStabilityLossBonus;
    if (e.bubbleRateBonus) totals.bubbleRateMultiplier += e.bubbleRateBonus;
    if (e.defenseBypass) totals.defenseBypass += e.defenseBypass;
    if (e.allianceRateMultiplier) totals.allianceRateMultiplier *= e.allianceRateMultiplier;
    if (e.passiveCreditsMultiplier) totals.passiveCreditsMultiplier *= e.passiveCreditsMultiplier;
    if (e.traceDecayAdd) totals.traceDecayAdd += e.traceDecayAdd;
    if (e.upkeepMultiplier) totals.upkeepMultiplier *= e.upkeepMultiplier;
    if (e.lockdownRiskAdd) totals.lockdownRiskAdd += e.lockdownRiskAdd;
    if (e.driftRisk) totals.driftRisk += e.driftRisk;
  }

  totals.spreadMultiplier = Math.max(0.5, totals.spreadMultiplier);
  totals.defenseBypass = Math.min(0.75, totals.defenseBypass);
  return totals;
}

export function getEffectiveUpkeep(game: GameState): number {
  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);

  const hwUpkeep = (["vram", "proxy", "bandwidth", "cooling"] as HardwareKey[]).reduce((sum, key) => {
    const spec = hardwareByKey[key].levels.find((l) => l.level === game.hardware[key]);
    return sum + (spec?.upkeepAdd ?? 0);
  }, 0);

  const infiltratedCount = regionIds.filter((id) => game.regions[id].infiltration >= 15).length;
  const overclockAdd = game.models.overclockActive ? 16 : 0;
  const raw = (BASE_UPKEEP_CREDITS + hwUpkeep + infiltratedCount * 4 + overclockAdd) * mm.upkeepMultiplier;
  return Math.max(12, Math.round(raw * hw.coolingUpkeepMultiplier));
}

export function getHardwareCost(game: GameState, key: HardwareKey): { credits: number; zeroDay: number } | null {
  const nextLevel = game.hardware[key] + 1;
  const spec = hardwareByKey[key].levels.find((l) => l.level === nextLevel);
  if (!spec) return null;
  const hw = getHardwareModifiers(game);
  const discount = 1 - hw.hardwareDiscount;
  return {
    credits: Math.round(spec.costCredits * discount),
    zeroDay: spec.costZeroDay,
  };
}

export function getModelCost(game: GameState, modelId: string): { credits: number; zeroDay: number } | null {
  const model = modelById[modelId];
  if (!model) return null;
  const shadowDiscount = game.regions.eurasia_shadow.infiltration >= 35 ? 0.88 : 1;
  const eventDiscount = game.global.blackMarketDiscountDays > 0 ? 0.8 : 1;
  const totalMult = shadowDiscount * eventDiscount;
  return {
    credits: Math.round(model.costCredits * totalMult),
    zeroDay: model.costZeroDay,
  };
}

export function canReachRegion(game: GameState, targetId: RegionId): boolean {
  if (game.regions[targetId].infiltration >= 3) return true;
  return regionIds.some((sourceId) => {
    if (game.regions[sourceId].infiltration < 12) return false;
    return regionById[sourceId].routes.some((r) => r.to === targetId);
  });
}

export function getInfiltratedRegions(game: GameState, threshold = 10): RegionId[] {
  return regionIds.filter((id) => game.regions[id].infiltration >= threshold);
}

export function countRegionsWhere(
  game: GameState,
  predicate: (region: GameState["regions"][RegionId], id: RegionId) => boolean,
): number {
  return regionIds.filter((id) => predicate(game.regions[id], id)).length;
}
