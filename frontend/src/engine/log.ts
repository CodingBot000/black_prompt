import { MAX_LOG_ENTRIES } from "./constants";
import type { EventLogEntry, GameState } from "./types";

export function appendLog(
  game: GameState,
  titleKey: string,
  bodyKey: string,
  severity: EventLogEntry["severity"],
  variables?: Record<string, string | number>,
): GameState {
  const entry: EventLogEntry = {
    id: `log_${game.calendar.dayIndex}_${game.eventLog.length}_${titleKey}`,
    dayIndex: game.calendar.dayIndex,
    dateISO: game.calendar.currentDateISO,
    titleKey,
    bodyKey,
    variables,
    severity,
  };
  return {
    ...game,
    eventLog: [entry, ...game.eventLog].slice(0, MAX_LOG_ENTRIES),
  };
}
