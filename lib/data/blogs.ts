import "server-only";
import {
  callMethodPost,
  erpFileUrl,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { BlogItem, FrappeIconField } from "@/lib/content/types";

type ERPBlogPost = FrappeIconField & {
  name: string;
  title?: string;
  custom_arabic_title?: string | null;
  route?: string;
  blogger?: string;
  published_on?: string;
  blog_category?: string;
  blog_intro?: string;
  custom_arabicblog_intro?: string | null;
  custom_arabic_content?: string | null;
  meta_description?: string;
  cover_image?: string;
  meta_image?: string;
  is_event?: boolean | number | string;
  event_date?: string;
  event_location?: string;
  can_register?: boolean | number | string;
  is_owned_by_us?: boolean | number | string;
  content?: string;
  content_md?: string;
  content_html?: string;
};

const blogSlug = (value: string) =>
  decodeURIComponent(value)
    .replace(/^\/?blog\//i, "")
    .replace(/^\//, "")
    .replace(/\/$/, "");

const arabicOr = (locale: Locale, arabic?: string | null, fallback = "") =>
  locale === "ar" && arabic?.trim() ? arabic : fallback;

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

function mapBlogs(records: ERPBlogPost[], locale: Locale): BlogItem[] {
  return records.map((rec) => ({
    slug: blogSlug(
      rec.route || rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    ),
    title: arabicOr(locale, rec.custom_arabic_title) || rec.title || rec.name,
    date: rec.event_date || rec.published_on || "",
    eventDate: rec.event_date || "",
    eventLocation: rec.event_location || "",
    canRegister:
      rec.can_register === true ||
      rec.can_register === 1 ||
      (typeof rec.can_register === "string" &&
        ["1", "true", "yes", "on"].includes(rec.can_register.toLowerCase())),
    isOwnedByUs:
      rec.is_owned_by_us === true ||
      rec.is_owned_by_us === 1 ||
      (typeof rec.is_owned_by_us === "string" &&
        ["1", "true", "yes", "on"].includes(rec.is_owned_by_us.toLowerCase())),
    author: rec.blogger || "",
    category: rec.blog_category || "Technology",
    excerpt:
      arabicOr(locale, rec.custom_arabicblog_intro) ||
      rec.blog_intro ||
      rec.meta_description ||
      "",
    image: erpFileUrl(rec.meta_image || rec.cover_image),
    icon: rec.custom_icon || "newspaper",
    href: `/blog/${encodeURIComponent(blogSlug(rec.route || rec.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")))}`,
    isEvent:
      rec.is_event === true ||
      rec.is_event === 1 ||
      (typeof rec.is_event === "string" &&
        ["1", "true", "yes", "on"].includes(rec.is_event.toLowerCase())),
  }));
}

async function getErpBlogs(locale: Locale, limit = 0): Promise<BlogItem[]> {
  const records = await getLocalizedList<ERPBlogPost>(
    "Blog Post",
    locale,
    [
      "name",
      "title",
      "custom_arabic_title",
      "route",
      "blogger",
      "published_on",
      "blog_category",
      "blog_intro",
      "custom_arabicblog_intro",
      "custom_arabic_content",
      "meta_description",
      "cover_image",
      "meta_image",
      "is_event",
      "event_date",
      "event_location",
      "can_register",
      "is_owned_by_us",
      "content",
      "content_md",
      "content_html",
      "custom_icon",
    ],
    { limit, orderBy: "published_on desc" },
    { tags: ["blogs"] },
  );
  return mapBlogs(records, locale);
}

export async function getBlogs(locale: Locale): Promise<BlogItem[]> {
  if (isErpConfigured()) {
    try {
      const records = await getErpBlogs(locale);
      if (records.length > 0) {
        return records;
      }
    } catch {
      // Fallback
    }
  }

  return fallbackBlogs[locale];
}

export async function getLatestBlogs(locale: Locale): Promise<BlogItem[]> {
  return (await getBlogs(locale)).slice(0, 3);
}

export async function getEventHighlights(locale: Locale): Promise<BlogItem[]> {
  if (!isErpConfigured()) return [];
  try {
    const records = await getErpBlogs(locale);
    return records.filter((record) => record.isEvent);
  } catch {
    return [];
  }
}

export type BlogPost = ERPBlogPost & { image: string | null };

export async function getBlogPost(
  locale: Locale,
  slug: string,
): Promise<BlogPost | null> {
  const fallbackPost = (await getBlogs(locale)).find(
    (post) => blogSlug(post.slug) === blogSlug(slug),
  );
  if (!isErpConfigured()) {
    return fallbackPost
      ? {
          name: fallbackPost.slug,
          title: fallbackPost.title,
          blog_intro: fallbackPost.excerpt,
          published_on: fallbackPost.date,
          blog_category: fallbackPost.category,
          image: fallbackPost.image || null,
        }
      : null;
  }

  try {
    const records = await getLocalizedList<ERPBlogPost>(
      "Blog Post",
      locale,
      [
        "name",
        "title",
        "custom_arabic_title",
        "route",
        "blogger",
        "published_on",
        "blog_category",
        "blog_intro",
        "custom_arabicblog_intro",
        "custom_arabic_content",
        "meta_description",
        "cover_image",
        "meta_image",
        "content",
        "content_md",
        "content_html",
        "custom_icon",
        "is_event",
        "event_date",
        "can_register",
        "is_owned_by_us",
        "event_location",
      ],
      { limit: 0 },
      { tags: ["blogs"] },
    );
    const record = records.find(
      (item) =>
        blogSlug(item.route || "") === blogSlug(slug) ||
        item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug,
    );
    return record
      ? {
          ...record,
          title: arabicOr(
            locale,
            record.custom_arabic_title,
            record.title || record.name,
          ),
          blog_intro: arabicOr(
            locale,
            record.custom_arabicblog_intro,
            record.blog_intro || "",
          ),
          ...(locale === "ar" && record.custom_arabic_content?.trim()
            ? {
                content: record.custom_arabic_content,
                content_md: record.custom_arabic_content,
                content_html: record.custom_arabic_content,
              }
            : {}),
          image: erpFileUrl(record.meta_image || record.cover_image),
        }
      : fallbackPost
        ? {
            name: fallbackPost.slug,
            title: fallbackPost.title,
            blog_intro: fallbackPost.excerpt,
            published_on: fallbackPost.date,
            blog_category: fallbackPost.category,
            image: fallbackPost.image || null,
          }
        : null;
  } catch {
    return fallbackPost
      ? {
          name: fallbackPost.slug,
          title: fallbackPost.title,
          blog_intro: fallbackPost.excerpt,
          published_on: fallbackPost.date,
          blog_category: fallbackPost.category,
          image: fallbackPost.image || null,
        }
      : null;
  }
}

export async function registerForEvent(input: {
  blogPost: string;
  fullName: string;
  email: string;
  phone: string;
}) {
  const result = await callMethodPost<{
    message?: string;
    confirmation?: string;
  }>("custom_blog.api.register_for_event", {
    blog_post: input.blogPost,
    full_name: input.fullName,
    email: input.email,
    phone: input.phone,
  });
  return {
    success: true,
    message: result.message || "You're registered — see you there!",
    confirmation: result.confirmation,
  };
}
