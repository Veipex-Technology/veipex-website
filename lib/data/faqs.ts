import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { HomeFaq } from "@/lib/content/types";

export type Faq = {
  name: string;
  question_number: string | number | null;
  frequently_question: string | null;
  frequently_question_ar: string | null;
  frequently_answer: string | null;
  frequently_answer_ar: string | null;
  category: string | null;
};

const fallbackHomeFaqs: Record<Locale, HomeFaq[]> = {
  en: [
    {
      id: "faq-1",
      question: "What solutions does Veipex Technologies distribute?",
      answer:
        "Veipex distributes enterprise IT infrastructure including Cybersecurity (firewalls, EDR, zero-trust), VoIP & IP-PBX systems, ERPNext & custom ERP platforms, Websites, Mobile Apps, CRM, and modern POS solutions.",
    },
    {
      id: "faq-2",
      question:
        "How can regional resellers and systems integrators partner with Veipex?",
      answer:
        "Resellers and integrators can join our partner ecosystem to access competitive tiered pricing, certified pre-sales technical architecture, co-marketing funds, and direct escalation channels with leading global vendors.",
    },
    {
      id: "faq-3",
      question:
        "Does Veipex provide implementation and post-sales technical support?",
      answer:
        "Yes. We offer certified engineering support across all distributed technologies — including architecture review, staging, on-site commissioning, SLA-backed 24/7 technical support, and bilingual partner training in English and Arabic.",
    },
  ],
  ar: [
    {
      id: "faq-1",
      question: "ما هي الحلول والمنتجات التي توزعها Veipex Technology؟",
      answer:
        "توزع فايبيكس حلول البنية التحتية لتكنولوجيا المعلومات بما يشمل الأمن السيبراني (جدران الحماية، EDR، الثقة الصفرية)، أنظمة VoIP ومقاسم IP-PBX، منصات ERPNext والأنظمة الإدارية، المواقع وتطبيقات الجوال، إدارة علاقات العملاء CRM، وحلول نقاط البيع الحديثة.",
    },
    {
      id: "faq-2",
      question:
        "كيف يمكن للموزعين المعتمدين وشركات تكامل الأنظمة الشراكة مع فايبيكس؟",
      answer:
        "يمكن للموزعين ومكاملي الأنظمة الانضمام لشبكة شركاء فايبيكس للحصول على أسعار تفضيلية مجدية، ودعم معماري وتقني معتمد لما قبل البيع، ودعم تسويقي مشترك، وقنوات تواصل مباشرة مع كبرى الشركات المصنعة عالمياً.",
    },
    {
      id: "faq-3",
      question: "هل تقدم فايبيكس خدمات التنفيذ والدعم الفني بعد البيع؟",
      answer:
        "نعم. نقدم خدمات هندسية معتمدة تغطي كافة حلولنا — من مراجعة البنية التقنية والإعداد المسبق، حتى التدشين الميداني، ودعم فني على مدار الساعة بموجب اتفاقيات SLA، وتدريب معتمد باللغتين العربية والإنجليزية.",
    },
  ],
};

export async function getHomeFaqs(locale: Locale): Promise<HomeFaq[]> {
  if (isErpConfigured()) {
    try {
      const records = await getFaqs(locale);
      const filtered = records
        .filter((r) => r.frequently_question && r.frequently_answer)
        .slice(0, 3);
      if (filtered.length >= 3) {
        return filtered.map((r, i) => ({
          id: `faq-${r.name || i}`,
          question:
            locale === "ar"
              ? r.frequently_question_ar || r.frequently_question || ""
              : r.frequently_question || "",
          answer:
            locale === "ar"
              ? r.frequently_answer_ar || r.frequently_answer || ""
              : r.frequently_answer || "",
          category: r.category,
        }));
      }
    } catch {
      // Fallback
    }
  }

  return fallbackHomeFaqs[locale];
}

export async function getAllFaqs(locale: Locale): Promise<HomeFaq[]> {
  if (isErpConfigured()) {
    try {
      const records = await getFaqs(locale);
      const items = records
        .filter(
          (record) => record.frequently_question && record.frequently_answer,
        )
        .map((record, index) => ({
          id: `faq-${record.name || index}`,
          question:
            locale === "ar"
              ? record.frequently_question_ar ||
                record.frequently_question ||
                ""
              : record.frequently_question || "",
          answer:
            locale === "ar"
              ? record.frequently_answer_ar || record.frequently_answer || ""
              : record.frequently_answer || "",
          category: record.category,
        }));
      if (items.length > 0) return items;
    } catch {
      // Fallback
    }
  }
  return getHomeFaqs(locale);
}

export const getFaqs = (locale: Locale) =>
  getLocalizedList<Faq>(
    "FAQS",
    locale,
    [
      "name",
      "question_number",
      "frequently_question",
      "frequently_answer",
      "category",
    ],
    {},
    { tags: ["faqs"] },
  );
