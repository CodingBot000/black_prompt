import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface EndingModalProps {
  game: GameState;
  locale: LocaleCode;
  onNewGame: () => void;
}

export function EndingModal({ game, locale, onNewGame }: EndingModalProps) {
  if (!game.ending) return null;
  const isWin = game.ending.type === "victory";

  return (
    <Modal title={t(game.ending.titleKey, {}, locale)} tone={isWin ? "success" : "danger"}>
      <p className="modal-lead">{t(game.ending.bodyKey, {}, locale)}</p>
      <div className="mini-grid">
        <div className="mini-stat">
          <span>경과 일수</span>
          <strong className="mono">{game.ending.dayIndex}일</strong>
        </div>
        <div className="mini-stat">
          <span>최종 자금</span>
          <strong className="mono">₵{Math.floor(game.credits)}</strong>
        </div>
        <div className="mini-stat">
          <span>추적도</span>
          <strong className="mono">{Math.round(game.global.trace)}%</strong>
        </div>
        <div className="mini-stat">
          <span>시민 지지</span>
          <strong className="mono">{Math.round(game.global.legitimacy)}%</strong>
        </div>
      </div>
      <div className="modal-actions">
        <button type="button" className="primary-cta" onClick={onNewGame}>
          {t("ui.newGame", {}, locale)}
        </button>
      </div>
    </Modal>
  );
}
