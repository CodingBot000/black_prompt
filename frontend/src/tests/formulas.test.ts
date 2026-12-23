import { describe, expect, it } from "vitest";
import { regionById } from "../data/regions";
import { createInitialGame } from "../engine/createInitialGame";
import { calcAllianceLevel, calcInternalSpread, calcLocalTraceGain, calcPassiveCredits } from "../engine/formulas";

describe("v2 formulas", () => {
  it("computes positive internal spread on starting region", () => {
    const game = createInitialGame({ startRegionId: "gs_mobilecloud" });
    const gain = calcInternalSpread(regionById.gs_mobilecloud, game.regions.gs_mobilecloud, game);
    expect(gain).toBeGreaterThan(0);
  });

  it("reduces trace gain when Shadow-7B is equipped", () => {
    const base = createInitialGame({ startRegionId: "na_cloud" });
    base.regions.na_cloud.infiltration = 40;
    const withShadow = {
      ...base,
      models: { ...base.models, ownedModelIds: ["shadow_7b"], equippedModelIds: ["shadow_7b"] },
    };
    const baseTrace = calcLocalTraceGain(regionById.na_cloud, base.regions.na_cloud, base);
    const shadowTrace = calcLocalTraceGain(regionById.na_cloud, withShadow.regions.na_cloud, withShadow);
    expect(shadowTrace).toBeLessThan(baseTrace);
  });

  it("maps global trace to alliance levels 0..3", () => {
    const game = createInitialGame();
    expect(calcAllianceLevel(game)).toBe(0);
    game.global.trace = 30;
    expect(calcAllianceLevel(game)).toBe(1);
    game.global.trace = 55;
    expect(calcAllianceLevel(game)).toBe(2);
    game.global.trace = 80;
    expect(calcAllianceLevel(game)).toBe(3);
  });

  it("computes passive credits from infiltrated regions", () => {
    const game = createInitialGame({ startRegionId: "gulf_finnet" });
    game.regions.gulf_finnet.infiltration = 50;
    expect(calcPassiveCredits(game)).toBeGreaterThan(2);
  });
});
