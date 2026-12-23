import { regionById } from "../../data/regions";
import { estimateHeist } from "../../engine/actionResolver";
import type { GameState, HeistTier, LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface HeistModalProps {
  game: GameState;
  regionId: RegionId;
  locale: LocaleCode;
  onExecute: (regionId: RegionId, tier: HeistTier) => void;
  onClose: () => void;
}

const TIERS: { id: HeistTier; tone: string }[] = [
  { id: "safe", tone: "is-green" },
  { id: "bold", tone: "is-amber" },
  { id: "vault", tone: "is-red" },
];

export function HeistModal({ game, regionId, locale, onExecute, onClose }: HeistModalProps) {
  const def = regionById[regionId];

  return (
    <Modal title={`${t("heist.title", {}, locale)} — ${t(def.nameKey, {}, locale)}`} onClose={onClose} tone="warning">
      <div className="heist-grid">
        {TIERS.map((tier) => {
          const est = estimateHeist(game, regionId, tier.id);
          return (
            <button
              key={tier.id}
              type="button"
              className={`heist-card ${tier.tone}`}
              onClick={() => onExecute(regionId, tier.id)}
            >
              <strong>{t(`heist.${tier.id}`, {}, locale)}</strong>
              <span className="heist-desc">{t(`heist.${tier.id}.desc`, {}, locale)}</span>
              <div className="heist-est mono">
                <span className="text-amber">+₵{est.credits}</span>
                <span className="text-red">추적 +{est.traceAdd}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
