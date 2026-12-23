import { regionById, regionIds } from "../data/regions";
import { maybeSpawnBubble } from "./bubbleResolver";
import { clamp } from "./clamp";
import { UPKEEP_CYCLE_DAYS } from "./constants";
import { addDaysISO } from "./date";
import { applyDefenseAndAlliance } from "./defenseResolver";
import { maybeTriggerDailyEvent } from "./eventResolver";
import {
  calcDefenseGain,
  calcGlobalTraceGain,
  calcInternalSpread,
  calcLocalTraceGain,
  calcPassiveCredits,
  calcPurge,
  calcRouteSpread,
} from "./formulas";
import { appendLog } from "./log";
import { getEffectiveUpkeep } from "./selectors";
import { cloneGameState } from "./validation";
import { checkEnding } from "./victoryResolver";
import type { GameState, RegionId } from "./types";

export function advanceOneDay(game: GameState): GameState {
  if (game.ending || game.pendingEvent) return game;

  const previous = cloneGameState(game);
  let next = cloneGameState(game);

  // 1. Advance date & cooldowns
  next.calendar.dayIndex += 1;
  next.calendar.currentDateISO = addDaysISO(next.calendar.currentDateISO, 1);
  next.global.falseFlagCooldownDays = Math.max(0, next.global.falseFlagCooldownDays - 1);
  next.global.blackMarketDiscountDays = Math.max(0, next.global.blackMarketDiscountDays - 1);
  next.models.swapCooldownDays = Math.max(0, next.models.swapCooldownDays - 1);

  for (const id of regionIds) {
    const r = next.regions[id];
    r.heistCooldownDays = Math.max(0, r.heistCooldownDays - 1);
    r.dumpCooldownDays = Math.max(0, r.dumpCooldownDays - 1);
    r.breachCooldownDays = Math.max(0, r.breachCooldownDays - 1);
  }
  for (const key of Object.keys(next.eventCooldowns)) {
    next.eventCooldowns[key] = Math.max(0, next.eventCooldowns[key] - 1);
  }

  // 2. Passive income
  next.credits += calcPassiveCredits(next);

  // 3. Upkeep cycle
  next.global.daysUntilUpkeep -= 1;
  if (next.global.daysUntilUpkeep <= 0) {
    const upkeep = getEffectiveUpkeep(next);
    next.global.daysUntilUpkeep = UPKEEP_CYCLE_DAYS;
    if (next.credits >= upkeep) {
      next.credits -= upkeep;
      next.global.missedUpkeepCount = 0;
      next = appendLog(next, "log.upkeep.paid.title", "log.upkeep.paid.body", "info", { amount: upkeep });
    } else {
      next.credits = 0;
      next.global.missedUpkeepCount += 1;
      next.global.trace = clamp(next.global.trace + 8, 0, 100);
      next = appendLog(next, "log.upkeep.missed.title", "log.upkeep.missed.body", "critical", {
        amount: upkeep,
        missed: next.global.missedUpkeepCount,
      });
    }
  }

  // 4. Internal spread
  for (const id of regionIds) {
    const def = regionById[id];
    const r = next.regions[id];
    r.infiltration = clamp(r.infiltration + calcInternalSpread(def, r, next), 0, 100);
    if (r.infiltration >= 5) r.breached = true;
  }

  // 5. Route spread
  const routeSnapshot = cloneGameState(next);
  const routeAdditions: Partial<Record<RegionId, number>> = {};
  for (const sourceId of regionIds) {
    const sourceDef = regionById[sourceId];
    for (const route of sourceDef.routes) {
      const targetDef = regionById[route.to];
      const gain = calcRouteSpread(sourceDef, targetDef, route, routeSnapshot);
      if (gain > 0) {
        routeAdditions[route.to] = (routeAdditions[route.to] ?? 0) + gain;
      }
    }
  }
  for (const [id, add] of Object.entries(routeAdditions) as [RegionId, number][]) {
    const r = next.regions[id];
    r.infiltration = clamp(r.infiltration + add, 0, 100);
    if (r.infiltration >= 5) r.breached = true;
  }

  // 6. Local trace, defense, purge
  for (const id of regionIds) {
    const def = regionById[id];
    const r = next.regions[id];
    r.localTrace = clamp(r.localTrace + calcLocalTraceGain(def, r, next), 0, 100);
    r.defense = clamp(r.defense + calcDefenseGain(def, r, next), 0, 100);
    const purge = calcPurge(r, next);
    r.infiltration = clamp(r.infiltration - purge, 0, 100);
  }

  // 7. Global trace & alliance/lockdown
  next.global.trace = clamp(next.global.trace + calcGlobalTraceGain(next), 0, 100);
  next = applyDefenseAndAlliance(previous, next);

  // 8. Eradication check counter
  const allNearZero = regionIds.every((id) => next.regions[id].infiltration < 3);
  next.global.eradicationDays = allNearZero ? next.global.eradicationDays + 1 : 0;

  // 9. Spawn clickable bubble & maybe trigger event
  next = maybeSpawnBubble(next);
  next = maybeTriggerDailyEvent(next);

  // 10. Check endings
  const ending = checkEnding(next);
  if (ending) {
    next.ending = ending;
    next = appendLog(
      next,
      ending.titleKey,
      ending.bodyKey,
      ending.type === "victory" ? "success" : "critical",
    );
  }

  return next;
}
