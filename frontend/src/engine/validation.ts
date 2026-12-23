import { regionIds } from "../data/regions";
import { GAME_VERSION } from "./constants";
import type { GameState } from "./types";

export function cloneGameState(game: GameState): GameState {
  return {
    ...game,
    calendar: { ...game.calendar },
    global: { ...game.global },
    hardware: { ...game.hardware },
    models: {
      ...game.models,
      ownedModelIds: [...game.models.ownedModelIds],
      equippedModelIds: [...game.models.equippedModelIds],
    },
    regions: Object.fromEntries(
      regionIds.map((id) => [id, { ...game.regions[id] }]),
    ) as GameState["regions"],
    bubbles: game.bubbles.map((b) => ({ ...b })),
    eventCooldowns: { ...game.eventCooldowns },
    eventLog: [...game.eventLog],
    pendingEvent: game.pendingEvent ? { ...game.pendingEvent } : null,
    ending: game.ending ? { ...game.ending } : null,
  };
}

export function isValidGameState(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<GameState>;
  if (candidate.version !== GAME_VERSION) return false;
  if (typeof candidate.credits !== "number" || typeof candidate.zeroDay !== "number") return false;
  if (!candidate.calendar || !candidate.global || !candidate.hardware || !candidate.models || !candidate.regions) {
    return false;
  }
  return regionIds.every((id) => Boolean(candidate.regions?.[id]));
}
