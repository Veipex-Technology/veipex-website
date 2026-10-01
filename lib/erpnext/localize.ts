import type { Locale } from "@/lib/i18n/config";

/** Arabic variants live next to the English field with this suffix, e.g. `title` / `title_ar`. */
export const AR_SUFFIX = "_ar";

/**
 * Collapses `<field>` / `<field>_ar` pairs into `<field>` for the given locale.
 * Arabic falls back to English when the `_ar` value is empty; `_ar` keys are dropped.
 */
export function localizeDoc(
  doc: Record<string, unknown>,
  locale: Locale,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(doc)) {
    if (key.endsWith(AR_SUFFIX)) continue;
    const ar = doc[`${key}${AR_SUFFIX}`];
    out[key] =
      locale === "ar" && typeof ar === "string" && ar.trim() !== ""
        ? ar
        : value;
  }
  return out;
}
