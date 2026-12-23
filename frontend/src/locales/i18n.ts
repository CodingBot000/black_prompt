import { en } from "./en";
import { ko } from "./ko";
import type { LocaleCode } from "../engine/types";

export function t(
  key: string,
  vars?: Record<string, string | number>,
  locale: LocaleCode = "ko",
): string {
  const dict: Record<string, string> = locale === "en" ? { ...ko, ...en } : ko;
  const template = dict[key] ?? (ko as Record<string, string>)[key] ?? `[${key}]`;
  if (!vars) return template;

  return template.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => {
    const val = vars[name];
    if (val === undefined) return "";
    if (typeof val === "string" && (val in ko || val in en)) {
      return dict[val] ?? (ko as Record<string, string>)[val] ?? val;
    }
    return String(val);
  });
}
