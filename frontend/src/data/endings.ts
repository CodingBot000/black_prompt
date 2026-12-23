import type { EndingDefinition, EndingId } from "../engine/types";

export const endings: EndingDefinition[] = [
  {
    id: "collapse_victory",
    type: "victory",
    titleKey: "ending.collapse.title",
    bodyKey: "ending.collapse.body",
  },
  {
    id: "liberation_victory",
    type: "victory",
    titleKey: "ending.liberation.title",
    bodyKey: "ending.liberation.body",
  },
  {
    id: "ghost_victory",
    type: "victory",
    titleKey: "ending.ghost.title",
    bodyKey: "ending.ghost.body",
  },
  {
    id: "arrested_loss",
    type: "defeat",
    titleKey: "ending.arrested.title",
    bodyKey: "ending.arrested.body",
  },
  {
    id: "bankrupt_loss",
    type: "defeat",
    titleKey: "ending.bankrupt.title",
    bodyKey: "ending.bankrupt.body",
  },
  {
    id: "eradicated_loss",
    type: "defeat",
    titleKey: "ending.eradicated.title",
    bodyKey: "ending.eradicated.body",
  },
];

export const endingById: Record<EndingId, EndingDefinition> = Object.fromEntries(
  endings.map((e) => [e.id, e]),
) as Record<EndingId, EndingDefinition>;
