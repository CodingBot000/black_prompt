import { formatKoreanDate } from "../../engine/date";
import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";

interface EventLogPanelProps {
  game: GameState;
  locale: LocaleCode;
}

export function EventLogPanel({ game, locale }: EventLogPanelProps) {
  if (game.eventLog.length === 0) {
    return (
      <div className="panel-empty">
        <p>{t("ui.noLog", {}, locale)}</p>
      </div>
    );
  }

  return (
    <div className="panel-content log-list">
      {game.eventLog.map((entry) => (
        <article key={entry.id} className={`log-item sev-${entry.severity}`}>
          <div className="log-top">
            <strong className="log-title">{t(entry.titleKey, entry.variables, locale)}</strong>
            <span className="log-date mono">{formatKoreanDate(entry.dateISO)}</span>
          </div>
          <p className="log-body">{t(entry.bodyKey, entry.variables, locale)}</p>
        </article>
      ))}
    </div>
  );
}
