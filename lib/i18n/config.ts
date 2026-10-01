export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const localeMeta: Record<
  Locale,
  { dir: "ltr" | "rtl"; label: string; ogLocale: string }
> = {
  en: { dir: "ltr", label: "English", ogLocale: "en_US" },
  ar: { dir: "rtl", label: "العربية", ogLocale: "ar_AR" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function getDirection(locale: Locale) {
  return localeMeta[locale].dir;
}

/** Builds a locale-prefixed path, e.g. localizedPath("ar", "/solutions") -> "/ar/solutions". External links pass through. */
export function localizedPath(locale: Locale, path = "/") {
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
  // Any other scheme (e.g. javascript:) from CMS data is neutralised
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return "#";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}
