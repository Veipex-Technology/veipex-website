import "server-only";
import { getLocalizedList, erpFileUrl } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";

export type Partner = {
  name: string;
  custom_title: string | null;
  logo: string | null;
  url: string | null;
};

export type PartnerCard = {
  name: string;
  logo: string | null;
  custom_title: string;
};

export async function getPartners(locale: Locale): Promise<PartnerCard[]> {
  try {
    const records = await getLocalizedList<Partner>(
      "Partners",
      locale,
      ["name", "custom_title", "logo", "url"],
      { limit: 0, orderBy: "modified desc" },
      { tags: ["partners"] },
    );

    return records.map((partner) => ({
      name: partner.name,
      logo: erpFileUrl(partner.logo),
      custom_title: partner.custom_title || "",
    }));
  } catch {
    return [];
  }
}
