import { describe, expect, it } from "vitest";
import { executeBreach, executeDump, executeFalseFlag, executeHeist } from "../engine/actionResolver";
import { createInitialGame } from "../engine/createInitialGame";

describe("actionResolver", () => {
  it("executes breach on adjacent reachable region", () => {
    const game = createInitialGame({ startRegionId: "gs_mobilecloud" });
    game.regions.gs_mobilecloud.infiltration = 20;
    const res = executeBreach(game, "in_datacommons");
    expect(res.success).toBe(true);
    expect(res.state.regions.in_datacommons.infiltration).toBeGreaterThan(0);
  });

  it("executes heist and scales credits & trace by tier", () => {
    const game = createInitialGame({ startRegionId: "gulf_finnet" });
    game.regions.gulf_finnet.infiltration = 40;
    const safeRes = executeHeist(game, "gulf_finnet", "safe");
    const vaultRes = executeHeist(game, "gulf_finnet", "vault");
    expect(safeRes.success).toBe(true);
    expect(vaultRes.success).toBe(true);
    expect(vaultRes.state.credits).toBeGreaterThan(safeRes.state.credits);
    expect(vaultRes.state.global.trace).toBeGreaterThan(safeRes.state.global.trace);
  });

  it("executes dump and raises legitimacy while lowering power stability", () => {
    const game = createInitialGame({ startRegionId: "eu_reggrid" });
    game.regions.eu_reggrid.infiltration = 40;
    const res = executeDump(game, "eu_reggrid");
    expect(res.success).toBe(true);
    expect(res.state.global.legitimacy).toBeGreaterThan(game.global.legitimacy);
    expect(res.state.global.powerStability).toBeLessThan(game.global.powerStability);
  });

  it("executes false flag and reduces global trace", () => {
    const game = createInitialGame({ startRegionId: "eurasia_shadow" });
    game.global.trace = 40;
    const res = executeFalseFlag(game, "eurasia_shadow");
    expect(res.success).toBe(true);
    expect(res.state.global.trace).toBeLessThan(40);
  });
});
