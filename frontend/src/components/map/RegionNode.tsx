import type { CSSProperties } from "react";
import type { LocaleCode, RegionDefinition, RegionRuntimeState } from "../../engine/types";
import { t } from "../../locales/i18n";
import { RoleIcon } from "../common/GameIcons";

interface RegionNodeProps {
  region: RegionDefinition;
  state: RegionRuntimeState;
  selected: boolean;
  reachable: boolean;
  zoom: number;
  locale: LocaleCode;
  onSelect: () => void;
}

export function RegionNode({
  region,
  state,
  selected,
  reachable,
  zoom,
  locale,
  onSelect,
}: RegionNodeProps) {
  const infPct = Math.round(state.infiltration);
  const invScale = Math.max(0.55, Math.min(1.15, 1 / zoom));

  const ringColor = state.lockdown
    ? "var(--accent-red)"
    : state.infiltration >= 50
      ? "var(--accent-green)"
      : state.infiltration >= 10
        ? "var(--accent-cyan)"
        : "rgba(148, 163, 184, 0.45)";

  const style = {
    left: `${region.mapPosition.x}%`,
    top: `${region.mapPosition.y}%`,
    transform: `translate(-50%, -50%) scale(${invScale})`,
    "--ring-pct": `${infPct}%`,
    "--ring-color": ringColor,
  } as CSSProperties;

  return (
    <button
      type="button"
      className={[
        "region-node",
        selected ? "is-selected" : "",
        state.lockdown ? "is-lockdown" : "",
        state.localTrace >= 45 ? "is-alert" : "",
        state.infiltration >= 5 ? "is-active" : "",
        reachable ? "is-reachable" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      aria-label={`${t(region.nameKey, {}, locale)} ${infPct}%`}
    >
      <span className="node-ring">
        <span className={`node-core mono ${infPct === 0 ? "is-zero" : ""}`}>
          <RoleIcon role={region.role} size={11} className="node-role-icon" />
          <span>{infPct}%</span>
        </span>
      </span>
      <span className="node-label">
        <span className="node-role">{t(region.badgeKey, {}, locale)}</span>
        <span className="node-name">{t(region.nameKey, {}, locale)}</span>
      </span>
      {state.lockdown ? <span className="node-flag is-red">{t("ui.lockdown", {}, locale)}</span> : null}
    </button>
  );
}
