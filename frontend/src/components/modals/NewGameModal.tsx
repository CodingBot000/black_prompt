import { useState } from "react";
import { hackerBackgrounds, type HackerBackgroundId } from "../../data/backgrounds";
import { regions } from "../../data/regions";
import type { LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface NewGameModalProps {
  defaultRegionId: RegionId;
  locale: LocaleCode;
  onStart: (regionId: RegionId, backgroundId: HackerBackgroundId) => void;
  onClose?: () => void;
}

export function NewGameModal({ defaultRegionId, locale, onStart, onClose }: NewGameModalProps) {
  const [backgroundId, setBackgroundId] = useState<HackerBackgroundId>("ghost");
  const [selected, setSelected] = useState<RegionId>(defaultRegionId);

  return (
    <Modal title={t("app.title", {}, locale)} onClose={onClose} wide>
      <p className="modal-lead">{t("app.subtitle", {}, locale)}</p>

      <p className="modal-sub">1. 해커 배경 선택 (플레이 스타일)</p>
      <div className="bg-grid">
        {hackerBackgrounds.map((bg) => (
          <button
            key={bg.id}
            type="button"
            className={`start-region-card ${backgroundId === bg.id ? "is-selected" : ""}`}
            onClick={() => {
              setBackgroundId(bg.id);
              setSelected(bg.defaultRegionId);
            }}
          >
            <span className="role-chip">{bg.tag}</span>
            <strong>{bg.name}</strong>
            <span className="start-region-desc">{bg.summary}</span>
          </button>
        ))}
      </div>

      <p className="modal-sub">2. {t("ui.chooseStartRegion", {}, locale)}</p>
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
        <button type="button" className="primary-cta" onClick={() => onStart(selected, backgroundId)}>
          {t("ui.startSelected", {}, locale)}
        </button>
      </div>
    </Modal>
  );
}
