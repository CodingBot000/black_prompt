import type { GameState, SideTab } from "../engine/types";

export const TEMP_GUIDE_ENABLED = true;

export type GuideHighlightTarget =
  | "tab:node"
  | "tab:market"
  | "tab:hardware"
  | "op:breach"
  | "op:heist"
  | "op:dump"
  | "map:bubble"
  | null;

export interface GuideStepContext {
  game: GameState;
  hasSelectedNode: boolean;
  hasClaimedBubble: boolean;
  hasBreached: boolean;
}

export interface GuideStepDefinition {
  id: string;
  stepNumber: number;
  titleKey: string;
  bodyKey: string;
  highlight: GuideHighlightTarget;
  recommendedTab?: SideTab;
  isComplete: (ctx: GuideStepContext) => boolean;
}

export const guideSteps: GuideStepDefinition[] = [
  {
    id: "inspect_node",
    stepNumber: 1,
    titleKey: "guide.step1.title",
    bodyKey: "guide.step1.body",
    highlight: "tab:node",
    recommendedTab: "node",
    isComplete: (ctx) => ctx.hasSelectedNode,
  },
  {
    id: "claim_bubble",
    stepNumber: 2,
    titleKey: "guide.step2.title",
    bodyKey: "guide.step2.body",
    highlight: "map:bubble",
    isComplete: (ctx) => ctx.hasClaimedBubble,
  },
  {
    id: "breach_node",
    stepNumber: 3,
    titleKey: "guide.step3.title",
    bodyKey: "guide.step3.body",
    highlight: "op:breach",
    recommendedTab: "node",
    isComplete: (ctx) => ctx.hasBreached,
  },
  {
    id: "run_heist",
    stepNumber: 4,
    titleKey: "guide.step4.title",
    bodyKey: "guide.step4.body",
    highlight: "op:heist",
    recommendedTab: "node",
    isComplete: (ctx) => ctx.game.global.totalHeists >= 1,
  },
  {
    id: "buy_model",
    stepNumber: 5,
    titleKey: "guide.step5.title",
    bodyKey: "guide.step5.body",
    highlight: "tab:market",
    recommendedTab: "market",
    isComplete: (ctx) => ctx.game.models.ownedModelIds.length >= 1,
  },
  {
    id: "upgrade_or_dump",
    stepNumber: 6,
    titleKey: "guide.step6.title",
    bodyKey: "guide.step6.body",
    highlight: "tab:hardware",
    recommendedTab: "hardware",
    isComplete: (ctx) =>
      ctx.game.global.totalDumps >= 1 ||
      ctx.game.hardware.vram >= 2 ||
      ctx.game.hardware.proxy >= 2 ||
      ctx.game.hardware.bandwidth >= 2 ||
      ctx.game.hardware.cooling >= 2,
  },
];

export function getActiveGuideStepIndex(ctx: GuideStepContext): number {
  const idx = guideSteps.findIndex((step) => !step.isComplete(ctx));
  return idx; // -1 when all complete
}
