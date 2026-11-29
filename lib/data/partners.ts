import "server-only";
import { getLocalizedList, erpFileUrl } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";

/**
 * Veipex-Partner Category DocType
 */
export type PartnerCategory = {
  name: string;
  partner_category: string | null;
  description: string | null;
};

/**
 * Partners DocType
 */
export type Partner = {
  name: string;
  custom_title: string | null;
  assigned_to_category: string | null;
  logo: string | null;
  url: string | null;
};

/**
 * Partner category displayed on the website
 */
export type PartnerCategoryCard = {
  name: string;
  partner_category: string;
  description: string;
};

/**
 * Partner displayed on the website
 */
export type PartnerCard = {
  name: string;
  custom_title: string;
  assigned_to_category: string;
  logo: string | null;
  url: string | null;
};

/**
 * Get all partner categories
 */
export async function getPartnerCategories(
  locale: Locale,
): Promise<PartnerCategoryCard[]> {
  try {
    const records = await getLocalizedList<PartnerCategory>(
      "Veipex-Partner Category",
      locale,
      ["name", "partner_category", "description"],
      { limit: 0, orderBy: "modified desc" },
      { tags: ["partner-categories"] },
    );

    return records.map((category) => ({
      name: category.name,
      partner_category: category.partner_category || "",
      description: category.description || "",
    }));
  } catch {
    return [];
  }
}

/**
 * Get all partners
 */
export async function getPartners(locale: Locale): Promise<PartnerCard[]> {
  try {
    const records = await getLocalizedList<Partner>(
      "Partners",
      locale,
      ["name", "custom_title", "assigned_to_category", "logo", "url"],
      { limit: 0, orderBy: "modified desc" },
      { tags: ["partners"] },
    );

    return records.map((partner) => ({
      name: partner.name,
      custom_title: partner.custom_title || "",
      assigned_to_category: partner.assigned_to_category || "",
      logo: erpFileUrl(partner.logo),
      url: partner.url || null,
    }));
  } catch {
    return [];
  }
}
