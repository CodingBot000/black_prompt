import { eventById, events } from "../data/events";
import { regionIds } from "../data/regions";
import { clamp } from "./clamp";
import { appendLog } from "./log";
import { nextRandom } from "./rng";
import { getInfiltratedRegions, getModelModifiers } from "./selectors";
import { cloneGameState } from "./validation";
import type { GameEffect, GameEventDefinition, GameState, RegionId, ResolverResult } from "./types";

function matchesConditions(event: GameEventDefinition, game: GameState): boolean {
  if ((game.eventCooldowns[event.id] ?? 0) > 0) return false;
  const c = event.conditions;
  if (c.minDay !== undefined && game.calendar.dayIndex < c.minDay) return false;
  if (c.minTrace !== undefined && game.global.trace < c.minTrace) return false;
  if (c.maxCredits !== undefined && game.credits > c.maxCredits) return false;
  if (c.minAllianceLevel !== undefined && game.global.allianceLevel < c.minAllianceLevel) return false;
  if (c.requiresOverclock && !game.models.overclockActive) return false;
  if (c.requiresDriftModel && getModelModifiers(game).driftRisk <= 0) return false;
  if (c.requiresRegionInfiltrated && game.regions[c.requiresRegionInfiltrated].infiltration < 20) return false;
  return true;
}

function pickTarget(event: GameEventDefinition, game: GameState): RegionId | undefined {
  if (event.target === "none") return undefined;
  const infiltrated = getInfiltratedRegions(game, 5);
  const pool = infiltrated.length > 0 ? infiltrated : regionIds;

  if (event.target === "highest_infiltration") {
    return [...pool].sort((a, b) => game.regions[b].infiltration - game.regions[a].infiltration)[0];
  }
  if (event.target === "highest_trace") {
    return [...pool].sort((a, b) => game.regions[b].localTrace - game.regions[a].localTrace)[0];
  }
  return pool[Math.floor(game.calendar.dayIndex % pool.length)];
}

export function maybeTriggerDailyEvent(game: GameState): GameState {
  if (game.pendingEvent || game.ending) return game;

  let rng = nextRandom(game.rngState);
  const triggerChance = 0.055 + (getModelModifiers(game).driftRisk > 0 ? 0.025 : 0);
  if (rng.value > triggerChance) {
    return { ...game, rngState: rng.nextState };
  }

  const eligible = events.filter((e) => matchesConditions(e, game));
  if (eligible.length === 0) {
    return { ...game, rngState: rng.nextState };
  }

  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  rng = nextRandom(rng.nextState);
  let cursor = rng.value * totalWeight;
  let chosen = eligible[0];
  for (const e of eligible) {
    cursor -= e.weight;
    if (cursor <= 0) {
      chosen = e;
      break;
    }
  }

  const next = cloneGameState(game);
  next.rngState = rng.nextState;
  next.pendingEvent = {
    eventId: chosen.id,
    targetRegionId: pickTarget(chosen, next),
  };
  next.eventCooldowns[chosen.id] = chosen.cooldownDays;
  return next;
}

function applyEffects(game: GameState, effects: GameEffect[], targetRegionId?: RegionId): GameState {
  const next = cloneGameState(game);
  for (const eff of effects) {
    if (eff.scope === "resource") {
      if (eff.field === "credits") next.credits = Math.max(0, next.credits + eff.amount);
      if (eff.field === "zeroDay") next.zeroDay = Math.max(0, next.zeroDay + eff.amount);
      continue;
    }
    if (eff.scope === "global") {
      if (eff.field === "trace") next.global.trace = clamp(next.global.trace + eff.amount, 0, 100);
      if (eff.field === "legitimacy") next.global.legitimacy = clamp(next.global.legitimacy + eff.amount, 0, 100);
      if (eff.field === "powerStability") next.global.powerStability = clamp(next.global.powerStability + eff.amount, 0, 100);
      continue;
    }
    if (eff.scope === "region" && targetRegionId) {
      const r = next.regions[targetRegionId];
      if (eff.field === "infiltration") r.infiltration = clamp(r.infiltration + eff.amount, 0, 100);
      if (eff.field === "localTrace") r.localTrace = clamp(r.localTrace + eff.amount, 0, 100);
      if (eff.field === "defense") r.defense = clamp(r.defense + eff.amount, 5, 100);
      if (eff.field === "exposureToPublic") r.exposureToPublic = clamp(r.exposureToPublic + eff.amount, 0, 100);
    }
  }
  return next;
}

export function resolveEventChoice(game: GameState, choiceId: string): ResolverResult {
  if (!game.pendingEvent) return { state: game, success: false };
  const event = eventById[game.pendingEvent.eventId];
  if (!event) return { state: { ...game, pendingEvent: null }, success: false };
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) return { state: game, success: false };

  if (choice.requiresCredits && game.credits < choice.requiresCredits) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }
  if (choice.requiresZeroDay && game.zeroDay < choice.requiresZeroDay) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = applyEffects(game, choice.effects, game.pendingEvent.targetRegionId);
  next.pendingEvent = null;
  next = appendLog(next, event.titleKey, choice.labelKey, event.severity);

  return {
    state: next,
    success: true,
    sound: event.severity === "critical" ? "alert" : "tick",
  };
}
