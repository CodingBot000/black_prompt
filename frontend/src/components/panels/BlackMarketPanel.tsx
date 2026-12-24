import { models } from "../../data/models";
import { getHardwareModifiers, getModelCost, getVramUsed } from "../../engine/selectors";
import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { ModelCategoryIcon } from "../common/GameIcons";
import { ProgressBar } from "../common/ProgressBar";
import { ZeroDayIcon } from "../common/ZeroDayIcon";

interface BlackMarketPanelProps {
  game: GameState;
  locale: LocaleCode;
  onBuyModel: (modelId: string) => void;
  onToggleEquip: (modelId: string) => void;
  onToggleOverclock: () => void;
}

export function BlackMarketPanel({
  game,
  locale,
  onBuyModel,
  onToggleEquip,
  onToggleOverclock,
}: BlackMarketPanelProps) {
  const hw = getHardwareModifiers(game);
  const used = getVramUsed(game);
  const shadowDiscount = game.regions.eurasia_shadow.infiltration >= 35;

  return (
    <div className="panel-content">
      <div className="vram-box">
        <div className="metric-row">
          <span>
            VRAM(모델 메모리) <strong className="mono">{used} / {hw.effectiveVramMaxGB} GB</strong>
          </span>
          <button
            type="button"
            className={`chip-btn ${game.models.overclockActive ? "is-amber" : ""}`}
            onClick={onToggleOverclock}
          >
            {game.models.overclockActive ? "과부하 +25% ON" : "과부하 +25% OFF"}
          </button>
        </div>
        <ProgressBar
          value={used}
          max={hw.effectiveVramMaxGB}
          tone={game.models.overclockActive ? "amber" : used >= hw.effectiveVramMaxGB ? "red" : "cyan"}
          compact
        />
        <div className="vram-meta">
          {game.models.swapCooldownDays > 0 ? (
            <span className="text-amber">{t("ui.swapCooldown", { days: game.models.swapCooldownDays }, locale)}</span>
          ) : (
            <span className="text-muted">과부하 ON: 15일 유지비 +₵16 · 추적 +25%</span>
          )}
          {shadowDiscount ? (
            <span className="text-green">섀도 루트 -12% 할인 중</span>
          ) : (
            <span className="text-muted">섀도 루트 35%+ 시 -12%</span>
          )}
        </div>
      </div>

      <div className="card-list">
        {models.map((model) => {
          const owned = game.models.ownedModelIds.includes(model.id);
          const equipped = game.models.equippedModelIds.includes(model.id);
          const cost = getModelCost(game, model.id);
          const canBuy =
            !owned &&
            Boolean(cost) &&
            game.credits >= (cost?.credits ?? 9999) &&
            game.zeroDay >= (cost?.zeroDay ?? 999);
          const canEquip =
            owned &&
            !equipped &&
            game.models.swapCooldownDays === 0 &&
            used + model.vramGB <= hw.effectiveVramMaxGB;

          return (
            <article key={model.id} className={`item-card model-card cat-border-${model.category} ${equipped ? "is-equipped" : ""}`}>
              <div className="item-top">
                <div className="item-title-with-icon">
                  <span className={`emblem-box cat-${model.category}`}>
                    <ModelCategoryIcon category={model.category} size={18} />
                  </span>
                  <div>
                    <span className={`cat-chip cat-${model.category}`}>{t(`model.cat.${model.category}`, {}, locale)}</span>
                    <h4 className="item-title mono">{model.name}</h4>
                  </div>
                </div>
                <span className="vram-badge mono">{model.vramGB} GB</span>
              </div>
              <p className="item-desc">{t(model.descriptionKey, {}, locale)}</p>
              <div className="item-tags">
                <span className="tag-pro">+ {t(model.proKey, {}, locale)}</span>
                <span className="tag-con">- {t(model.conKey, {}, locale)}</span>
              </div>
              <div className="item-foot">
                {owned ? (
                  <button
                    type="button"
                    className={`action-btn ${equipped ? "is-outline" : "is-cyan"}`}
                    disabled={!equipped && !canEquip}
                    onClick={() => onToggleEquip(model.id)}
                  >
                    {equipped ? t("ui.unequip", {}, locale) : t("ui.equip", {}, locale)}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="action-btn is-amber"
                    disabled={!canBuy}
                    onClick={() => onBuyModel(model.id)}
                  >
                    {t("ui.buy", {}, locale)}{" "}
                    <span className="mono inline-cost">
                      ₵{cost?.credits}
                      {(cost?.zeroDay ?? 0) > 0 ? (
                        <>
                          {" "}· <ZeroDayIcon size={10} />{cost?.zeroDay}
                        </>
                      ) : null}
                    </span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
