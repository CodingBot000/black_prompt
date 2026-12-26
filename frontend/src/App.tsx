import { useEffect } from "react";
import { ToastStack } from "./components/common/ToastStack";
import { TutorialOverlay } from "./components/guide/TutorialOverlay";
import { TopHudBar } from "./components/hud/TopHudBar";
import { CyberMap3D } from "./components/map/CyberMap3D";
import { NetworkMap } from "./components/map/NetworkMap";
import { EndingModal } from "./components/modals/EndingModal";
import { EventChoiceModal } from "./components/modals/EventChoiceModal";
import { GuideModal } from "./components/modals/GuideModal";
import { HeistModal } from "./components/modals/HeistModal";
import { HelpModal } from "./components/modals/HelpModal";
import { NewGameModal } from "./components/modals/NewGameModal";
import { BlackMarketPanel } from "./components/panels/BlackMarketPanel";
import { EventLogPanel } from "./components/panels/EventLogPanel";
import { GlobalStatusPanel } from "./components/panels/GlobalStatusPanel";
import { HardwarePanel } from "./components/panels/HardwarePanel";
import { NodeDetailPanel } from "./components/panels/NodeDetailPanel";
import type { HackerBackgroundId } from "./data/backgrounds";
import type { GuideHighlightTarget } from "./data/guideSteps";
import { tutorialSteps } from "./data/tutorialSteps";
import type { RegionId, SideTab } from "./engine/types";
import { t } from "./locales/i18n";
import { useGameController } from "./state/useGameController";
import { useGameLoop } from "./state/useGameLoop";
import { useMobileFullscreen } from "./state/useMobileFullscreen";

declare global {
  interface Window {
    render_game_to_text?: () => string;
    advanceTime?: (ms: number) => void;
  }
}

const TABS: { id: SideTab; labelKey: string }[] = [
  { id: "node", labelKey: "tab.node" },
  { id: "market", labelKey: "tab.market" },
  { id: "hardware", labelKey: "tab.hardware" },
  { id: "log", labelKey: "tab.log" },
  { id: "status", labelKey: "tab.status" },
];

export function App() {
  const controller = useGameController();
  const { game, ui, toasts } = controller;
  const { requestGameFullscreen } = useMobileFullscreen();

  useGameLoop({
    isRunning: ui.isRunning,
    isModalOpen: ui.activeModal !== null,
    speed: ui.speed,
    hasEnding: Boolean(game.ending),
    onTickDay: controller.tickDay,
    onTickBubbles: controller.tickBubbleTime,
  });

  // Expose lightweight debug/QA hooks
  useEffect(() => {
    window.render_game_to_text = () =>
      JSON.stringify({
        day: game.calendar.dayIndex,
        credits: Math.floor(game.credits),
        zeroDay: game.zeroDay,
        trace: Number(game.global.trace.toFixed(1)),
        legitimacy: Number(game.global.legitimacy.toFixed(1)),
        powerStability: Number(game.global.powerStability.toFixed(1)),
        allianceLevel: game.global.allianceLevel,
        bubbles: game.bubbles.length,
        ownedModels: game.models.ownedModelIds,
        equippedModels: game.models.equippedModelIds,
        selectedRegion: ui.selectedRegionId,
        modal: ui.activeModal,
        running: ui.isRunning,
        ending: game.ending?.id ?? null,
      });

    window.advanceTime = (ms: number) => {
      const days = Math.max(1, Math.floor(ms / 1000));
      for (let i = 0; i < days; i += 1) {
        controller.tickDay();
      }
    };

    return () => {
      delete window.render_game_to_text;
      delete window.advanceTime;
    };
  }, [game, ui, controller]);

  const handleStartNewGame = (regionId: RegionId, backgroundId: HackerBackgroundId) => {
    void requestGameFullscreen(false);
    controller.startNewGame(regionId, backgroundId);
  };

  const handleOpenHeist = (regionId: RegionId) => {
    controller.selectRegion(regionId);
    controller.openModal("heist");
  };

  const activeTutorialStep = controller.tutorial.active
    ? tutorialSteps[controller.tutorial.stepIndex]
    : null;
  const guideHighlight: GuideHighlightTarget =
    activeTutorialStep?.highlight === "tab:market" ||
    activeTutorialStep?.highlight === "tab:hardware" ||
    activeTutorialStep?.highlight === "op:breach" ||
    activeTutorialStep?.highlight === "op:heist" ||
    activeTutorialStep?.highlight === "op:dump" ||
    activeTutorialStep?.highlight === "map:bubble"
      ? activeTutorialStep.highlight
      : null;

  return (
    <div className="app-shell">
      <TopHudBar
        game={game}
        ui={ui}
        onToggleRun={controller.toggleRunning}
        onToggleSpeed={controller.toggleSpeed}
        onOpenHelp={() => controller.openModal("help")}
      />

      <main className="workspace-main">
        <div className="map-column">
          {ui.mapMode === "3d" ? (
            <CyberMap3D
              game={game}
              selectedRegionId={ui.selectedRegionId}
              locale={ui.locale}
              mapEffects={controller.mapEffects}
              shaking={controller.shaking}
              mapMode={ui.mapMode}
              onChangeMapMode={controller.setMapMode}
              onSelectRegion={controller.selectRegion}
              onClaimBubble={controller.handleClaimBubble}
            />
          ) : (
            <NetworkMap
              game={game}
              selectedRegionId={ui.selectedRegionId}
              locale={ui.locale}
              mapEffects={controller.mapEffects}
              shaking={controller.shaking}
              mapMode={ui.mapMode}
              onChangeMapMode={controller.setMapMode}
              onSelectRegion={controller.selectRegion}
              onClaimBubble={controller.handleClaimBubble}
            />
          )}
          <button
            type="button"
            className="drawer-toggle-btn"
            onClick={() => controller.setDrawerOpen(!ui.drawerOpen)}
          >
            {ui.drawerOpen ? t("ui.close", {}, ui.locale) : t(`tab.${ui.activeTab}`, {}, ui.locale)}
          </button>

          {controller.tutorial.active && ui.activeModal === null ? (
            <TutorialOverlay
              stepIndex={controller.tutorial.stepIndex}
              expanded={controller.tutorial.expanded}
              stepCompleted={controller.isTutorialStepDone}
              onToggleExpand={controller.toggleTutorialExpanded}
              onPrev={controller.prevTutorialStep}
              onNext={controller.nextTutorialStep}
              onJumpTab={controller.jumpTutorialTab}
              onFinish={controller.finishTutorial}
              onSkip={controller.finishTutorial}
            />
          ) : null}
        </div>

        <aside className={`side-column ${ui.drawerOpen ? "is-open" : ""}`}>
          <nav className="tab-bar" aria-label="Panel tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${ui.activeTab === tab.id ? "is-active" : ""} ${guideHighlight === `tab:${tab.id}` ? "is-guide-target" : ""}`}
                onClick={() => controller.setActiveTab(tab.id)}
              >
                {t(tab.labelKey, {}, ui.locale)}
              </button>
            ))}
          </nav>

          <div className="side-scroll">
            {ui.activeTab === "node" ? (
              <NodeDetailPanel
                game={game}
                regionId={ui.selectedRegionId}
                locale={ui.locale}
                guideHighlight={guideHighlight}
                onBreach={controller.handleBreach}
                onOpenHeist={handleOpenHeist}
                onFalseFlag={controller.handleFalseFlag}
                onDump={controller.handleDump}
              />
            ) : null}

            {ui.activeTab === "market" ? (
              <BlackMarketPanel
                game={game}
                locale={ui.locale}
                onBuyModel={controller.handleBuyModel}
                onToggleEquip={controller.handleToggleEquipModel}
                onToggleOverclock={controller.handleToggleOverclock}
              />
            ) : null}

            {ui.activeTab === "hardware" ? (
              <HardwarePanel
                game={game}
                locale={ui.locale}
                onUpgrade={controller.handleUpgradeHardware}
              />
            ) : null}

            {ui.activeTab === "log" ? <EventLogPanel game={game} locale={ui.locale} /> : null}

            {ui.activeTab === "status" ? <GlobalStatusPanel game={game} locale={ui.locale} /> : null}
          </div>
        </aside>
      </main>

      <ToastStack toasts={toasts} />

      {ui.activeModal === "newGame" ? (
        <NewGameModal
          defaultRegionId={game.startRegionId}
          locale={ui.locale}
          onStart={handleStartNewGame}
          onClose={game.calendar.dayIndex > 0 ? controller.closeModal : undefined}
        />
      ) : null}

      {ui.activeModal === "heist" && ui.selectedRegionId ? (
        <HeistModal
          game={game}
          regionId={ui.selectedRegionId}
          locale={ui.locale}
          onExecute={controller.handleHeist}
          onClose={controller.closeModal}
        />
      ) : null}

      {ui.activeModal === "eventChoice" ? (
        <EventChoiceModal game={game} locale={ui.locale} onChoose={controller.handleEventChoice} />
      ) : null}

      {ui.activeModal === "ending" ? (
        <EndingModal game={game} locale={ui.locale} onNewGame={() => controller.openModal("newGame")} />
      ) : null}

      {ui.activeModal === "help" ? (
        <HelpModal
          ui={ui}
          onClose={controller.closeModal}
          onStartTutorial={controller.startTutorial}
          onOpenGuide={() => controller.openModal("guide")}
          onToggleGuideBanner={controller.toggleGuideBanner}
          onSave={controller.handleSave}
          onNewGame={() => controller.openModal("newGame")}
          onToggleMuted={controller.toggleMuted}
          onToggleAutoResume={controller.toggleAutoResume}
          onRequestFullscreen={() => void requestGameFullscreen(false)}
        />
      ) : null}

      {ui.activeModal === "guide" ? (
        <GuideModal
          locale={ui.locale}
          showGuideBanner={ui.showGuideBanner}
          onToggleGuideBanner={controller.toggleGuideBanner}
          onClose={controller.closeModal}
        />
      ) : null}
    </div>
  );
}

export default App;
