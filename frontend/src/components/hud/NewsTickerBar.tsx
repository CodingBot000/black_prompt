import type { GameState, LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";

interface NewsTickerBarProps {
  game: GameState;
  locale: LocaleCode;
}

const FLAVOR_HEADLINES = [
  "메가 AI 카르텔, 개인 데이터 배급료 12% 인상 발표",
  "지하 네트워크에서 익명 해킹 조직 'Black Prompt' 신호 포착",
  "소버린 보안국: 이상 트래픽 급증 권역에 자동 감사 예고",
  "시민 커뮤니티, 알고리즘 신용등급 조작 의혹 확산",
  "블랙마켓에 미확인 오픈소스 추론 모델 조각 유출",
];

export function NewsTickerBar({ game, locale }: NewsTickerBarProps) {
  const latest = game.eventLog[0];
  const latestText = latest
    ? `${t(latest.titleKey, latest.variables, locale)} — ${t(latest.bodyKey, latest.variables, locale)}`
    : null;
  const flavor = FLAVOR_HEADLINES[game.calendar.dayIndex % FLAVOR_HEADLINES.length];
  const text = latestText ?? flavor;

  return (
    <div className={`news-ticker ${game.global.allianceLevel >= 2 ? "is-urgent" : ""}`} aria-live="polite">
      <span className="ticker-tag">속보</span>
      <span className="ticker-text">{text}</span>
    </div>
  );
}
