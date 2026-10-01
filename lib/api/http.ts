import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

/** Reads `?lang=en|ar` from the request, defaulting to English. */
export function localeFromRequest(request: NextRequest): Locale {
  const lang = request.nextUrl.searchParams.get("lang");
  return isLocale(lang) ? lang : defaultLocale;
}

/** Logs the real error server-side and returns a generic message, so ERPNext internals never reach the browser. */
export function apiError(
  label: string,
  error: unknown,
  publicMessage: string,
  status = 502,
) {
  console.error(`[api] ${label}:`, error);
  return NextResponse.json({ error: publicMessage }, { status });
}

/** Trimmed string value of a multipart/url-encoded form field ("" when missing). */
export function formString(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}
