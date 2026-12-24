import { hackerBackgrounds, type HackerBackgroundId } from "../data/backgrounds";
import { regionById, regionIds } from "../data/regions";
import { GAME_VERSION, UPKEEP_CYCLE_DAYS } from "./constants";
import { formatStartDateISO } from "./date";
import { appendLog } from "./log";
import type { GameState, RegionId, RegionRuntimeState } from "./types";

export interface CreateInitialGameOptions {
  seed?: number;
  startRegionId?: RegionId;
  backgroundId?: HackerBackgroundId;
  baseDate?: Date;
}

export function createInitialGame(options: CreateInitialGameOptions = {}): GameState {
  const seed = options.seed ?? 20261224;
  const bg = hackerBackgrounds.find((b) => b.id === options.backgroundId) ?? null;
  const startRegionId: RegionId = options.startRegionId ?? bg?.defaultRegionId ?? "gs_mobilecloud";
  const startDateISO = formatStartDateISO(options.baseDate ?? new Date("2026-12-24"));

  const regions = Object.fromEntries(
    regionIds.map((id): [RegionId, RegionRuntimeState] => {
      const def = regionById[id];
      const isStart = id === startRegionId;
      return [
        id,
        {
          infiltration: isStart ? 12 : 0,
          localTrace: 0,
          defense: isStart ? Math.max(10, def.defenseBase * 0.65) : def.defenseBase,
          exposureToPublic: 0,
          lockdown: false,
          breached: isStart,
          heistCooldownDays: 0,
          dumpCooldownDays: 0,
          breachCooldownDays: 0,
        },
      ];
    }),
  ) as Record<RegionId, RegionRuntimeState>;

  const base: GameState = {
    version: GAME_VERSION,
    seed,
    rngState: seed,
    calendar: {
      startDateISO,
      currentDateISO: startDateISO,
      dayIndex: 0,
    },
    startRegionId,
    credits: 120 + (bg?.bonusCredits ?? 0),
    zeroDay: 3 + (bg?.bonusZeroDay ?? 0),
    global: {
      trace: 0,
      legitimacy: Math.max(0, Math.min(100, 18 + (bg?.bonusLegitimacy ?? 0))),
      powerStability: 100,
      allianceLevel: 0,
      daysUntilUpkeep: UPKEEP_CYCLE_DAYS,
      missedUpkeepCount: 0,
      eradicationDays: 0,
      totalHeists: 0,
      totalDumps: 0,
      totalFalseFlags: 0,
      falseFlagCooldownDays: 0,
      blackMarketDiscountDays: 0,
    },
    hardware: {
      vram: 1,
      proxy: 1,
      bandwidth: 1,
      cooling: 1,
    },
    models: {
      ownedModelIds: bg?.starterModelId ? [bg.starterModelId] : [],
      equippedModelIds: bg?.starterModelId ? [bg.starterModelId] : [],
      swapCooldownDays: 0,
      overclockActive: false,
    },
    regions,
    bubbles: [],
    eventCooldowns: {},
    eventLog: [],
    pendingEvent: null,
    ending: null,
  };

  return appendLog(base, "log.start.title", "log.start.body", "info", {
    regionName: regionById[startRegionId].nameKey,
  });
}
