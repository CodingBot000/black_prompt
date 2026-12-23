import { useState } from "react";
import { regions } from "../../data/regions";
import type { LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface NewGameModalProps {
  defaultRegionId: RegionId;
  locale: LocaleCode;
  onStart: (regionId: RegionId) => void;
  onClose?: () => void;
}

export function NewGameModal({ defaultRegionId, locale, onStart, onClose }: NewGameModalProps) {
  const [selected, setSelected] = useState<RegionId>(defaultRegionId);

  return (
    <Modal title={t("app.title", {}, locale)} onClose={onClose} wide>
      <p className="modal-lead">{t("app.subtitle", {}, locale)}</p>
      <p className="modal-sub">{t("ui.chooseStartRegion", {}, locale)}</p>

      <div className="start-region-grid">
        {regions.slice(0, 6).map((region) => (
          <button
            key={region.id}
            type="button"
            className={`start-region-card ${selected === region.id ? "is-selected" : ""}`}
            onClick={() => setSelected(region.id)}
          >
            <span className="role-chip">{t(region.badgeKey, {}, locale)}</span>
            <strong>{t(region.nameKey, {}, locale)}</strong>
            <span className="start-region-desc">{t(region.descriptionKey, {}, locale)}</span>
          </button>
        ))}
      </div>

      <div className="modal-actions">
        <button type="button" className="primary-cta" onClick={() => onStart(selected)}>
          {t("ui.startSelected", {}, locale)}
        </button>
      </div>
    </Modal>
  );
}
