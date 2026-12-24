import { useEffect, useRef, useState } from "react";
import { regionById } from "../../data/regions";
import { estimateHeist } from "../../engine/actionResolver";
import type { GameState, HeistTier, LocaleCode, RegionId } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface HeistModalProps {
  game: GameState;
  regionId: RegionId;
  locale: LocaleCode;
  onExecute: (regionId: RegionId, tier: HeistTier, qualityMult: number, traceMult: number) => void;
  onClose: () => void;
}

const TIERS: { id: HeistTier; tone: string; speed: number; perfectHalf: number; goodHalf: number }[] = [
  { id: "safe", tone: "is-green", speed: 1.05, perfectHalf: 12, goodHalf: 24 },
  { id: "bold", tone: "is-amber", speed: 1.55, perfectHalf: 9, goodHalf: 19 },
  { id: "vault", tone: "is-red", speed: 2.15, perfectHalf: 6.5, goodHalf: 15 },
];

export function HeistModal({ game, regionId, locale, onExecute, onClose }: HeistModalProps) {
  const def = regionById[regionId];
  const [selectedTier, setSelectedTier] = useState<HeistTier | null>(null);
  const [cursor, setCursor] = useState(50);
  const [lockedResult, setLockedResult] = useState<null | { label: string; creditsMult: number; traceMult: number; tone: string }>(null);
  const dirRef = useRef(1);
  const posRef = useRef(10);

  const tierCfg = TIERS.find((x) => x.id === selectedTier) ?? null;

  useEffect(() => {
    if (!tierCfg || lockedResult) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      posRef.current += dirRef.current * dt * 100 * tierCfg.speed;
      if (posRef.current >= 98) {
        posRef.current = 98;
        dirRef.current = -1;
      } else if (posRef.current <= 2) {
        posRef.current = 2;
        dirRef.current = 1;
      }
      setCursor(posRef.current);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [tierCfg, lockedResult]);

  const handleLock = () => {
    if (!tierCfg || !selectedTier || lockedResult) return;
    const dist = Math.abs(posRef.current - 50);
    const result =
      dist <= tierCfg.perfectHalf
        ? { label: "PERFECT! 수익 ×1.45 / 추적 ×0.65", creditsMult: 1.45, traceMult: 0.65, tone: "is-green" }
        : dist <= tierCfg.goodHalf
          ? { label: "GOOD! 수익 ×1.1 / 추적 ×0.9", creditsMult: 1.1, traceMult: 0.9, tone: "is-amber" }
          : { label: "MISS! 경보 발동 (수익 ×0.65 / 추적 ×1.45)", creditsMult: 0.65, traceMult: 1.45, tone: "is-red" };

    setLockedResult(result);
    window.setTimeout(() => {
      onExecute(regionId, selectedTier, result.creditsMult, result.traceMult);
    }, 520);
  };

  return (
    <Modal title={`${t("heist.title", {}, locale)} — ${t(def.nameKey, {}, locale)}`} onClose={onClose} tone="warning">
      {!selectedTier ? (
        <div className="heist-grid">
          {TIERS.map((tier) => {
            const est = estimateHeist(game, regionId, tier.id);
            return (
              <button
                key={tier.id}
                type="button"
                className={`heist-card ${tier.tone}`}
                onClick={() => {
                  posRef.current = 8;
                  dirRef.current = 1;
                  setSelectedTier(tier.id);
                }}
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
      ) : (
        <div className="heist-lock-box">
          <p className="modal-lead">
            <strong>{t(`heist.${selectedTier}`, {}, locale)}</strong> — 중앙 초록 구간에서 탭해 보안을 뚫으세요!
          </p>
          <div className="lock-track">
            <div
              className="lock-zone-good"
              style={{
                left: `${50 - (tierCfg?.goodHalf ?? 18)}%`,
                width: `${(tierCfg?.goodHalf ?? 18) * 2}%`,
              }}
            />
            <div
              className="lock-zone-perfect"
              style={{
                left: `${50 - (tierCfg?.perfectHalf ?? 9)}%`,
                width: `${(tierCfg?.perfectHalf ?? 9) * 2}%`,
              }}
            />
            <div className="lock-cursor" style={{ left: `${cursor}%` }} />
          </div>

          <div className="lock-legend mono">
            <span className="text-green">초록 PERFECT: 수익×1.45 / 추적×0.65</span>
            <span className="text-amber">주황 GOOD: 수익×1.1</span>
            <span className="text-red">바깥 MISS: 수익×0.65 / 경보</span>
          </div>

          {lockedResult ? (
            <div className={`lock-result ${lockedResult.tone}`}>{lockedResult.label}</div>
          ) : (
            <button type="button" className="lock-fire-btn" onClick={handleLock}>
              지금 침투 실행!
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
