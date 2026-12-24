import type { RegionId } from "../engine/types";

export type HackerBackgroundId = "ghost" | "raider" | "activist";

export interface HackerBackground {
  id: HackerBackgroundId;
  name: string;
  tag: string;
  summary: string;
  bonusCredits: number;
  bonusZeroDay: number;
  bonusLegitimacy: number;
  starterModelId?: string;
  defaultRegionId: RegionId;
}

export const hackerBackgrounds: HackerBackground[] = [
  {
    id: "ghost",
    name: "은닉가",
    tag: "저추적",
    summary: "Shadow-7B(추적 상승 -25%) 기본 장착으로 시작. 들키지 않고 조용히 퍼뜨리는 플레이.",
    bonusCredits: 0,
    bonusZeroDay: 1,
    bonusLegitimacy: 0,
    starterModelId: "shadow_7b",
    defaultRegionId: "eurasia_shadow",
  },
  {
    id: "raider",
    name: "금고 사냥꾼",
    tag: "고수익",
    summary: "시작 자금 +₵85로 출발. 초반부터 금융망 약탈과 빠른 장비 확장에 유리.",
    bonusCredits: 85,
    bonusZeroDay: 0,
    bonusLegitimacy: -4,
    defaultRegionId: "gulf_finnet",
  },
  {
    id: "activist",
    name: "선동가",
    tag: "여론전",
    summary: "시민 지지 +18%, 0-Day +2로 시작. 대규모 폭로로 체제를 흔드는 플레이.",
    bonusCredits: 25,
    bonusZeroDay: 2,
    bonusLegitimacy: 18,
    defaultRegionId: "in_datacommons",
  },
];
