import { countRegionsWhere, getEffectiveUpkeep } from "../../engine/selectors";
import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { ProgressBar } from "../common/ProgressBar";

interface GlobalStatusPanelProps {
  game: GameState;
  locale: LocaleCode;
}

export function GlobalStatusPanel({ game, locale }: GlobalStatusPanelProps) {
  const upkeep = getEffectiveUpkeep(game);
  const inf45 = countRegionsWhere(game, (r) => r.infiltration >= 45);
  const inf50 = countRegionsWhere(game, (r) => r.infiltration >= 50);
  const inf55 = countRegionsWhere(game, (r) => r.infiltration >= 55);
  const locked = countRegionsWhere(game, (r) => r.lockdown);

  return (
    <div className="panel-content">
      <div className="status-block">
        <div className="metric-row">
          <span>
            {t("hud.alliance", {}, locale)} <small className="metric-hint">높을수록 방어·망 분리 가속</small>
          </span>
          <strong className={game.global.allianceLevel >= 2 ? "text-red" : "text-amber"}>
            {t(`status.alliance.${game.global.allianceLevel}`, {}, locale)}
          </strong>
        </div>

        <div className="metric-row">
          <span>
            {t("hud.trace", {}, locale)} <small className="metric-hint">100%면 체포(패배)</small>
          </span>
          <span className="mono">{game.global.trace.toFixed(1)}%</span>
        </div>
        <ProgressBar value={game.global.trace} tone="red" compact />

        <div className="metric-row">
          <span>
            {t("hud.legitimacy", {}, locale)} <small className="metric-hint">75%+ 해방 승리 · 방어 약화</small>
          </span>
          <span className="mono">{game.global.legitimacy.toFixed(1)}%</span>
        </div>
        <ProgressBar value={game.global.legitimacy} tone="green" compact />

        <div className="metric-row">
          <span>
            {t("hud.power", {}, locale)} <small className="metric-hint">25% 이하 시 전복 승리</small>
          </span>
          <span className="mono">{game.global.powerStability.toFixed(1)}%</span>
        </div>
        <ProgressBar value={game.global.powerStability} tone="violet" compact />
      </div>

      <div className="status-block">
        <h4>생존 지표</h4>
        <div className="mini-grid">
          <div className="mini-stat">
            <span>주기 유지비</span>
            <strong className="mono">₵{upkeep}</strong>
          </div>
          <div className="mini-stat">
            <span>납부까지</span>
            <strong className="mono">D-{game.global.daysUntilUpkeep}</strong>
          </div>
          <div className="mini-stat">
            <span>미납 누적</span>
            <strong className="mono text-red">{game.global.missedUpkeepCount} / 2</strong>
          </div>
          <div className="mini-stat">
            <span>망 분리 권역</span>
            <strong className="mono">{locked} / 8</strong>
          </div>
        </div>
      </div>

      <div className="status-block">
        <h4>{t("status.endings", {}, locale)}</h4>
        <ul className="goal-list">
          <li>
            {game.global.powerStability <= 25 && inf45 >= 4 && game.global.totalHeists >= 3 ? "✅ " : "⬜ "}
            {t("status.goal.collapse", {}, locale)}
            <span className="mono"> (45%+: {inf45}/4, 한탕: {game.global.totalHeists}/3)</span>
          </li>
          <li>
            {game.global.legitimacy >= 75 && inf55 >= 5 && game.global.totalDumps >= 3 ? "✅ " : "⬜ "}
            {t("status.goal.liberation", {}, locale)}
            <span className="mono"> (55%+: {inf55}/5, 폭로: {game.global.totalDumps}/3)</span>
          </li>
          <li>
            {inf50 >= 6 && game.global.trace <= 40 && game.calendar.dayIndex >= 60 ? "✅ " : "⬜ "}
            {t("status.goal.ghost", {}, locale)}
            <span className="mono"> (50%+: {inf50}/6, D{game.calendar.dayIndex}/60)</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
