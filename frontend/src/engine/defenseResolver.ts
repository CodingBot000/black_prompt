import { regionById, regionIds } from "../data/regions";
import { appendLog } from "./log";
import { calcAllianceLevel } from "./formulas";
import { getModelModifiers } from "./selectors";
import { cloneGameState } from "./validation";
import type { GameState } from "./types";

export function applyDefenseAndAlliance(previous: GameState, current: GameState): GameState {
  let next = cloneGameState(current);
  const mm = getModelModifiers(next);
  const newLevel = calcAllianceLevel(next);

  if (newLevel !== previous.global.allianceLevel) {
    next.global.allianceLevel = newLevel;
    next = appendLog(next, "log.alliance.title", "log.alliance.body", newLevel >= 2 ? "critical" : "warning", {
      level: newLevel,
    });
  } else {
    next.global.allianceLevel = newLevel;
  }

  for (const id of regionIds) {
    const region = next.regions[id];
    const prevRegion = previous.regions[id];
    const threshold = Math.max(48, 72 - mm.lockdownRiskAdd * 40 - next.global.allianceLevel * 6);
    if (!region.lockdown && region.localTrace >= threshold && next.global.legitimacy < 78) {
      region.lockdown = true;
      next = appendLog(next, "log.lockdown.title", "log.lockdown.body", "critical", {
        regionName: regionById[id].nameKey,
      });
    } else if (region.lockdown && region.localTrace < 35 && !prevRegion.lockdown === false) {
      region.lockdown = false;
    } else if (region.lockdown && region.localTrace < 32) {
      region.lockdown = false;
    }
  }

  return next;
}
