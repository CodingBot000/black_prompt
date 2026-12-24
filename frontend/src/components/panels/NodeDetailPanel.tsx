import type { GuideHighlightTarget } from "../../data/guideSteps";
import { operationById } from "../../data/operations";
import { regionById } from "../../data/regions";
import { canReachRegion } from "../../engine/selectors";
import type { GameState, LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { OperationIcon } from "../common/GameIcons";
import { ProgressBar } from "../common/ProgressBar";
import { ZeroDayIcon } from "../common/ZeroDayIcon";

interface NodeDetailPanelProps {
  game: GameState;
  regionId: RegionId | null;
  locale: LocaleCode;
  guideHighlight?: GuideHighlightTarget;
  onBreach: (regionId: RegionId) => void;
  onOpenHeist: (regionId: RegionId) => void;
  onFalseFlag: (regionId: RegionId) => void;
  onDump: (regionId: RegionId) => void;
}

export function NodeDetailPanel({
  game,
  regionId,
  locale,
  guideHighlight,
  onBreach,
  onOpenHeist,
  onFalseFlag,
  onDump,
}: NodeDetailPanelProps) {
  if (!regionId) {
    return (
      <div className="panel-empty">
        <p>{t("ui.noRegion", {}, locale)}</p>
      </div>
    );
  }

  const def = regionById[regionId];
  const st = game.regions[regionId];
  const reachable = canReachRegion(game, regionId);
  const breachOp = operationById.breach;
  const falseFlagOp = operationById.false_flag;
  const dumpOp = operationById.dump;

  const canBreach =
    reachable &&
    st.breachCooldownDays === 0 &&
    game.credits >= breachOp.costCredits &&
    game.zeroDay >= breachOp.costZeroDay;
  const canHeist = st.infiltration >= 12 && st.heistCooldownDays === 0;
  const canFalseFlag =
    game.global.falseFlagCooldownDays === 0 &&
    game.credits >= falseFlagOp.costCredits &&
    game.zeroDay >= falseFlagOp.costZeroDay;
  const canDump =
    st.infiltration >= 15 && st.dumpCooldownDays === 0 && game.credits >= dumpOp.costCredits;

  return (
    <div className="panel-content node-detail">
      <div className="node-header">
        <div>
          <span className="role-chip">{t(def.badgeKey, {}, locale)}</span>
          <h3 className="node-title">{t(def.nameKey, {}, locale)}</h3>
        </div>
        {st.lockdown ? <span className="status-chip is-red">{t("ui.lockdown", {}, locale)}</span> : null}
      </div>
      <p className="panel-desc">{t(def.descriptionKey, {}, locale)}</p>

      <div className="metric-list">
        <div className="metric-row">
          <span>
            {t("stat.infiltration", {}, locale)} <small className="metric-hint">높을수록 수익↑ · 50%+ 장악</small>
          </span>
          <span className="mono">{Math.round(st.infiltration)}%</span>
        </div>
        <ProgressBar value={st.infiltration} tone={st.infiltration >= 50 ? "green" : "cyan"} compact />

        <div className="metric-row">
          <span>
            {t("stat.localTrace", {}, locale)} <small className="metric-hint">높으면 망 분리(차단) 발동</small>
          </span>
          <span className="mono">{Math.round(st.localTrace)}%</span>
        </div>
        <ProgressBar value={st.localTrace} tone={st.localTrace >= 45 ? "red" : "amber"} compact />

        <div className="metric-row">
          <span>
            {t("stat.defense", {}, locale)} <small className="metric-hint">침투 저항 · 폭로로 약화</small>
          </span>
          <span className="mono">{Math.round(st.defense)} / 100</span>
        </div>
        <ProgressBar value={st.defense} tone="violet" compact />
      </div>

      <div className="mini-meta">
        <span>
          {t("stat.heistYield", {}, locale)} <strong className="mono">×{def.heistYield.toFixed(1)}</strong>
        </span>
        <span>
          {t("stat.dumpBonus", {}, locale)} <strong className="mono">×{def.dumpBonus.toFixed(1)}</strong>
        </span>
        <span>
          {t("stat.passive", {}, locale)}{" "}
          <strong className="mono">+₵{((st.infiltration / 100) * def.passiveCredits).toFixed(1)}/일</strong>
        </span>
      </div>

      <div className="ops-grid">
        <button
          type="button"
          className={`op-btn tone-cyan ${guideHighlight === "op:breach" ? "is-guide-target" : ""}`}
          disabled={!canBreach}
          onClick={() => onBreach(regionId)}
        >
          <span className="op-name op-name-icon"><OperationIcon op="breach" size={13} />{t(breachOp.nameKey, {}, locale)}</span>
          <span className="op-effect">침투율↑ · 망분리 해제</span>
          <span className="op-cost mono">
            {st.breachCooldownDays > 0
              ? `${st.breachCooldownDays}일 대기`
              : !reachable
                ? t("ui.unreachable", {}, locale)
                : (
                  <span className="inline-cost">
                    ₵{breachOp.costCredits} · <ZeroDayIcon size={10} />{breachOp.costZeroDay}
                  </span>
                )}
          </span>
        </button>

        <button
          type="button"
          className={`op-btn tone-amber ${guideHighlight === "op:heist" ? "is-guide-target" : ""}`}
          disabled={!canHeist}
          onClick={() => onOpenHeist(regionId)}
        >
          <span className="op-name op-name-icon"><OperationIcon op="heist" size={13} />{t("op.heist.name", {}, locale)}</span>
          <span className="op-effect">타이밍 맞춰 자금 탈취</span>
          <span className="op-cost mono">
            {st.heistCooldownDays > 0
              ? `${st.heistCooldownDays}일 대기`
              : st.infiltration < 12
                ? "침투 12% 필요"
                : `무료 · 수익 ×${def.heistYield.toFixed(1)}`}
          </span>
        </button>

        <button
          type="button"
          className="op-btn tone-violet"
          disabled={!canFalseFlag}
          onClick={() => onFalseFlag(regionId)}
        >
          <span className="op-name op-name-icon"><OperationIcon op="false_flag" size={13} />{t(falseFlagOp.nameKey, {}, locale)}</span>
          <span className="op-effect">흔적 위장 · 추적 감소</span>
          <span className="op-cost mono">
            {game.global.falseFlagCooldownDays > 0
              ? `${game.global.falseFlagCooldownDays}일 대기`
              : (
                <span className="inline-cost">
                  ₵{falseFlagOp.costCredits} · <ZeroDayIcon size={10} />{falseFlagOp.costZeroDay}
                </span>
              )}
          </span>
        </button>

        <button
          type="button"
          className="op-btn tone-green"
          disabled={!canDump}
          onClick={() => onDump(regionId)}
        >
          <span className="op-name op-name-icon"><OperationIcon op="dump" size={13} />{t(dumpOp.nameKey, {}, locale)}</span>
          <span className="op-effect">지지↑ · 방어↓ · 체제↓</span>
          <span className="op-cost mono">
            {st.dumpCooldownDays > 0
              ? `${st.dumpCooldownDays}일 대기`
              : st.infiltration < 15
                ? "침투 15% 필요"
                : `₵${dumpOp.costCredits}`}
          </span>
        </button>
      </div>
    </div>
  );
}
