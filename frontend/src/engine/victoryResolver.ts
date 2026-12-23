import { endingById } from "../data/endings";
import { ERADICATION_LOSS_DAYS, MAX_MISSED_UPKEEP } from "./constants";
import { countRegionsWhere } from "./selectors";
import type { EndingId, EndingResult, GameState } from "./types";

function makeEnding(game: GameState, id: EndingId): EndingResult {
  const def = endingById[id];
  return {
    id,
    type: def.type,
    titleKey: def.titleKey,
    bodyKey: def.bodyKey,
    dayIndex: game.calendar.dayIndex,
    dateISO: game.calendar.currentDateISO,
  };
}

export function checkEnding(game: GameState): EndingResult | null {
  if (game.ending) return game.ending;

  // Defeat conditions
  if (game.global.trace >= 100) return makeEnding(game, "arrested_loss");
  if (game.global.missedUpkeepCount >= MAX_MISSED_UPKEEP) return makeEnding(game, "bankrupt_loss");
  if (game.global.eradicationDays >= ERADICATION_LOSS_DAYS) return makeEnding(game, "eradicated_loss");

  // Victory conditions
  const coreInfiltrated55 = countRegionsWhere(game, (r) => r.infiltration >= 55);
  const coreInfiltrated45 = countRegionsWhere(game, (r) => r.infiltration >= 45);
  const highInfiltrated = countRegionsWhere(game, (r) => r.infiltration >= 50);

  if (game.global.powerStability <= 25 && coreInfiltrated45 >= 4 && game.global.totalHeists >= 3) {
    return makeEnding(game, "collapse_victory");
  }

  if (game.global.legitimacy >= 75 && coreInfiltrated55 >= 5 && game.global.totalDumps >= 3) {
    return makeEnding(game, "liberation_victory");
  }

  if (
    highInfiltrated >= 6 &&
    game.global.trace <= 40 &&
    game.calendar.dayIndex >= 60
  ) {
    return makeEnding(game, "ghost_victory");
  }

  return null;
}
