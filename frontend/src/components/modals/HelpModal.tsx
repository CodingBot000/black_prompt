import type { UiState } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface HelpModalProps {
  ui: UiState;
  onClose: () => void;
  onStartTutorial: () => void;
  onOpenGuide: () => void;
  onToggleGuideBanner: () => void;
  onSave: () => void;
  onNewGame: () => void;
  onToggleMuted: () => void;
  onToggleAutoResume: () => void;
  onRequestFullscreen: () => void;
}

export function HelpModal({
  ui,
  onClose,
  onStartTutorial,
  onOpenGuide,
  onToggleGuideBanner,
  onSave,
  onNewGame,
  onToggleMuted,
  onToggleAutoResume,
  onRequestFullscreen,
}: HelpModalProps) {
  return (
    <Modal title={t("ui.menu", {}, ui.locale)} onClose={onClose}>
      <p className="modal-lead">{t("ui.help.body", {}, ui.locale)}</p>
      <p className="modal-safety">{t("ui.help.safety", {}, ui.locale)}</p>

      <div className="menu-grid">
        <button type="button" onClick={onStartTutorial}>
          처음부터 튜토리얼 다시 보기
        </button>
        <button type="button" onClick={onOpenGuide}>
          {t("guide.openFull", {}, ui.locale)}
        </button>
        <button type="button" onClick={onToggleGuideBanner}>
          {t("guide.bannerToggle", {}, ui.locale)}: {ui.showGuideBanner ? "ON" : "OFF"}
        </button>
        <button type="button" onClick={onSave}>
          {t("ui.save", {}, ui.locale)}
        </button>
        <button type="button" onClick={onNewGame}>
          {t("ui.newGame", {}, ui.locale)}
        </button>
        <button type="button" onClick={onToggleMuted}>
          {ui.muted ? t("ui.soundOff", {}, ui.locale) : t("ui.soundOn", {}, ui.locale)}
        </button>
        <button type="button" onClick={onToggleAutoResume}>
          {t("ui.autoResume", {}, ui.locale)}: {ui.autoResumeAfterModal ? "ON" : "OFF"}
        </button>
        <button type="button" onClick={onRequestFullscreen}>
          {t("ui.fullscreen", {}, ui.locale)}
        </button>
      </div>
    </Modal>
  );
}
