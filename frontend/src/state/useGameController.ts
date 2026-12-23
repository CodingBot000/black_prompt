import { useCallback, useEffect, useState } from "react";
import { executeBreach, executeDump, executeFalseFlag, executeHeist } from "../engine/actionResolver";
import { claimBubble, spawnTutorialCreditsBubble, tickBubbles } from "../engine/bubbleResolver";
import { tutorialSteps } from "../data/tutorialSteps";
import { createInitialGame } from "../engine/createInitialGame";
import { resolveEventChoice } from "../engine/eventResolver";
import { buyModel, toggleEquipModel, toggleOverclock, upgradeHardware } from "../engine/marketResolver";
import { advanceOneDay } from "../engine/tick";
import type {
  GameState,
  HardwareKey,
  HeistTier,
  ModalId,
  RegionId,
  ResolverResult,
  SideTab,
  ToastItem,
  UiState,
} from "../engine/types";
import { t } from "../locales/i18n";
import { loadGameState, saveGameState } from "./persistence";
import { useAudioFeedback } from "./useAudioFeedback";

function createInitialUi(startRegionId: RegionId, showNewGameModal: boolean): UiState {
  return {
    selectedRegionId: startRegionId,
    activeTab: "node",
    activeModal: showNewGameModal ? "newGame" : null,
    drawerOpen: false,
    isRunning: !showNewGameModal,
    autoResumeAfterModal: true,
    wasRunningBeforeModal: false,
    speed: 1,
    muted: false,
    showGuideBanner: true,
    locale: "ko",
  };
}

export function useGameController() {
  const [game, setGame] = useState<GameState>(() => loadGameState() ?? createInitialGame());
  const [ui, setUi] = useState<UiState>(() => {
    const saved = loadGameState();
    return createInitialUi(saved ? saved.startRegionId : "gs_mobilecloud", !saved);
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [guideProgress, setGuideProgress] = useState({
    hasSelectedNode: false,
    hasClaimedBubble: false,
    hasBreached: false,
  });
  const [tutorial, setTutorial] = useState({
    active: false,
    stepIndex: 0,
    expanded: true,
  });

  const { playSound } = useAudioFeedback(ui.muted);

  const pushToast = useCallback((text: string, tone: ToastItem["tone"] = "info") => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2200);
  }, []);

  const applyResult = useCallback(
    (result: ResolverResult) => {
      setGame(result.state);
      if (result.sound) playSound(result.sound);
      if (result.toast) {
        pushToast(result.toast.text, result.toast.tone);
      } else if (!result.success && result.reasonKey) {
        pushToast(t(result.reasonKey, {}, ui.locale), "danger");
      }
      return result.success;
    },
    [playSound, pushToast, ui.locale],
  );

  // Auto-save whenever day advances or important state changes
  useEffect(() => {
    saveGameState(game);
  }, [game]);

  // Derive forced modals (ending / pending event) without cascading setState effects
  const effectiveModal: ModalId = game.ending
    ? "ending"
    : game.pendingEvent
      ? "eventChoice"
      : ui.activeModal;

  const uiWithEffectiveModal: UiState = {
    ...ui,
    activeModal: effectiveModal,
    isRunning: effectiveModal !== null ? false : ui.isRunning,
  };

  useEffect(() => {
    if (game.pendingEvent && !game.ending) {
      playSound("alert");
    }
  }, [game.pendingEvent, game.ending, playSound]);

  const openModal = useCallback((modal: Exclude<ModalId, null>) => {
    setUi((prev) => ({
      ...prev,
      activeModal: modal,
      wasRunningBeforeModal: prev.activeModal === null ? prev.isRunning : prev.wasRunningBeforeModal,
      isRunning: false,
    }));
  }, []);

  const closeModal = useCallback(() => {
    setUi((prev) => {
      const canResume = prev.autoResumeAfterModal && prev.wasRunningBeforeModal && !game.ending && !game.pendingEvent;
      return {
        ...prev,
        activeModal: null,
        isRunning: canResume ? true : false,
      };
    });
  }, [game.ending, game.pendingEvent]);

  const startNewGame = useCallback(
    (startRegionId: RegionId) => {
      const fresh = createInitialGame({
        seed: Math.floor(Date.now() % 2147483647),
        startRegionId,
      });
      setGame(fresh);
      saveGameState(fresh);
      setGuideProgress({
        hasSelectedNode: false,
        hasClaimedBubble: false,
        hasBreached: false,
      });
      setTutorial({
        active: true,
        stepIndex: 0,
        expanded: true,
      });
      setUi((prev) => ({
        ...prev,
        selectedRegionId: startRegionId,
        activeModal: null,
        drawerOpen: false,
        activeTab: "node",
        isRunning: true,
        wasRunningBeforeModal: true,
      }));
      playSound("download");
      pushToast(`${t(`region.${startRegionId}.name`, {}, ui.locale)} 침투 개시`, "success");
    },
    [playSound, pushToast, ui.locale],
  );

  const selectRegion = useCallback((regionId: RegionId) => {
    setGuideProgress((prev) => (prev.hasSelectedNode ? prev : { ...prev, hasSelectedNode: true }));
    setUi((prev) => ({
      ...prev,
      selectedRegionId: regionId,
      drawerOpen: true,
      activeTab: prev.activeTab === "market" || prev.activeTab === "hardware" ? prev.activeTab : "node",
    }));
  }, []);

  const tickDay = useCallback(() => {
    setGame((prev) => advanceOneDay(prev));
  }, []);

  const tickBubbleTime = useCallback((deltaMs: number) => {
    setGame((prev) => tickBubbles(prev, deltaMs));
  }, []);

  const handleClaimBubble = useCallback(
    (bubbleId: string) => {
      const ok = applyResult(claimBubble(game, bubbleId));
      if (ok) {
        setGuideProgress((prev) => (prev.hasClaimedBubble ? prev : { ...prev, hasClaimedBubble: true }));
      }
      return ok;
    },
    [game, applyResult],
  );

  const handleBreach = useCallback(
    (regionId: RegionId) => {
      const ok = applyResult(executeBreach(game, regionId));
      if (ok) {
        setGuideProgress((prev) => (prev.hasBreached ? prev : { ...prev, hasBreached: true }));
      }
      return ok;
    },
    [game, applyResult],
  );

  const handleHeist = useCallback(
    (regionId: RegionId, tier: HeistTier) => {
      const ok = applyResult(executeHeist(game, regionId, tier));
      if (ok) closeModal();
      return ok;
    },
    [game, applyResult, closeModal],
  );

  const handleFalseFlag = useCallback(
    (regionId: RegionId) => applyResult(executeFalseFlag(game, regionId)),
    [game, applyResult],
  );

  const handleDump = useCallback(
    (regionId: RegionId) => applyResult(executeDump(game, regionId)),
    [game, applyResult],
  );

  const handleUpgradeHardware = useCallback(
    (key: HardwareKey) => applyResult(upgradeHardware(game, key)),
    [game, applyResult],
  );

  const handleBuyModel = useCallback(
    (modelId: string) => applyResult(buyModel(game, modelId)),
    [game, applyResult],
  );

  const handleToggleEquipModel = useCallback(
    (modelId: string) => applyResult(toggleEquipModel(game, modelId)),
    [game, applyResult],
  );

  const handleToggleOverclock = useCallback(
    () => applyResult(toggleOverclock(game)),
    [game, applyResult],
  );

  const handleEventChoice = useCallback(
    (choiceId: string) => {
      const ok = applyResult(resolveEventChoice(game, choiceId));
      if (ok) {
        setUi((prev) => ({
          ...prev,
          activeModal: null,
          isRunning: prev.autoResumeAfterModal && prev.wasRunningBeforeModal,
        }));
      }
      return ok;
    },
    [game, applyResult],
  );

  const handleSave = useCallback(() => {
    const ok = saveGameState(game);
    pushToast(t(ok ? "ui.saved" : "ui.loadFailed", {}, ui.locale), ok ? "success" : "danger");
  }, [game, pushToast, ui.locale]);

  const setActiveTab = useCallback((tab: SideTab) => {
    setUi((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const setDrawerOpen = useCallback((open: boolean) => {
    setUi((prev) => ({ ...prev, drawerOpen: open }));
  }, []);

  const toggleRunning = useCallback(() => {
    if (game.ending || game.pendingEvent) return;
    setUi((prev) => ({ ...prev, isRunning: !prev.isRunning }));
  }, [game.ending, game.pendingEvent]);

  const toggleSpeed = useCallback(() => {
    setUi((prev) => ({ ...prev, speed: prev.speed === 1 ? 2 : 1 }));
  }, []);

  const toggleMuted = useCallback(() => {
    setUi((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const toggleAutoResume = useCallback(() => {
    setUi((prev) => ({ ...prev, autoResumeAfterModal: !prev.autoResumeAfterModal }));
  }, []);

  const toggleGuideBanner = useCallback(() => {
    setUi((prev) => ({ ...prev, showGuideBanner: !prev.showGuideBanner }));
  }, []);

  const startTutorial = useCallback(() => {
    setGuideProgress({
      hasSelectedNode: false,
      hasClaimedBubble: false,
      hasBreached: false,
    });
    setTutorial({
      active: true,
      stepIndex: 0,
      expanded: true,
    });
    setUi((prev) => ({ ...prev, activeModal: null }));
  }, []);

  const goToTutorialStep = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(tutorialSteps.length - 1, nextIndex));
    const step = tutorialSteps[clamped];
    if (step?.id === "claim_bubble") {
      setGame((prev) => spawnTutorialCreditsBubble(prev));
    }
    setTutorial((prev) => ({
      ...prev,
      stepIndex: clamped,
      expanded: true,
    }));
    if (step?.recommendedTab) {
      setUi((prev) => ({
        ...prev,
        activeTab: step.recommendedTab!,
      }));
    }
  }, []);

  const nextTutorialStep = useCallback(() => {
    goToTutorialStep(tutorial.stepIndex + 1);
  }, [goToTutorialStep, tutorial.stepIndex]);

  const prevTutorialStep = useCallback(() => {
    goToTutorialStep(tutorial.stepIndex - 1);
  }, [goToTutorialStep, tutorial.stepIndex]);

  const toggleTutorialExpanded = useCallback(() => {
    setTutorial((prev) => ({ ...prev, expanded: !prev.expanded }));
  }, []);

  const finishTutorial = useCallback(() => {
    setTutorial((prev) => ({ ...prev, active: false }));
    pushToast("튜토리얼 완료! 자유롭게 플레이하세요.", "success");
  }, [pushToast]);

  const jumpTutorialTab = useCallback((tab: SideTab) => {
    setUi((prev) => ({ ...prev, activeTab: tab, drawerOpen: true }));
    setTutorial((prev) => ({ ...prev, expanded: false }));
  }, []);

  const currentTutorialStep = tutorialSteps[tutorial.stepIndex];
  const isTutorialStepDone = Boolean(
    currentTutorialStep &&
      ((currentTutorialStep.id === "select_node" && guideProgress.hasSelectedNode) ||
        (currentTutorialStep.id === "claim_bubble" && guideProgress.hasClaimedBubble) ||
        (currentTutorialStep.id === "breach" && guideProgress.hasBreached) ||
        (currentTutorialStep.id === "heist" && game.global.totalHeists >= 1) ||
        (currentTutorialStep.id === "blackmarket" && game.models.ownedModelIds.length >= 1) ||
        (currentTutorialStep.id === "hardware" && ui.activeTab === "hardware")),
  );

  return {
    game,
    ui: uiWithEffectiveModal,
    toasts,
    guideProgress,
    tutorial,
    isTutorialStepDone,
    startTutorial,
    nextTutorialStep,
    prevTutorialStep,
    toggleTutorialExpanded,
    finishTutorial,
    jumpTutorialTab,
    openModal,
    closeModal,
    startNewGame,
    selectRegion,
    setActiveTab,
    setDrawerOpen,
    toggleRunning,
    toggleSpeed,
    toggleMuted,
    toggleAutoResume,
    toggleGuideBanner,
    tickDay,
    tickBubbleTime,
    handleClaimBubble,
    handleBreach,
    handleHeist,
    handleFalseFlag,
    handleDump,
    handleUpgradeHardware,
    handleBuyModel,
    handleToggleEquipModel,
    handleToggleOverclock,
    handleEventChoice,
    handleSave,
  };
}
