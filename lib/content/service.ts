import "server-only";
import { isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import {
  fallbackHome,
  fallbackSiteSettings,
  fallbackSolutions,
} from "./fallback";
import type { HomeContent, MenuNode, SiteSettings, Solution } from "./types";
import { getProductMenuFromErp } from "@/lib/data/products";
import { getTechnologyMenuFromErp } from "@/lib/data/technology";
import { getServiceMenuFromErp } from "@/lib/data/services";
import {
  fallbackProductMenu,
  fallbackServiceMenu,
  fallbackTechnologyMenu,
} from "./fallback-menus";

/**
 * Runs an ERPNext fetcher (from lib/data) and serves placeholder content if it's
 * not wired yet (`undefined`), ERPNext isn't configured, or the request fails.
 */
async function fromErp<T>(
  label: string,
  fetcher: (() => Promise<T | undefined>) | undefined,
  fallback: () => T,
): Promise<T> {
  if (!fetcher || !isErpConfigured()) return fallback();
  try {
    return (await fetcher()) ?? fallback();
  } catch (error) {
    console.error(
      `[content] ${label} could not be loaded from ERPNext; serving fallback.`,
      error,
    );
    return fallback();
  }
}

// Fetchers are `undefined` until the website DocTypes exist; then pass e.g. () => getSolutionsFromErp(locale)
export const getSiteSettings = (locale: Locale) =>
  fromErp<SiteSettings>("siteSettings", undefined, () => fallbackSiteSettings);

export const getHomeContent = (locale: Locale) =>
  fromErp<HomeContent>("home", undefined, () => fallbackHome[locale]);

export const getSolutions = (locale: Locale) =>
  fromErp<Solution[]>("solutions", undefined, () => fallbackSolutions[locale]);

/** Product Category → Item → Sub-Item tree for the mega-menu and footer. */
export const getProductMenu = (locale: Locale) =>
  fromErp<MenuNode[]>(
    "productMenu",
    () => getProductMenuFromErp(locale),
    () => fallbackProductMenu(locale),
  );

export const getTechnologyMenu = (locale: Locale) =>
  fromErp<MenuNode[]>(
    "technologyMenu",
    async () => {
      const menu = await getTechnologyMenuFromErp(locale);
      return menu.length > 0 ? menu : undefined;
    },
    () => fallbackTechnologyMenu(locale),
  );

export const getServiceMenu = (locale: Locale) =>
  fromErp<MenuNode[]>(
    "serviceMenu",
    async () => {
      const menu = await getServiceMenuFromErp(locale);
      return menu.length > 0 ? menu : undefined;
    },
    () => fallbackServiceMenu(locale),
  );
