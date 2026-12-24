import type { SideTab } from "../engine/types";

export type TutorialHighlight =
  | "hud:stats"
  | "map:node"
  | "map:bubble"
  | "op:breach"
  | "op:heist"
  | "tab:market"
  | "tab:hardware"
  | "op:dump"
  | null;

export interface TutorialStep {
  id: string;
  number: number;
  title: string;
  goal: string;
  why: string;
  how: string[];
  watch: string;
  highlight: TutorialHighlight;
  recommendedTab?: SideTab;
  requiresActionLabel?: string;
}

export const tutorialSteps: TutorialStep[] = [
  {
    id: "welcome",
    number: 1,
    title: "이 게임이 뭔가요? (10초 요약)",
    goal: "아래 설명을 읽고 [다음]을 누르세요.",
    why: "당신은 AI 카르텔에 맞서는 지하 해커입니다. 살아남기 위해 돈을 훔쳐 장비를 키우고, 결국 권력층의 통제망을 무너뜨려야 합니다.",
    how: [
      "① 상단 노란색 [₵ 자금]은 내가 가진 돈입니다.",
      "② [D-15 -26]은 15일 뒤 빠져나갈 월세/전기세입니다. 2번 못 내면 파산!",
      "③ 빨간색 [추적 %]는 경찰/AI가 날 찾아온 정도입니다. 100%가 되면 체포됩니다.",
    ],
    watch: "상단 숫자바의 ₵ · D-15 · 추적% · VRAM 네 가지만 기억하면 절반은 이해한 겁니다!",
    highlight: "hud:stats",
  },
  {
    id: "select_node",
    number: 2,
    title: "지도에서 내 거점 지역 눌러보기",
    goal: "지도 위 숫자가 적힌 동그라미(시작 지역)를 한 번 탭하세요.",
    why: "지도의 각 동그라미는 전 세계 디지털 거점입니다. 각 지역마다 돈이 잘 털리는 곳(금융), 폭로가 잘 먹히는 곳(여론), 감시가 약한 곳(섀도)이 다릅니다.",
    how: [
      "① 지도 위 빛나는 테두리 동그라미를 탭하세요.",
      "② 모바일 세로 화면은 아래쪽 [노드] 탭에 정보가 뜹니다.",
      "③ 모바일 가로 화면은 오른쪽 서랍이 자동으로 열립니다.",
    ],
    watch: "침투%(내가 장악한 비율), 지역 추적%(여기서 얼마나 들켰는지), 방어력을 확인하세요.",
    highlight: "map:node",
    recommendedTab: "node",
    requiresActionLabel: "지도 위 동그라미 탭하기",
  },
  {
    id: "claim_bubble",
    number: 3,
    title: "버블 눌러서 공짜 돈 줍기!",
    goal: "지도에 방금 나타난 노란색 [₵50] 버블을 탭하세요.",
    why: "가만히 있어도 내 거점에서 가끔 돈(₵)이나 Zero Day(하늘색 방패) 버블이 뜹니다. 놓치면 사라지니 보일 때마다 바로 눌러야 초반 생존이 쉽습니다!",
    how: [
      "① [지도 보기(접기)]를 눌러 지도가 잘 보이게 해도 됩니다.",
      "② 지도 위 반짝이는 노란색 [₵50] 동그라미를 톡 탭하세요.",
      "③ 테두리가 다 줄어들기 전에 누르면 즉시 자금이 들어옵니다!",
    ],
    watch: "상단의 노란색 [₵ 자금] 숫자가 +50 늘어나는 걸 확인하세요.",
    highlight: "map:bubble",
    requiresActionLabel: "노란색 ₵ 버블 탭하기",
  },
  {
    id: "breach",
    number: 4,
    title: "옆 지역으로 퍼뜨리기 (거점 침투)",
    goal: "[노드] 탭에서 파란색 [거점 침투] 버튼을 눌러보세요.",
    why: "한 지역에만 머물면 들어오는 돈이 너무 적습니다. 연결선으로 이어진 옆 지역을 뚫어야 매일 자동으로 들어오는 돈과 한탕 수익이 커집니다.",
    how: [
      "① 아래(또는 오른쪽) [노드] 탭을 열어두세요.",
      "② 파란색 [거점 침투] 버튼(비용 ₵28 · 1D)을 탭하세요.",
      "③ 뚫고 나면 지도 위 케이블을 따라 파란 패킷이 흐르기 시작합니다!",
    ],
    watch: "선택한 지역의 [침투 %]가 크게 올라가고 연결된 선이 밝아집니다.",
    highlight: "op:breach",
    recommendedTab: "node",
    requiresActionLabel: "[거점 침투] 버튼 누르기",
  },
  {
    id: "heist",
    number: 5,
    title: "돈 털기 (자금 탈취 / Heist)",
    goal: "[자금 탈취] 버튼을 누르고 [안전 인출]을 실행하세요.",
    why: "D-15 유지비 납부일이 오기 전에 돈을 확보해야 파산을 피합니다. 큰돈을 노릴수록 추적%가 확 오르니 초반에는 [안전 인출]이 유리합니다.",
    how: [
      "① [노드] 탭의 노란색 [자금 탈취] 버튼을 누르세요.",
      "② 팝업에서 [안전 인출] / [과감한 탈취] / [금고 털기] 중 하나를 고릅니다.",
      "③ 지금은 연습이니 맨 위 [안전 인출]을 눌러보세요!",
    ],
    watch: "돈(₵)이 확 늘어나고, 대신 추적%가 조금 올라가는 '리스크와 보상'을 체감하세요.",
    highlight: "op:heist",
    recommendedTab: "node",
    requiresActionLabel: "[자금 탈취] 실행하기",
  },
  {
    id: "blackmarket",
    number: 6,
    title: "블랙마켓에서 오픈소스 AI 모델 사기",
    goal: "[블랙마켓] 탭을 열어 [Shadow-7B]를 다운로드하세요.",
    why: "이 게임의 진짜 무기! 오픈소스 AI 모델을 다운받아 내 컴퓨터 메모리(VRAM)에 장착하면 은닉, 확산, 돈벌이 능력이 확 달라집니다.",
    how: [
      "① [블랙마켓] 탭을 탭하세요 (아래 버튼으로 바로 이동 가능).",
      "② 맨 위 [Shadow-7B (6GB)] 카드의 노란색 [다운로드 ₵65] 버튼을 누르세요.",
      "③ VRAM(8GB) 안에 들어가면 다운로드 즉시 자동 장착됩니다!",
    ],
    watch: "상단 VRAM 게이지가 0/8 → 6/8로 바뀌고, 앞으로 추적 상승량이 25% 줄어듭니다.",
    highlight: "tab:market",
    recommendedTab: "market",
    requiresActionLabel: "AI 모델 1개 다운로드",
  },
  {
    id: "hardware",
    number: 7,
    title: "장비 업그레이드 (더 큰 AI 올리기)",
    goal: "[장비] 탭을 눌러 어떤 업그레이드가 있는지 살펴보세요.",
    why: "기본 VRAM이 8GB뿐이라 비싼 AI 모델(16~32GB)을 올리려면 돈 벌어 장비를 키워야 합니다. 대신 장비가 커질수록 유지비도 늘어나니 주의하세요!",
    how: [
      "① [VRAM 클러스터]: 더 많은/더 큰 AI 모델을 동시에 장착합니다.",
      "② [프록시]: 추적 상승을 막아 들키지 않게 숨겨줍니다.",
      "③ [대역폭]: 자동 확산 속도↑ + 작전 쿨다운↓",
      "④ [전력/냉각]: 매달 나가는 유지비를 줄여줍니다.",
    ],
    watch: "여유 돈(₵)이 생기면 VRAM과 프록시부터 먼저 올리는 걸 추천합니다!",
    highlight: "tab:hardware",
    recommendedTab: "hardware",
  },
  {
    id: "finish",
    number: 8,
    title: "이제 승리 방법을 알면 끝! (준비 완료)",
    goal: "이 설명을 읽고 [실전 시작!]을 누르면 자유 플레이가 시작됩니다.",
    why: "당신만의 방식으로 권력층을 무너뜨리세요. 세 가지 승리 방법이 있습니다.",
    how: [
      "① [체제 전복]: 금고 털기 & 폭로로 체제 안정 ≤25%, 4권역 45%+ 장악",
      "② [시민 해방]: [대규모 폭로]로 시민 지지 ≥75%, 5권역 55%+ 장악",
      "③ [그림자 통제]: 추적 ≤40% 유지하며 6권역 50%+ 조용히 장악 (60일+)",
    ],
    watch: "언제든 상단 오른쪽 [☰ 메뉴] → [처음부터 튜토리얼 다시 보기] / [상세 플레이 가이드]로 돌아올 수 있습니다!",
    highlight: null,
  },
];
