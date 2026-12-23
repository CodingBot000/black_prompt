import { describe, expect, it } from "vitest";
import { createInitialGame } from "../engine/createInitialGame";
import { buyModel, toggleEquipModel, toggleOverclock, upgradeHardware } from "../engine/marketResolver";
import { getVramUsed } from "../engine/selectors";

describe("marketResolver", () => {
  it("downloads and auto-equips model when VRAM fits", () => {
    const game = createInitialGame();
    game.credits = 200;
    const res = buyModel(game, "shadow_7b");
    expect(res.success).toBe(true);
    expect(res.state.models.ownedModelIds).toContain("shadow_7b");
    expect(res.state.models.equippedModelIds).toContain("shadow_7b");
    expect(getVramUsed(res.state)).toBe(6);
  });

  it("prevents equipping beyond VRAM without overclock", () => {
    let game = createInitialGame();
    game.credits = 500;
    game.zeroDay = 5;
    game = buyModel(game, "shadow_7b").state;
    game.models.swapCooldownDays = 0;
    game = buyModel(game, "packethound_12b").state;
    expect(game.models.equippedModelIds).not.toContain("packethound_12b");
    const tryEquip = toggleEquipModel(game, "packethound_12b");
    expect(tryEquip.success).toBe(false);
    expect(tryEquip.reasonKey).toBe("err.insufficientVram");
  });

  it("upgrades VRAM hardware and enables overclock", () => {
    const game = createInitialGame();
    game.credits = 400;
    const hwRes = upgradeHardware(game, "vram");
    expect(hwRes.success).toBe(true);
    expect(hwRes.state.hardware.vram).toBe(2);
    const ocRes = toggleOverclock(hwRes.state);
    expect(ocRes.success).toBe(true);
    expect(ocRes.state.models.overclockActive).toBe(true);
  });
});
