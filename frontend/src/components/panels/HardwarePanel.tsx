import { hardwareList } from "../../data/hardware";
import { getHardwareCost, getHardwareModifiers } from "../../engine/selectors";
import type { GameState, HardwareKey, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { HardwareIcon } from "../common/GameIcons";
import { ZeroDayIcon } from "../common/ZeroDayIcon";

interface HardwarePanelProps {
  game: GameState;
  locale: LocaleCode;
  onUpgrade: (key: HardwareKey) => void;
}

export function HardwarePanel({ game, locale, onUpgrade }: HardwarePanelProps) {
  const hw = getHardwareModifiers(game);

  return (
    <div className="panel-content">
      {hw.hardwareDiscount > 0 ? (
        <div className="banner-inline is-green">
          동아시아 반도체 벨트 할인 적용 (-{Math.round(hw.hardwareDiscount * 100)}%)
        </div>
      ) : (
        <div className="banner-inline is-muted">
          동아시아 반도체 벨트 35%+ 침투 시 장비 비용 -14% 할인
        </div>
      )}

      <div className="card-list">
        {hardwareList.map((def) => {
          const curLevel = game.hardware[def.key];
          const curSpec = def.levels.find((l) => l.level === curLevel) ?? def.levels[0];
          const nextSpec = def.levels.find((l) => l.level === curLevel + 1);
          const cost = getHardwareCost(game, def.key);
          const canUpgrade =
            Boolean(cost) &&
            game.credits >= (cost?.credits ?? 9999) &&
            game.zeroDay >= (cost?.zeroDay ?? 999);

          return (
            <article key={def.key} className="item-card">
              <div className="item-top">
                <div className="item-title-with-icon">
                  <span className="emblem-box is-hw">
                    <HardwareIcon type={def.key} size={18} />
                  </span>
                  <div>
                    <h4 className="item-title">{t(def.nameKey, {}, locale)}</h4>
                    <div className="level-pips" aria-label={`Level ${curLevel} of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`pip ${n <= curLevel ? "is-filled" : ""}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <span className="vram-badge mono">Lv.{curLevel}</span>
              </div>
              <p className="item-desc">{t(def.descriptionKey, {}, locale)}</p>
              <div className="item-tags">
                <span className="tag-pro">
                  현재: {t(curSpec.effectTextKey, {}, locale)}
                  {nextSpec ? ` → ${t(nextSpec.effectTextKey, {}, locale)}` : ""}
                </span>
                {nextSpec && nextSpec.upkeepAdd > 0 ? (
                  <span className="tag-con">15일마다 유지비 +₵{nextSpec.upkeepAdd}</span>
                ) : null}
              </div>
              <div className="item-foot">
                {cost ? (
                  <button
                    type="button"
                    className="action-btn is-cyan"
                    disabled={!canUpgrade}
                    onClick={() => onUpgrade(def.key)}
                  >
                    {t("ui.upgrade", {}, locale)}{" "}
                    <span className="mono inline-cost">
                      ₵{cost.credits}
                      {cost.zeroDay > 0 ? (
                        <>
                          {" "}· <ZeroDayIcon size={10} />{cost.zeroDay}
                        </>
                      ) : null}
                    </span>
                  </button>
                ) : (
                  <span className="text-muted mono">{t("ui.maxLevel", {}, locale)}</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
