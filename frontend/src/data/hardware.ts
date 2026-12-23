import type { HardwareDefinition, HardwareKey } from "../engine/types";

export const hardwareList: HardwareDefinition[] = [
  {
    key: "vram",
    nameKey: "hardware.vram.name",
    descriptionKey: "hardware.vram.desc",
    unit: "GB",
    levels: [
      { level: 1, costCredits: 0, costZeroDay: 0, upkeepAdd: 0, value: 8, effectTextKey: "hardware.vram.l1" },
      { level: 2, costCredits: 140, costZeroDay: 0, upkeepAdd: 10, value: 16, effectTextKey: "hardware.vram.l2" },
      { level: 3, costCredits: 260, costZeroDay: 2, upkeepAdd: 18, value: 24, effectTextKey: "hardware.vram.l3" },
      { level: 4, costCredits: 460, costZeroDay: 4, upkeepAdd: 28, value: 48, effectTextKey: "hardware.vram.l4" },
      { level: 5, costCredits: 760, costZeroDay: 7, upkeepAdd: 42, value: 80, effectTextKey: "hardware.vram.l5" },
    ],
  },
  {
    key: "proxy",
    nameKey: "hardware.proxy.name",
    descriptionKey: "hardware.proxy.desc",
    unit: "%",
    levels: [
      { level: 1, costCredits: 0, costZeroDay: 0, upkeepAdd: 0, value: 0, effectTextKey: "hardware.proxy.l1" },
      { level: 2, costCredits: 110, costZeroDay: 1, upkeepAdd: 8, value: 15, effectTextKey: "hardware.proxy.l2" },
      { level: 3, costCredits: 220, costZeroDay: 2, upkeepAdd: 14, value: 28, effectTextKey: "hardware.proxy.l3" },
      { level: 4, costCredits: 390, costZeroDay: 4, upkeepAdd: 22, value: 40, effectTextKey: "hardware.proxy.l4" },
      { level: 5, costCredits: 620, costZeroDay: 6, upkeepAdd: 30, value: 52, effectTextKey: "hardware.proxy.l5" },
    ],
  },
  {
    key: "bandwidth",
    nameKey: "hardware.bandwidth.name",
    descriptionKey: "hardware.bandwidth.desc",
    unit: "Gbps",
    levels: [
      { level: 1, costCredits: 0, costZeroDay: 0, upkeepAdd: 0, value: 1, effectTextKey: "hardware.bandwidth.l1" },
      { level: 2, costCredits: 120, costZeroDay: 0, upkeepAdd: 8, value: 10, effectTextKey: "hardware.bandwidth.l2" },
      { level: 3, costCredits: 240, costZeroDay: 2, upkeepAdd: 15, value: 25, effectTextKey: "hardware.bandwidth.l3" },
      { level: 4, costCredits: 420, costZeroDay: 4, upkeepAdd: 24, value: 50, effectTextKey: "hardware.bandwidth.l4" },
      { level: 5, costCredits: 680, costZeroDay: 6, upkeepAdd: 34, value: 100, effectTextKey: "hardware.bandwidth.l5" },
    ],
  },
  {
    key: "cooling",
    nameKey: "hardware.cooling.name",
    descriptionKey: "hardware.cooling.desc",
    unit: "%",
    levels: [
      { level: 1, costCredits: 0, costZeroDay: 0, upkeepAdd: 0, value: 0, effectTextKey: "hardware.cooling.l1" },
      { level: 2, costCredits: 100, costZeroDay: 0, upkeepAdd: 0, value: 12, effectTextKey: "hardware.cooling.l2" },
      { level: 3, costCredits: 200, costZeroDay: 1, upkeepAdd: 0, value: 24, effectTextKey: "hardware.cooling.l3" },
      { level: 4, costCredits: 340, costZeroDay: 3, upkeepAdd: 0, value: 36, effectTextKey: "hardware.cooling.l4" },
      { level: 5, costCredits: 540, costZeroDay: 5, upkeepAdd: 0, value: 48, effectTextKey: "hardware.cooling.l5" },
    ],
  },
];

export const hardwareByKey: Record<HardwareKey, HardwareDefinition> = Object.fromEntries(
  hardwareList.map((h) => [h.key, h]),
) as Record<HardwareKey, HardwareDefinition>;
