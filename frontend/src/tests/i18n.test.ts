import { describe, expect, it } from "vitest";
import { models } from "../data/models";
import { regions } from "../data/regions";
import { t } from "../locales/i18n";
import { ko } from "../locales/ko";

describe("i18n", () => {
  it("resolves all region and model locale keys in Korean", () => {
    for (const region of regions) {
      expect(region.nameKey in ko).toBe(true);
      expect(region.descriptionKey in ko).toBe(true);
      expect(region.badgeKey in ko).toBe(true);
    }
    for (const model of models) {
      expect(model.descriptionKey in ko).toBe(true);
      expect(model.proKey in ko).toBe(true);
      expect(model.conKey in ko).toBe(true);
    }
  });

  it("interpolates variables and falls back to ko", () => {
    expect(t("log.upkeep.paid.body", { amount: 40 }, "en")).toContain("40");
  });
});
