import { eventById } from "../../data/events";
import { regionById } from "../../data/regions";
import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface EventChoiceModalProps {
  game: GameState;
  locale: LocaleCode;
  onChoose: (choiceId: string) => void;
}

export function EventChoiceModal({ game, locale, onChoose }: EventChoiceModalProps) {
  if (!game.pendingEvent) return null;
  const event = eventById[game.pendingEvent.eventId];
  if (!event) return null;

  const targetName = game.pendingEvent.targetRegionId
    ? t(regionById[game.pendingEvent.targetRegionId].nameKey, {}, locale)
    : null;

  return (
    <Modal
      title={t(event.titleKey, {}, locale)}
      tone={event.severity === "critical" ? "danger" : event.severity === "warning" ? "warning" : "default"}
    >
      {targetName ? <span className="role-chip">{targetName}</span> : null}
      <p className="modal-lead">{t(event.bodyKey, {}, locale)}</p>
      <div className="choice-list">
        {event.choices.map((choice) => {
          const lockedByCredits = Boolean(choice.requiresCredits && game.credits < choice.requiresCredits);
          const lockedByZeroDay = Boolean(choice.requiresZeroDay && game.zeroDay < choice.requiresZeroDay);
          const disabled = lockedByCredits || lockedByZeroDay;
          return (
            <button
              key={choice.id}
              type="button"
              className="choice-btn"
              disabled={disabled}
              onClick={() => onChoose(choice.id)}
            >
              {t(choice.labelKey, {}, locale)}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
