import { beforeEach, describe, expect, it } from "vitest";
import { createInitialGame } from "../engine/createInitialGame";
import { isValidGameState } from "../engine/validation";
import { clearSavedGame, loadGameState, saveGameState } from "../state/persistence";

const memoryStorage = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (k: string) => memoryStorage.get(k) ?? null,
    setItem: (k: string, v: string) => memoryStorage.set(k, v),
    removeItem: (k: string) => memoryStorage.delete(k),
    clear: () => memoryStorage.clear(),
  },
  configurable: true,
});

describe("persistence", () => {
  beforeEach(() => {
    clearSavedGame();
  });

  it("saves and restores valid v2 game state", () => {
    const game = createInitialGame({ seed: 123, startRegionId: "eurasia_shadow" });
    game.credits = 345;
    expect(saveGameState(game)).toBe(true);
    const loaded = loadGameState();
    expect(loaded).not.toBeNull();
    expect(loaded?.credits).toBe(345);
    expect(loaded?.startRegionId).toBe("eurasia_shadow");
    expect(isValidGameState(loaded)).toBe(true);
  });

  it("rejects corrupted or wrong-version save data", () => {
    localStorage.setItem("black_prompt_v2_save", JSON.stringify({ version: 1, credits: 10 }));
    expect(loadGameState()).toBeNull();
  });
});
