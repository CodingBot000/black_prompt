import { formatKoreanDate } from "../../engine/date";
import { getEffectiveUpkeep, getHardwareModifiers, getVramUsed } from "../../engine/selectors";
import type { GameState, UiState } from "../../engine/types";
import { t } from "../../locales/i18n";
import { ZeroDayIcon } from "../common/ZeroDayIcon";

interface TopHudBarProps {
  game: GameState;
  ui: UiState;
  onToggleRun: () => void;
  onToggleSpeed: () => void;
  onOpenHelp: () => void;
}

export function TopHudBar({ game, ui, onToggleRun, onToggleSpeed, onOpenHelp }: TopHudBarProps) {
  const upkeep = getEffectiveUpkeep(game);
  const vramUsed = getVramUsed(game);
  const hw = getHardwareModifiers(game);
  const traceDanger = game.global.trace >= 60;
  const upkeepUrgent = game.global.daysUntilUpkeep <= 4 && game.credits < upkeep;

  return (
    <header className="top-hud">
      <div className="hud-group hud-time">
        <span className="hud-brand">BP</span>
        <span className="hud-date mono">{formatKoreanDate(game.calendar.currentDateISO)}</span>
        <button
          type="button"
          className={`hud-btn ${ui.isRunning ? "is-active" : ""}`}
          onClick={onToggleRun}
          aria-label={ui.isRunning ? t("ui.pause", {}, ui.locale) : t("ui.play", {}, ui.locale)}
        >
          {ui.isRunning ? "⏸" : "▶"}
        </button>
        <button
          type="button"
          className={`hud-btn mono ${ui.speed === 2 ? "is-active" : ""}`}
          onClick={onToggleSpeed}
          aria-label={t("ui.speed", {}, ui.locale)}
        >
          {ui.speed}x
        </button>
      </div>

      <div className="hud-group hud-stats">
        <div className="hud-pill is-amber" title="보유 자금">
          <span className="pill-lbl">자금</span>
          <span className="pill-val mono">₵{Math.floor(game.credits)}</span>
        </div>
        <div className={`hud-pill upkeep-pill ${upkeepUrgent ? "is-red is-pulse" : ""}`} title="다음 유지비 납부일 및 금액">
          <span className="zeroday-stack pill-lbl">
            <span>유지비</span>
            <span>D-{game.global.daysUntilUpkeep}</span>
          </span>
          <span className="pill-val mono">-₵{upkeep}</span>
        </div>
        <div className="hud-pill is-cyan zeroday-pill" title="Zero Day 취약점">
          <ZeroDayIcon size={12} />
          <span className="zeroday-stack pill-lbl">
            <span>Zero</span>
            <span>Day</span>
          </span>
          <span className="pill-val mono">{game.zeroDay}</span>
        </div>
        <div className={`hud-pill ${traceDanger ? "is-red is-pulse" : "is-red-soft"}`} title="글로벌 추적도 (100% 도달 시 체포)">
          <span className="pill-lbl">{t("hud.trace", {}, ui.locale)}</span>
          <span className="pill-val mono">{Math.round(game.global.trace)}%</span>
        </div>
        <div className="hud-pill is-green" title="시민 지지율 (75%+ 해방 승리 조건)">
          <span className="pill-lbl">{t("hud.legitimacy", {}, ui.locale)}</span>
          <span className="pill-val mono">{Math.round(game.global.legitimacy)}%</span>
        </div>
        <div className={`hud-pill ${game.models.overclockActive ? "is-violet" : ""}`} title="AI 모델 장착 메모리 (사용/최대 GB)">
          <span className="pill-lbl">VRAM</span>
          <span className="pill-val mono">
            {vramUsed}/{hw.effectiveVramMaxGB}G
          </span>
        </div>
      </div>

      <div className="hud-group hud-actions">
        <button type="button" className="hud-btn" onClick={onOpenHelp} aria-label={t("ui.menu", {}, ui.locale)}>
          ☰
        </button>
      </div>
    </header>
  );
}
