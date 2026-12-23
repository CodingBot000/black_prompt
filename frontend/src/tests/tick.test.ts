import { describe, expect, it } from "vitest";
import { createInitialGame } from "../engine/createInitialGame";
import { advanceOneDay } from "../engine/tick";

describe("tick / advanceOneDay", () => {
  it("advances day index and spreads infiltration", () => {
    let game = createInitialGame({ seed: 42, startRegionId: "gs_mobilecloud" });
    const startInf = game.regions.gs_mobilecloud.infiltration;
    for (let i = 0; i < 10; i += 1) {
      game = advanceOneDay(game);
    }
    expect(game.calendar.dayIndex).toBe(10);
    expect(game.regions.gs_mobilecloud.infiltration).toBeGreaterThan(startInf);
  });

  it("charges upkeep after 15 days", () => {
    let game = createInitialGame({ seed: 99, startRegionId: "gs_mobilecloud" });
    game.credits = 200;
    const initialDays = game.global.daysUntilUpkeep;
    for (let i = 0; i < initialDays; i += 1) {
      game = advanceOneDay(game);
      if (game.pendingEvent) game.pendingEvent = null;
    }
    expect(game.eventLog.some((e) => e.titleKey === "log.upkeep.paid.title")).toBe(true);
  });
});
