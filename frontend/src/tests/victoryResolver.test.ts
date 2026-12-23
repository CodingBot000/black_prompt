import { describe, expect, it } from "vitest";
import { regionIds } from "../data/regions";
import { createInitialGame } from "../engine/createInitialGame";
import { checkEnding } from "../engine/victoryResolver";

describe("victoryResolver", () => {
  it("triggers arrested defeat at trace 100", () => {
    const game = createInitialGame();
    game.global.trace = 100;
    expect(checkEnding(game)?.id).toBe("arrested_loss");
  });

  it("triggers bankrupt defeat after 2 missed upkeep payments", () => {
    const game = createInitialGame();
    game.global.missedUpkeepCount = 2;
    expect(checkEnding(game)?.id).toBe("bankrupt_loss");
  });

  it("triggers collapse victory when power stability falls", () => {
    const game = createInitialGame();
    game.global.powerStability = 20;
    game.global.totalHeists = 3;
    regionIds.slice(0, 4).forEach((id) => {
      game.regions[id].infiltration = 50;
    });
    expect(checkEnding(game)?.id).toBe("collapse_victory");
  });

  it("triggers liberation victory with high legitimacy and dumps", () => {
    const game = createInitialGame();
    game.global.legitimacy = 80;
    game.global.totalDumps = 4;
    regionIds.slice(0, 5).forEach((id) => {
      game.regions[id].infiltration = 60;
    });
    expect(checkEnding(game)?.id).toBe("liberation_victory");
  });

  it("triggers ghost victory with wide stealth infiltration", () => {
    const game = createInitialGame();
    game.calendar.dayIndex = 70;
    game.global.trace = 30;
    regionIds.slice(0, 6).forEach((id) => {
      game.regions[id].infiltration = 55;
    });
    expect(checkEnding(game)?.id).toBe("ghost_victory");
  });
});
