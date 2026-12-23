import { useState } from "react";
import { guideSteps, type GuideStepDefinition } from "../../data/guideSteps";
import type { LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";

interface TempGuideBannerProps {
  step: GuideStepDefinition;
  completedCount: number;
  locale: LocaleCode;
  onOpenFullGuide: () => void;
  onDismiss: () => void;
}

export function TempGuideBanner({
  step,
  completedCount,
  locale,
  onOpenFullGuide,
  onDismiss,
}: TempGuideBannerProps) {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="temp-guide-chip-wrap">
        <button type="button" className="temp-guide-chip" onClick={() => setCollapsed(false)}>
          <span className="mono">{completedCount + 1}/{guideSteps.length}</span> 가이드
        </button>
      </div>
    );
  }

  return (
    <aside className="temp-guide-banner" aria-label={t("guide.bannerLabel", {}, locale)}>
      <div className="temp-guide-top">
        <span className="temp-guide-step mono">
          {step.stepNumber}/{guideSteps.length}
        </span>
        <strong className="temp-guide-title">{t(step.titleKey, {}, locale)}</strong>
        <div className="temp-guide-btns">
          <button type="button" onClick={onOpenFullGuide} aria-label={t("guide.openFull", {}, locale)}>
            ?
          </button>
          <button type="button" onClick={() => setCollapsed(true)} aria-label={t("guide.collapse", {}, locale)}>
            −
          </button>
          <button type="button" onClick={onDismiss} aria-label={t("ui.close", {}, locale)}>
            ✕
          </button>
        </div>
      </div>
      <p className="temp-guide-body">{t(step.bodyKey, {}, locale)}</p>
    </aside>
  );
}
