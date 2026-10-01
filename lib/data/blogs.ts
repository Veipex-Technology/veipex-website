import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { BlogItem } from "@/lib/content/types";

type ERPBlogPost = {
  name: string;
  title?: string;
  published_on?: string;
  blog_category?: string;
  blog_intro?: string;
  meta_description?: string;
  cover_image?: string;
};

const fallbackBlogs: Record<Locale, BlogItem[]> = {
  en: [
    {
      slug: "future-of-regional-cybersecurity-2026",
      title: "Building Cyber Resilience: Zero Trust for Regional Enterprises",
      date: "Sep 20, 2026",
      category: "Cybersecurity",
      excerpt:
        "Why modern perimeter defenses are no longer enough, and how regional organizations are adopting unified identity-driven protection.",
      icon: "shield",
      href: "/blog/future-of-regional-cybersecurity-2026",
    },
    {
      slug: "modernizing-enterprise-voip-cloud-pbx",
      title: "The Shift from Legacy Telecom to Integrated Cloud IP-PBX",
      date: "Sep 12, 2026",
      category: "Unified Communications",
      excerpt:
        "How distributed workforces and multinational branches are driving adoption of high-availability IP telephony and session border controllers.",
      icon: "phone",
      href: "/blog/modernizing-enterprise-voip-cloud-pbx",
    },
    {
      slug: "erpnext-automation-for-distribution",
      title: "How Intelligent ERP is Transforming Technology Distribution",
      date: "Aug 28, 2026",
      category: "Business Applications",
      excerpt:
        "Discover how end-to-end ERP platforms streamline multi-currency inventory, partner commissions, and real-time operational analytics.",
      icon: "chart",
      href: "/blog/erpnext-automation-for-distribution",
    },
  ],
  ar: [
    {
      slug: "future-of-regional-cybersecurity-2026",
      title: "بناء المرونة السيبرانية: نموذج الثقة الصفرية للمؤسسات الإقليمية",
      date: "20 سبتمبر 2026",
      category: "الأمن السيبراني",
      excerpt:
        "لماذا لم تعد دفاعات المحيط التقليدية كافية، وكيف تتبنى المؤسسات الإقليمية الحماية الموحدة القائمة على الهوية الرقمية.",
      icon: "shield",
      href: "/blog/future-of-regional-cybersecurity-2026",
    },
    {
      slug: "modernizing-enterprise-voip-cloud-pbx",
      title: "الانتقال من أنظمة الاتصال التقليدية إلى مقاسم IP-PBX السحابية",
      date: "12 سبتمبر 2026",
      category: "الاتصالات الموحدة",
      excerpt:
        "كيف تدفع قوى العمل الموزعة والفروع متعددة الدول نحو تبني الاتصالات الصوتية عبر بروتوكول الإنترنت عالية التوافر.",
      icon: "phone",
      href: "/blog/modernizing-enterprise-voip-cloud-pbx",
    },
    {
      slug: "erpnext-automation-for-distribution",
      title: "كيف يغير نظام ERP الذكي قطاع توزيع التكنولوجيا",
      date: "28 أغسطس 2026",
      category: "تطبيقات الأعمال",
      excerpt:
        "استكشف كيف تعمل منصات ERP المتكاملة على تبسيط إدارة المخزون متعدد العملات وعمولات الشركاء والتحليلات اللحظية.",
      icon: "chart",
      href: "/blog/erpnext-automation-for-distribution",
    },
  ],
};

export async function getLatestBlogs(locale: Locale): Promise<BlogItem[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPBlogPost>(
        "Blog Post",
        locale,
        [
          "name",
          "title",
          "published_on",
          "blog_category",
          "blog_intro",
          "meta_description",
          "cover_image",
        ],
        { limit: 3, orderBy: "published_on desc" },
        { tags: ["blogs"] },
      );
      if (records.length > 0) {
        return records.map((rec) => ({
          slug: rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: rec.title || rec.name,
          date: rec.published_on || "",
          category: rec.blog_category || "Technology",
          excerpt: rec.blog_intro || rec.meta_description || "",
          image: rec.cover_image || null,
          icon: "newspaper",
          href: `/blog/${encodeURIComponent(rec.name)}`,
        }));
      }
    } catch {
      // Fallback
    }
  }

  return fallbackBlogs[locale];
}
