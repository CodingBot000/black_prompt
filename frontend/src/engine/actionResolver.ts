import { operationById } from "../data/operations";
import { regionById } from "../data/regions";
import { clamp } from "./clamp";
import { appendLog } from "./log";
import { canReachRegion, getHardwareModifiers, getModelModifiers } from "./selectors";
import { cloneGameState } from "./validation";
import type { GameState, HeistTier, RegionId, ResolverResult } from "./types";

export function getScaledCooldown(game: GameState, baseDays: number): number {
  const hw = getHardwareModifiers(game);
  return Math.max(2, Math.round(baseDays * (1 - hw.cooldownReduction)));
}

export function estimateHeist(game: GameState, regionId: RegionId, tier: HeistTier): { credits: number; traceAdd: number; localTraceAdd: number } {
  const def = regionById[regionId];
  const st = game.regions[regionId];
  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);

  const tierMult = tier === "safe" ? 0.65 : tier === "bold" ? 1.25 : 2.15;
  const baseTrace = tier === "safe" ? 2.5 : tier === "bold" ? 7.5 : 14.5;
  const infScale = 0.55 + (st.infiltration / 100) * 0.85;

  const credits = Math.round(48 * def.heistYield * tierMult * infScale * mm.heistMultiplier);
  const traceAdd = Number(
    ((baseTrace + mm.heistTraceAdd * (tier === "safe" ? 0.35 : 0.8)) * hw.proxyTraceMultiplier * mm.traceMultiplier).toFixed(1),
  );
  const localTraceAdd = Math.round(traceAdd * 1.9);

  return { credits, traceAdd, localTraceAdd };
}

export function executeBreach(game: GameState, regionId: RegionId): ResolverResult {
  const op = operationById.breach;
  const st = game.regions[regionId];
  const def = regionById[regionId];
  if (st.breachCooldownDays > 0) {
    return { state: game, success: false, reasonKey: "err.cooldown", sound: "error" };
  }
  if (!canReachRegion(game, regionId)) {
    return { state: game, success: false, reasonKey: "err.unreachable", sound: "error" };
  }
  if (game.credits < op.costCredits || game.zeroDay < op.costZeroDay) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = cloneGameState(game);
  const mm = getModelModifiers(next);
  const hw = getHardwareModifiers(next);

  next.credits -= op.costCredits;
  next.zeroDay -= op.costZeroDay;
  const region = next.regions[regionId];
  const gain = Math.round(clamp(16 + (100 - region.defense * (1 - mm.defenseBypass)) * 0.16, 10, 28));
  region.infiltration = clamp(region.infiltration + gain, 0, 100);
  region.breached = true;
  region.localTrace = clamp(region.localTrace + Math.round(6 * hw.proxyTraceMultiplier * mm.traceMultiplier), 0, 100);
  region.breachCooldownDays = getScaledCooldown(next, op.cooldownDays);

  if (region.lockdown && region.infiltration >= 45) {
    region.lockdown = false;
  }

  next = appendLog(next, "log.op.breach.title", "log.op.breach.body", "info", {
    regionName: def.nameKey,
    gain,
  });

  return {
    state: next,
    success: true,
    sound: "tick",
    toast: { text: `침투 +${gain}%`, tone: "info" },
  };
}

export function executeHeist(
  game: GameState,
  regionId: RegionId,
  tier: HeistTier,
  creditsMult = 1,
  traceMult = 1,
): ResolverResult {
  const op = operationById.heist;
  const st = game.regions[regionId];
  const def = regionById[regionId];

  if (st.infiltration < 12) {
    return { state: game, success: false, reasonKey: "err.needInfiltration", sound: "error" };
  }
  if (st.heistCooldownDays > 0) {
    return { state: game, success: false, reasonKey: "err.cooldown", sound: "error" };
  }

  const est = estimateHeist(game, regionId, tier);
  const actualCredits = Math.round(est.credits * creditsMult);
  const actualTrace = Number((est.traceAdd * traceMult).toFixed(1));
  const actualLocalTrace = Math.round(actualTrace * 1.9);

  let next = cloneGameState(game);
  const region = next.regions[regionId];
  next.credits += actualCredits;
  next.global.trace = clamp(next.global.trace + actualTrace, 0, 100);
  next.global.powerStability = clamp(
    next.global.powerStability - (tier === "vault" ? 4.5 : tier === "bold" ? 2 : 0.6),
    0,
    100,
  );
  if (tier === "vault") {
    next.global.legitimacy = clamp(next.global.legitimacy - 2.5, 0, 100);
  }
  next.global.totalHeists += 1;

  region.localTrace = clamp(region.localTrace + actualLocalTrace, 0, 100);
  region.heistCooldownDays = getScaledCooldown(next, op.cooldownDays + (tier === "vault" ? 3 : 0));

  next = appendLog(next, "log.op.heist.title", "log.op.heist.body", tier === "vault" ? "warning" : "success", {
    regionName: def.nameKey,
    credits: actualCredits,
    trace: actualTrace,
  });

  return {
    state: next,
    success: true,
    sound: "heist",
    toast: { text: `탈취 +₵${actualCredits} / 추적 +${actualTrace}%`, tone: tier === "vault" ? "warning" : "success" },
  };
}

export function executeFalseFlag(game: GameState, regionId: RegionId): ResolverResult {
  const op = operationById.false_flag;
  const def = regionById[regionId];
  if (game.global.falseFlagCooldownDays > 0) {
    return { state: game, success: false, reasonKey: "err.cooldown", sound: "error" };
  }
  if (game.credits < op.costCredits || game.zeroDay < op.costZeroDay) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = cloneGameState(game);
  const hw = getHardwareModifiers(next);
  const shadowBonus = regionId === "eurasia_shadow" ? 1.35 : 1;

  next.credits -= op.costCredits;
  next.zeroDay -= op.costZeroDay;
  const reduction = Number((10 * hw.falseFlagBonus * shadowBonus).toFixed(1));
  next.global.trace = clamp(next.global.trace - reduction, 0, 100);
  next.regions[regionId].localTrace = clamp(next.regions[regionId].localTrace - 18 * shadowBonus, 0, 100);
  next.global.totalFalseFlags += 1;
  next.global.falseFlagCooldownDays = getScaledCooldown(next, op.cooldownDays);

  next = appendLog(next, "log.op.false_flag.title", "log.op.false_flag.body", "info", {
    regionName: def.nameKey,
    amount: reduction,
  });

  return {
    state: next,
    success: true,
    sound: "tick",
    toast: { text: `추적 위장 -${reduction}%`, tone: "success" },
  };
}

export function executeDump(game: GameState, regionId: RegionId): ResolverResult {
  const op = operationById.dump;
  const st = game.regions[regionId];
  const def = regionById[regionId];
  if (st.infiltration < 15) {
    return { state: game, success: false, reasonKey: "err.needInfiltration", sound: "error" };
  }
  if (st.dumpCooldownDays > 0) {
    return { state: game, success: false, reasonKey: "err.cooldown", sound: "error" };
  }
  if (game.credits < op.costCredits) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = cloneGameState(game);
  const mm = getModelModifiers(next);
  next.credits -= op.costCredits;

  const legGain = Number((8.5 * def.dumpBonus * mm.dumpLegitimacyMultiplier).toFixed(1));
  const stabLoss = Number((6.2 * def.dumpBonus * mm.dumpStabilityMultiplier).toFixed(1));
  const defDrop = Math.round(10 * def.dumpBonus);

  next.global.legitimacy = clamp(next.global.legitimacy + legGain, 0, 100);
  next.global.powerStability = clamp(next.global.powerStability - stabLoss, 0, 100);
  next.global.trace = clamp(next.global.trace + 3.8 * mm.traceMultiplier, 0, 100);
  next.global.totalDumps += 1;

  const region = next.regions[regionId];
  region.defense = clamp(region.defense - defDrop, 8, 100);
  region.exposureToPublic = clamp(region.exposureToPublic + 24, 0, 100);
  region.dumpCooldownDays = getScaledCooldown(next, op.cooldownDays);

  next = appendLog(next, "log.op.dump.title", "log.op.dump.body", "success", {
    regionName: def.nameKey,
    legitimacy: legGain,
    stability: stabLoss,
  });

  return {
    state: next,
    success: true,
    sound: "pop",
    toast: { text: `폭로! 지지 +${legGain}% / 체제 -${stabLoss}%`, tone: "info" },
  };
}
