import { regionById, regionIds } from "../data/regions";
import { clamp } from "./clamp";
import { DAY_SCALE } from "./constants";
import { getHardwareModifiers, getModelModifiers } from "./selectors";
import type { GameState, RegionDefinition, RegionRoute, RegionRuntimeState } from "./types";

export function calcInternalSpread(
  def: RegionDefinition,
  state: RegionRuntimeState,
  game: GameState,
): number {
  if (state.infiltration <= 0.1) return 0;
  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);
  const effectiveDefense = state.defense * (1 - mm.defenseBypass);
  const defenseFactor = clamp(1 - effectiveDefense / 118, 0.22, 1);
  const lockdownFactor = state.lockdown ? 0.35 : 1;
  const gain =
    1.9 *
    def.openness *
    defenseFactor *
    lockdownFactor *
    hw.bandwidthSpreadMultiplier *
    mm.spreadMultiplier *
    (1 - state.infiltration / 100) *
    DAY_SCALE;
  return clamp(gain, 0, 2.2);
}

export function calcRouteSpread(
  sourceDef: RegionDefinition,
  targetDef: RegionDefinition,
  route: RegionRoute,
  game: GameState,
): number {
  const sourceState = game.regions[sourceDef.id];
  const targetState = game.regions[targetDef.id];
  if (sourceState.infiltration < 14) return 0;
  if (sourceState.lockdown || targetState.lockdown) return 0;

  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);
  const effectiveDefense = targetState.defense * (1 - mm.defenseBypass);
  const defenseFactor = clamp(1 - effectiveDefense / 120, 0.18, 1);
  const gain =
    (sourceState.infiltration / 100) *
    route.weight *
    sourceDef.openness *
    targetDef.openness *
    defenseFactor *
    hw.bandwidthSpreadMultiplier *
    mm.spreadMultiplier *
    2.4 *
    DAY_SCALE;

  if (targetState.infiltration === 0 && gain > 0.18) return Math.max(gain, 0.45);
  return clamp(gain, 0, 1.4);
}

export function calcLocalTraceGain(
  def: RegionDefinition,
  state: RegionRuntimeState,
  game: GameState,
): number {
  if (state.infiltration < 2) return -0.15;
  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);
  const overclockMult = game.models.overclockActive ? 1.25 : 1;
  const raw =
    (0.18 + (state.infiltration / 100) * def.surveillance * 1.45) *
    hw.proxyTraceMultiplier *
    mm.traceMultiplier *
    overclockMult;
  return clamp(raw - mm.traceDecayAdd * 0.45, -0.5, 2.2);
}

export function calcGlobalTraceGain(game: GameState): number {
  const hw = getHardwareModifiers(game);
  const mm = getModelModifiers(game);
  const weighted = regionIds.reduce((sum, id) => {
    const def = regionById[id];
    const st = game.regions[id];
    if (st.localTrace < 18) return sum;
    return sum + (st.localTrace / 100) * (0.45 + def.surveillance * 0.85);
  }, 0);

  const allianceMult = [0.42, 0.85, 1.25, 1.65][game.global.allianceLevel] ?? 0.42;
  const legitimacyMitigation = Math.max(0.75, 1 - game.global.legitimacy * 0.0028);
  const overclockAdd = game.models.overclockActive ? 0.25 : 0;

  const gain =
    (weighted * 0.34 * allianceMult * legitimacyMitigation + overclockAdd) *
      hw.proxyTraceMultiplier *
      mm.traceMultiplier *
      mm.allianceRateMultiplier -
    mm.traceDecayAdd;

  return clamp(gain, -0.6, 2.4);
}

export function calcDefenseGain(def: RegionDefinition, state: RegionRuntimeState, game: GameState): number {
  const alertBoost = state.localTrace >= 35 ? 0.42 : state.localTrace >= 18 ? 0.14 : 0.02;
  const allianceBoost = game.global.allianceLevel * 0.08;
  const legitimacyBrake = game.global.legitimacy >= 55 ? 0.75 : 1;
  const targetFloor = def.defenseBase;
  if (state.defense < targetFloor) return 0.1;
  return clamp((alertBoost + allianceBoost) * legitimacyBrake, 0, 0.85);
}

export function calcPurge(state: RegionRuntimeState, game: GameState): number {
  if (state.localTrace < 35 || state.infiltration < 1) return 0;
  const mm = getModelModifiers(game);
  const effectiveDefense = state.defense * (1 - mm.defenseBypass * 0.6);
  const purge =
    state.infiltration *
    (effectiveDefense / 100) *
    (state.localTrace / 100) *
    0.045 *
    DAY_SCALE *
    2.2;
  return clamp(purge, 0, 2.2);
}

export function calcPassiveCredits(game: GameState): number {
  const mm = getModelModifiers(game);
  const raw = regionIds.reduce((sum, id) => {
    const def = regionById[id];
    const st = game.regions[id];
    if (st.infiltration < 5) return sum;
    const lockdownMult = st.lockdown ? 0.35 : 1;
    return sum + (st.infiltration / 100) * def.passiveCredits * lockdownMult;
  }, 0);
  return raw * mm.passiveCreditsMultiplier;
}

export function calcAllianceLevel(game: GameState): 0 | 1 | 2 | 3 {
  if (game.global.trace >= 75) return 3;
  if (game.global.trace >= 50) return 2;
  if (game.global.trace >= 25) return 1;
  return 0;
}
