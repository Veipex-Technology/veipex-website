import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { TeamMember } from "@/lib/content/types";

type ERPEmployee = {
  name: string;
  employee_name?: string;
  designation?: string;
  department?: string;
  bio?: string;
  image?: string;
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
      const records = await getLocalizedList<ERPEmployee>(
        "Employee",
        locale,
        ["name", "employee_name", "designation", "bio", "image"],
        { limit: 4, filters: [["status", "=", "Active"]] },
        { tags: ["team"] },
      );
      if (records.length > 0) {
        return records.map((rec) => ({
          name: rec.employee_name || rec.name,
          role: rec.designation || "Technology Specialist",
          bio: rec.bio || "",
          image: rec.image || null,
          icon: "user",
        }));
      }
    } catch {
      // Fallback
    }
  }

  return fallbackTeam[locale];
}
