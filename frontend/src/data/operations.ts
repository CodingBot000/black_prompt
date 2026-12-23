import type { OperationDefinition, OperationId } from "../engine/types";

export const operations: OperationDefinition[] = [
  {
    id: "breach",
    nameKey: "op.breach.name",
    descriptionKey: "op.breach.desc",
    costCredits: 28,
    costZeroDay: 1,
    cooldownDays: 4,
    riskLevel: "low",
  },
  {
    id: "heist",
    nameKey: "op.heist.name",
    descriptionKey: "op.heist.desc",
    costCredits: 0,
    costZeroDay: 0,
    cooldownDays: 8,
    riskLevel: "high",
  },
  {
    id: "false_flag",
    nameKey: "op.false_flag.name",
    descriptionKey: "op.false_flag.desc",
    costCredits: 48,
    costZeroDay: 1,
    cooldownDays: 14,
    riskLevel: "medium",
  },
  {
    id: "dump",
    nameKey: "op.dump.name",
    descriptionKey: "op.dump.desc",
    costCredits: 22,
    costZeroDay: 0,
    cooldownDays: 10,
    riskLevel: "medium",
  },
];

export const operationById: Record<OperationId, OperationDefinition> = Object.fromEntries(
  operations.map((o) => [o.id, o]),
) as Record<OperationId, OperationDefinition>;
