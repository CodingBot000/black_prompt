import { regionById } from "../data/regions";
import { clamp } from "./clamp";
import { ALERT_BUBBLE_TTL_MS, BUBBLE_TTL_MS, MAX_ACTIVE_BUBBLES } from "./constants";
import { appendLog } from "./log";
import { nextRandom } from "./rng";
import { getInfiltratedRegions, getModelModifiers } from "./selectors";
import { cloneGameState } from "./validation";
import type { ActiveBubble, BubbleKind, GameState, ResolverResult } from "./types";

export function maybeSpawnBubble(game: GameState): GameState {
  if (game.bubbles.length >= MAX_ACTIVE_BUBBLES) return game;
  const infiltrated = getInfiltratedRegions(game, 6);
  if (infiltrated.length === 0) return game;

  const mm = getModelModifiers(game);
  const spawnChance = clamp(0.24 * mm.bubbleRateMultiplier + infiltrated.length * 0.025, 0.18, 0.62);
  let rng = nextRandom(game.rngState);
  if (rng.value > spawnChance) {
    return { ...game, rngState: rng.nextState };
  }

  rng = nextRandom(rng.nextState);
  const regionId = infiltrated[Math.floor(rng.value * infiltrated.length)];
  const regionDef = regionById[regionId];

  rng = nextRandom(rng.nextState);
  const roll = rng.value;
  let kind: BubbleKind = "credits";
  if (game.global.trace >= 28 && roll > 0.78) {
    kind = "alert";
  } else if (roll > 0.56) {
    kind = "zeroDay";
  }

  let x = clamp(regionDef.mapPosition.x, 10, 90);
  let y = clamp(regionDef.mapPosition.y, 14, 86);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    rng = nextRandom(rng.nextState);
    const angle = rng.value * Math.PI * 2;
    rng = nextRandom(rng.nextState);
    const radiusX = 7.5 + rng.value * 7.5;
    const radiusY = 8.5 + rng.value * 8.5;
    const candX = clamp(regionDef.mapPosition.x + Math.cos(angle) * radiusX, 10, 90);
    const candY = clamp(regionDef.mapPosition.y + Math.sin(angle) * radiusY, 14, 84);
    const tooClose = game.bubbles.some((b) => Math.hypot(b.x - candX, b.y - candY) < 9.5);
    x = candX;
    y = candY;
    if (!tooClose) break;
  }

  const value =
    kind === "credits"
      ? Math.round(24 + regionDef.heistYield * 16 + (game.regions[regionId].infiltration / 100) * 18)
      : kind === "zeroDay"
        ? 1
        : 6;

  const ttl = kind === "alert" ? ALERT_BUBBLE_TTL_MS : BUBBLE_TTL_MS;
  const bubble: ActiveBubble = {
    id: `b_${game.calendar.dayIndex}_${Math.floor(rng.value * 99999)}`,
    kind,
    regionId,
    x,
    y,
    value,
    remainingMs: ttl,
    totalMs: ttl,
  };

  return {
    ...game,
    rngState: rng.nextState,
    bubbles: [...game.bubbles, bubble],
  };
}

export function tickBubbles(game: GameState, deltaMs: number): GameState {
  if (game.bubbles.length === 0 || deltaMs <= 0) return game;
  const nextBubbles: ActiveBubble[] = [];
  let tracePenalty = 0;

  for (const bubble of game.bubbles) {
    const remainingMs = bubble.remainingMs - deltaMs;
    if (remainingMs > 0) {
      nextBubbles.push({ ...bubble, remainingMs });
    } else if (bubble.kind === "alert") {
      tracePenalty += bubble.value * 0.65;
    }
  }

  if (nextBubbles.length === game.bubbles.length && nextBubbles.every((b, i) => b.remainingMs === game.bubbles[i].remainingMs)) {
    return game;
  }

  let next: GameState = {
    ...game,
    bubbles: nextBubbles,
    global:
      tracePenalty > 0
        ? { ...game.global, trace: clamp(game.global.trace + tracePenalty, 0, 100) }
        : game.global,
  };

  if (tracePenalty > 0) {
    next = appendLog(next, "log.bubble.missed_alert.title", "log.bubble.missed_alert.body", "warning", {
      amount: Math.round(tracePenalty),
    });
  }
  return next;
}

export function spawnTutorialCreditsBubble(game: GameState): GameState {
  if (game.bubbles.some((b) => b.kind === "credits")) return game;
  const regionId = game.startRegionId;
  const def = regionById[regionId];
  const bubble: ActiveBubble = {
    id: `tut_bubble_${game.calendar.dayIndex}_${game.bubbles.length}`,
    kind: "credits",
    regionId,
    x: clamp(def.mapPosition.x + 11, 14, 86),
    y: clamp(def.mapPosition.y - 11, 18, 82),
    value: 50,
    remainingMs: 60000,
    totalMs: 60000,
  };
  return {
    ...game,
    bubbles: [...game.bubbles, bubble],
  };
}

export function claimBubble(game: GameState, bubbleId: string): ResolverResult {
  const target = game.bubbles.find((b) => b.id === bubbleId);
  if (!target) return { state: game, success: false };

  const next = cloneGameState(game);
  next.bubbles = next.bubbles.filter((b) => b.id !== bubbleId);

  if (target.kind === "credits") {
    next.credits += target.value;
    return {
      state: next,
      success: true,
      sound: "pop",
      toast: { text: `+₵${target.value}`, tone: "warning" },
    };
  }

  if (target.kind === "zeroDay") {
    next.zeroDay += target.value;
    return {
      state: next,
      success: true,
      sound: "pop",
      toast: { text: `+${target.value} Zero Day`, tone: "info" },
    };
  }

  // Alert bubble: neutralizes trace spike
  next.global.trace = clamp(next.global.trace - 3.5, 0, 100);
  if (target.regionId) {
    next.regions[target.regionId].localTrace = clamp(
      next.regions[target.regionId].localTrace - 6,
      0,
      100,
    );
  }
  return {
    state: next,
    success: true,
    sound: "tick",
    toast: { text: "추적 차단 -3.5%", tone: "success" },
  };
}
