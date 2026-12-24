import type { LocaleCode } from "../../engine/types";
import { t } from "../../locales/i18n";
import { Modal } from "../common/Modal";

interface GuideModalProps {
  locale: LocaleCode;
  showGuideBanner: boolean;
  onToggleGuideBanner: () => void;
  onClose: () => void;
}

export function GuideModal({ locale, showGuideBanner, onToggleGuideBanner, onClose }: GuideModalProps) {
  return (
    <Modal title={t("guide.modal.title", {}, locale)} onClose={onClose} wide>
      <div className="guide-section">
        <h3>1. 상단 HUD 숫자 읽는 법</h3>
        <ul className="guide-list">
          <li><strong className="text-amber">₵ 자금</strong>: 생존비 결제, 장비 업그레이드, AI 모델 다운로드에 씁니다.</li>
          <li><strong>D-15 -30 (유지비)</strong>: 15일마다 차감되는 은신처/전력 비용입니다. <strong>2회 연속 미납하면 패배!</strong></li>
          <li><strong className="text-cyan">Zero Day (방패 아이콘)</strong>: 취약점 자원입니다. 거점 침투, 가짜 귀속, 고급 AI 모델 해금에 필요합니다.</li>
          <li><strong className="text-red">추적 %</strong>: 100%가 되면 역추적으로 체포됩니다. 높아지면 망 분리(락다운)가 발동됩니다.</li>
          <li><strong className="text-green">시민 지지 %</strong>: 대규모 폭로로 올립니다. 높을수록 방어가 약해지고 해방 엔딩이 열립니다.</li>
          <li><strong>VRAM</strong>: 블랙마켓 오픈소스 AI 모델을 동시에 올릴 수 있는 메모리 용량입니다.</li>
        </ul>
      </div>

      <div className="guide-section">
        <h3>2. 4대 핵심 작전</h3>
        <ul className="guide-list">
          <li><strong>거점 침투</strong>: 인접한 다음 권역에 브리지를 연결하고 침투율을 올립니다.</li>
          <li><strong>자금 탈취 (Heist)</strong>: 안전/과감/금고 털기 중 선택해 돈을 법니다. <strong>금융망</strong>이 수익 최고!</li>
          <li><strong>가짜 귀속</strong>: 흔적을 다른 카르텔로 돌려 추적을 크게 낮춥니다. <strong>섀도 루트</strong>에서 효율↑</li>
          <li><strong>대규모 폭로</strong>: 권력층 비리를 유출해 시민 지지↑, 방어↓, 체제 안정↓. <strong>EU 규제</strong>가 효율 최고!</li>
        </ul>
      </div>

      <div className="guide-section">
        <h3>3. 추천 오픈소스 AI 모델 루트</h3>
        <ul className="guide-list">
          <li><strong>초반 (VRAM 8GB)</strong>: <code>Shadow-7B</code>(6GB)로 추적을 억제하면서 버블을 회수해 자금 확보</li>
          <li><strong>중반 (VRAM 16~24GB)</strong>: <code>PacketHound-12B</code>(버블 파밍) + <code>GhostMail-14B</code>(자동 확산) 조합</li>
          <li><strong>후반 (약탈 빌드)</strong>: <code>BankBreaker-32B</code>로 금고 털기 → 체제 안정 25% 이하 목표</li>
          <li><strong>후반 (해방 빌드)</strong>: <code>EchoChamber-24B</code>로 대규모 폭로 연타 → 시민 지지 75%+ 목표</li>
        </ul>
      </div>

      <div className="guide-section">
        <h3>4. 승리 / 패배 조건</h3>
        <ul className="guide-list">
          <li><strong className="text-green">승리 · 체제 전복</strong>: 체제 안정 ≤25%, 4권역 45%+, 한탕 3회+</li>
          <li><strong className="text-green">승리 · 시민 해방</strong>: 시민 지지 ≥75%, 5권역 55%+, 폭로 3회+</li>
          <li><strong className="text-green">승리 · 그림자 통제</strong>: 6권역 50%+, 추적 ≤40%, 60일+</li>
          <li><strong className="text-red">패배</strong>: 추적 100%(체포) / 유지비 2회 연속 미납(파산) / 전 노드 3% 미만 지속(소거)</li>
        </ul>
      </div>

      <div className="modal-actions">
        <button type="button" onClick={onToggleGuideBanner}>
          {t("guide.bannerToggle", {}, locale)}: {showGuideBanner ? "ON" : "OFF"}
        </button>
        <button type="button" className="primary-cta" onClick={onClose}>
          {t("ui.close", {}, locale)}
        </button>
      </div>
    </Modal>
  );
}
