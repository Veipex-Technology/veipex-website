import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";

export interface ERPTeamMember {
  name: string;
  member_name: string;
  role_of_member?: string;
  member_image?: string;
  display_order?: number;
  department?: string; // <-- add
}

export type OurTeamResult = {
  members: ERPTeamMember[];
  error: boolean;
};

export async function getOurTeamMembers(
  locale: Locale,
): Promise<OurTeamResult> {
  if (!isErpConfigured()) return { members: [], error: false };

  try {
    const records = await getLocalizedList<ERPTeamMember>(
      "Veipex Team Member",
      locale,
      [
        "name",
        "member_name",
        "role_of_member",
        "member_image",
        "department",
        "display_order",
      ],
      { limit: 200, orderBy: "display_order asc, creation asc" },
      { tags: ["team"] },
    );

    return { members: records, error: false };
  } catch {
    return { members: [], error: true };
  }
}

export function resolveMemberImageUrl(path?: string): string | null {
  const value = path?.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;

  const base = (
    process.env.ERPNEXT_IMAGE_URL ||
    process.env.ERPNEXT_URL ||
    ""
  ).replace(/\/$/, "");
  if (!base) return null;
  return `${base}${value.startsWith("/") ? "" : "/"}${value}`;
}
