import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { TeamMember } from "@/lib/content/types";

// Change this to the exact name of your DocType in ERPNext
const TEAM_DOCTYPE = "Veipex Team Member";

type ERPTeamMember = {
  name: string;
  member_name?: string;
  role_of_member?: string;
  department?: string;
  member_image?: string;
  display_order?: number;
};

const fallbackTeam: Record<Locale, TeamMember[]> = {
  en: [
    {
      name: "Tariq Al-Mansoor",
      role: "Managing Director",
      bio: "20+ years driving regional enterprise technology growth and vendor alliances.",
      icon: "building",
    },
    {
      name: "Sara Al-Hashimi",
      role: "Head of Cybersecurity Solutions",
      bio: "Certified zero-trust architect advising enterprise CISOs across the GCC.",
      icon: "shield",
    },
    {
      name: "Marcus Vance",
      role: "Director of Unified Communications",
      bio: "VoIP and telecommunications specialist with extensive regional carrier experience.",
      icon: "phone",
    },
    {
      name: "Zaid Nabulsi",
      role: "Enterprise Solutions & ERP Lead",
      bio: "Specializing in Frappe/ERPNext digital transformation and systems integration.",
      icon: "chart",
    },
  ],
  ar: [
    {
      name: "طارق المنصور",
      role: "المدير التنفيذي",
      bio: "أكثر من 20 عاماً في قيادة نمو تكنولوجيا المؤسسات وبناء التحالفات مع كبرى الشركات العالمية.",
      icon: "building",
    },
    {
      name: "سارة الهاشمي",
      role: "رئيسة حلول الأمن السيبراني",
      bio: "مهندسة معتمدة في بنية الثقة الصفرية ومستشارة لأمن المعلومات للمؤسسات في دول الخليج.",
      icon: "shield",
    },
    {
      name: "ماركوس فانس",
      role: "مدير الاتصالات الموحدة",
      bio: "متخصص في بروتوكول VoIP والاتصالات السحابية مع خبرة واسعة لدى مشغلي الاتصالات الإقليميين.",
      icon: "phone",
    },
    {
      name: "زيد النابلسي",
      role: "قائد حلول المؤسسات وأنظمة ERP",
      bio: "متخصص في التحول الرقمي لأنظمة Frappe/ERPNext وتكامل البنية المؤسسية للأعمال.",
      icon: "chart",
    },
  ],
};

export async function getTeamMembers(locale: Locale): Promise<TeamMember[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPTeamMember>(
        TEAM_DOCTYPE,
        locale,
        [
          "name",
          "member_name",
          "role_of_member",
          "department",
          "member_image",
          "display_order",
        ],
        { limit: 50 },
        { tags: ["team"] },
      );

      if (records.length > 0) {
        return [...records]
          .sort(
            (a, b) =>
              (a.display_order ?? Number.MAX_SAFE_INTEGER) -
              (b.display_order ?? Number.MAX_SAFE_INTEGER),
          )
          .map((rec) => ({
            name: rec.member_name || rec.name,
            role: rec.role_of_member || "Technology Specialist",
            bio: rec.department || "",
            image: rec.member_image || null,
            icon: "user",
          }));
      }
    } catch {
      // Fallback
    }
  }

  return fallbackTeam[locale];
}
