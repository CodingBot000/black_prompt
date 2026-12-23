import { modelById } from "../data/models";
import { MODEL_SWAP_COOLDOWN_DAYS } from "./constants";
import { appendLog } from "./log";
import { getHardwareCost, getHardwareModifiers, getModelCost, getVramUsed } from "./selectors";
import { cloneGameState } from "./validation";
import type { GameState, HardwareKey, ResolverResult } from "./types";

export function upgradeHardware(game: GameState, key: HardwareKey): ResolverResult {
  const cost = getHardwareCost(game, key);
  if (!cost) {
    return { state: game, success: false, reasonKey: "err.maxLevel", sound: "error" };
  }
  if (game.credits < cost.credits || game.zeroDay < cost.zeroDay) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = cloneGameState(game);
  next.credits -= cost.credits;
  next.zeroDay -= cost.zeroDay;
  next.hardware[key] += 1;
  next = appendLog(next, "log.hardware.title", "log.hardware.body", "success", {
    hardwareKey: `hardware.${key}.name`,
    level: next.hardware[key],
  });

  return {
    state: next,
    success: true,
    sound: "download",
    toast: { text: `Lv.${next.hardware[key]} 업그레이드 완료`, tone: "success" },
  };
}

export function buyModel(game: GameState, modelId: string): ResolverResult {
  const model = modelById[modelId];
  if (!model) {
    return { state: game, success: false, reasonKey: "err.notFound", sound: "error" };
  }
  if (game.models.ownedModelIds.includes(modelId)) {
    return { state: game, success: false, reasonKey: "err.alreadyOwned", sound: "error" };
  }
  const cost = getModelCost(game, modelId);
  if (!cost || game.credits < cost.credits || game.zeroDay < cost.zeroDay) {
    return { state: game, success: false, reasonKey: "err.insufficientResources", sound: "error" };
  }

  let next = cloneGameState(game);
  next.credits -= cost.credits;
  next.zeroDay -= cost.zeroDay;
  next.models.ownedModelIds.push(modelId);

  // Auto-equip if VRAM fits and not on swap cooldown
  const hw = getHardwareModifiers(next);
  if (next.models.swapCooldownDays === 0 && getVramUsed(next) + model.vramGB <= hw.effectiveVramMaxGB) {
    next.models.equippedModelIds.push(modelId);
  }

  next = appendLog(next, "log.model.bought.title", "log.model.bought.body", "success", {
    modelName: model.name,
  });

  return {
    state: next,
    success: true,
    sound: "download",
    toast: { text: `${model.name} 다운로드 완료`, tone: "success" },
  };
}

export function toggleEquipModel(game: GameState, modelId: string): ResolverResult {
  const model = modelById[modelId];
  if (!model || !game.models.ownedModelIds.includes(modelId)) {
    return { state: game, success: false, reasonKey: "err.notOwned", sound: "error" };
  }

  const isEquipped = game.models.equippedModelIds.includes(modelId);
  if (isEquipped) {
    const next = cloneGameState(game);
    next.models.equippedModelIds = next.models.equippedModelIds.filter((id) => id !== modelId);
    next.models.swapCooldownDays = Math.max(next.models.swapCooldownDays, 2);
    return {
      state: next,
      success: true,
      sound: "tick",
      toast: { text: `${model.name} 언마운트`, tone: "info" },
    };
  }

  if (game.models.swapCooldownDays > 0) {
    return { state: game, success: false, reasonKey: "err.swapCooldown", sound: "error" };
  }

  const hw = getHardwareModifiers(game);
  const used = getVramUsed(game);
  if (used + model.vramGB > hw.effectiveVramMaxGB) {
    return { state: game, success: false, reasonKey: "err.insufficientVram", sound: "error" };
  }

  const next = cloneGameState(game);
  next.models.equippedModelIds.push(modelId);
  next.models.swapCooldownDays = MODEL_SWAP_COOLDOWN_DAYS;
  return {
    state: next,
    success: true,
    sound: "download",
    toast: { text: `${model.name} 장착 (${model.vramGB}GB)`, tone: "success" },
  };
}

export function toggleOverclock(game: GameState): ResolverResult {
  const next = cloneGameState(game);
  if (next.models.overclockActive) {
    // Prevent turning off overclock if currently exceeding base VRAM
    const hw = getHardwareModifiers({
      ...next,
      models: { ...next.models, overclockActive: false },
    });
    if (getVramUsed(next) > hw.vramMaxGB) {
      return { state: game, success: false, reasonKey: "err.overclockInUse", sound: "error" };
    }
    next.models.overclockActive = false;
    return { state: next, success: true, sound: "tick", toast: { text: "과부하 해제", tone: "info" } };
  }

  next.models.overclockActive = true;
  return {
    state: next,
    success: true,
    sound: "alert",
    toast: { text: "VRAM 과부하 가동 (+25% / 추적↑)", tone: "warning" },
  };
}
