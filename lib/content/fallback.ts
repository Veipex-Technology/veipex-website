import type { Locale } from "@/lib/i18n/config";
import type { HomeContent, SiteSettings, Solution } from "./types";

// Placeholder content used until the ERPNext endpoints are wired (or if they are unreachable).

export const fallbackSolutions: Record<Locale, Solution[]> = {
  en: [
    {
      slug: "cybersecurity",
      icon: "shield",
      title: "Cybersecurity",
      summary:
        "Protect networks, endpoints and data with enterprise-grade security from leading global vendors.",
    },
    {
      slug: "voip",
      icon: "phone",
      title: "VoIP",
      summary:
        "Crystal-clear voice over IP that cuts costs and connects teams wherever they work.",
    },
    {
      slug: "ip-pbx",
      icon: "server",
      title: "IP-PBX",
      summary:
        "Scalable IP telephony systems with call routing, IVR and unified communications built in.",
    },
    {
      slug: "erp",
      icon: "chart",
      title: "ERP",
      summary:
        "Unify finance, inventory, HR and operations on one intelligent, integrated platform.",
    },
    {
      slug: "websites",
      icon: "globe",
      title: "Websites",
      summary:
        "Fast, secure and bilingual corporate websites designed to convert visitors into customers.",
    },
    {
      slug: "mobile-apps",
      icon: "mobile",
      title: "Mobile Apps",
      summary:
        "Native and cross-platform apps that put your services in your customers’ pockets.",
    },
    {
      slug: "crm",
      icon: "users",
      title: "CRM",
      summary:
        "Manage leads, pipelines and customer relationships with clarity and automation.",
    },
    {
      slug: "pos",
      icon: "cart",
      title: "POS",
      summary:
        "Reliable point-of-sale systems for retail and hospitality, connected to your back office.",
    },
  ],
  ar: [
    {
      slug: "cybersecurity",
      icon: "shield",
      title: "الأمن السيبراني",
      summary:
        "احمِ شبكاتك وأجهزتك وبياناتك بحلول أمنية بمستوى المؤسسات من كبرى الشركات العالمية.",
    },
    {
      slug: "voip",
      icon: "phone",
      title: "الاتصال الصوتي عبر الإنترنت",
      summary:
        "اتصالات صوتية واضحة عبر بروتوكول الإنترنت تخفّض التكاليف وتربط فرقك أينما كانت.",
    },
    {
      slug: "ip-pbx",
      icon: "server",
      title: "مقاسم IP-PBX",
      summary:
        "أنظمة هاتفية قابلة للتوسع مع توجيه المكالمات والرد الآلي والاتصالات الموحدة.",
    },
    {
      slug: "erp",
      icon: "chart",
      title: "أنظمة تخطيط الموارد ERP",
      summary:
        "وحّد المالية والمخزون والموارد البشرية والعمليات على منصة ذكية ومتكاملة.",
    },
    {
      slug: "websites",
      icon: "globe",
      title: "المواقع الإلكترونية",
      summary:
        "مواقع مؤسسية سريعة وآمنة وثنائية اللغة مصممة لتحويل الزوار إلى عملاء.",
    },
    {
      slug: "mobile-apps",
      icon: "mobile",
      title: "تطبيقات الجوال",
      summary: "تطبيقات أصلية ومتعددة المنصات تضع خدماتك بين أيدي عملائك.",
    },
    {
      slug: "crm",
      icon: "users",
      title: "إدارة علاقات العملاء CRM",
      summary:
        "أدِر العملاء المحتملين ومسارات المبيعات وعلاقات العملاء بوضوح وأتمتة.",
    },
    {
      slug: "pos",
      icon: "cart",
      title: "نقاط البيع POS",
      summary:
        "أنظمة نقاط بيع موثوقة لقطاعي التجزئة والضيافة مرتبطة بأنظمتك الإدارية.",
    },
  ],
};

export const fallbackHome: Record<Locale, HomeContent> = {
  en: {
    hero: {
      eyebrow: "Innovate Your World",
      title: "Smarter technology distribution for",
      highlight: "a smarter future",
      description:
        "We redefine technology distribution for a smarter future — connecting global innovators with regional enterprises.",
      primaryCta: { label: "Explore Solutions", href: "/products" },
      secondaryCta: { label: "Become a Partner", href: "/partners" },
    },
    solutionsIntro: {
      eyebrow: "What we distribute",
      title: "End-to-end IT solutions under one roof",
      description:
        "From securing your infrastructure to engaging your customers, our portfolio covers every layer of the modern enterprise.",
    },
    audiences: {
      eyebrow: "Who we work with",
      title: "Built for the entire technology ecosystem",
      description:
        "We bridge the gap between the people who build technology and the businesses that rely on it.",
      items: [
        {
          icon: "handshake",
          title: "Partners",
          description:
            "Grow together through co-marketing, enablement and dedicated channel support.",
        },
        {
          icon: "store",
          title: "Resellers",
          description:
            "Access a curated portfolio, competitive pricing and pre-sales expertise.",
        },
        {
          icon: "chip",
          title: "Vendors",
          description:
            "Reach new regional markets with a distributor that understands them.",
        },
        {
          icon: "building",
          title: "End Users",
          description:
            "Get the right solution, properly implemented and fully supported.",
        },
      ],
    },
    whyUs: {
      eyebrow: "Why Veipex",
      title: "A distribution partner you can trust",
      description:
        "We combine global vendor relationships with deep regional knowledge.",
      items: [
        {
          icon: "layers",
          title: "Curated portfolio",
          description:
            "Proven solutions selected for quality, reliability and regional fit.",
        },
        {
          icon: "sparkles",
          title: "Technical expertise",
          description:
            "Certified specialists who support you from design to deployment.",
        },
        {
          icon: "support",
          title: "Dedicated support",
          description: "Responsive local support in English and Arabic.",
        },
      ],
    },
    cta: {
      title: "Ready to transform your business?",
      description:
        "Talk to our specialists and discover the right solution for your organisation.",
      primary: { label: "Book a Demo", href: "/contact-us" },
      secondary: { label: "Contact Us", href: "/contact-us" },
    },
  },
  ar: {
    hero: {
      eyebrow: "ابتكر عالمك",
      title: "توزيع أذكى للتكنولوجيا من أجل",
      highlight: "مستقبل أذكى",
      description:
        "نعيد تعريف توزيع التكنولوجيا من أجل مستقبل أذكى — نربط المبتكرين العالميين بالمؤسسات الإقليمية.",
      primaryCta: { label: "استكشف الحلول", href: "/products" },
      secondaryCta: { label: "كن شريكًا", href: "/partners" },
    },
    solutionsIntro: {
      eyebrow: "ما نقدمه",
      title: "حلول تقنية متكاملة تحت سقف واحد",
      description:
        "من تأمين بنيتك التحتية إلى التفاعل مع عملائك، تغطي محفظتنا كل طبقة من طبقات المؤسسة الحديثة.",
    },
    audiences: {
      eyebrow: "مع من نعمل",
      title: "مصممون لخدمة منظومة التكنولوجيا بأكملها",
      description:
        "نسد الفجوة بين من يبتكرون التكنولوجيا والشركات التي تعتمد عليها.",
      items: [
        {
          icon: "handshake",
          title: "الشركاء",
          description:
            "لننمو معًا من خلال التسويق المشترك والتمكين ودعم القنوات المخصص.",
        },
        {
          icon: "store",
          title: "الموزعون المعتمدون",
          description:
            "احصل على محفظة منتقاة وأسعار تنافسية وخبرة ما قبل البيع.",
        },
        {
          icon: "chip",
          title: "المصنّعون",
          description: "صِل إلى أسواق إقليمية جديدة مع موزع يفهمها جيدًا.",
        },
        {
          icon: "building",
          title: "المستخدمون النهائيون",
          description: "احصل على الحل المناسب، بتنفيذ احترافي ودعم كامل.",
        },
      ],
    },
    whyUs: {
      eyebrow: "لماذا فايبيكس",
      title: "شريك توزيع يمكنك الوثوق به",
      description:
        "نجمع بين العلاقات مع كبرى الشركات العالمية والمعرفة العميقة بالسوق الإقليمي.",
      items: [
        {
          icon: "layers",
          title: "محفظة منتقاة",
          description:
            "حلول مثبتة مختارة بعناية للجودة والموثوقية وملاءمة السوق.",
        },
        {
          icon: "sparkles",
          title: "خبرة تقنية",
          description: "متخصصون معتمدون يرافقونك من التصميم حتى التشغيل.",
        },
        {
          icon: "support",
          title: "دعم مخصص",
          description: "دعم محلي سريع الاستجابة باللغتين العربية والإنجليزية.",
        },
      ],
    },
    cta: {
      title: "هل أنت مستعد لتحويل أعمالك؟",
      description: "تحدث إلى خبرائنا واكتشف الحل الأنسب لمؤسستك.",
      primary: { label: "احجز عرضًا توضيحيًا", href: "/contact-us" },
      secondary: { label: "تواصل معنا", href: "/contact-us" },
    },
  },
};

export const fallbackSiteSettings: SiteSettings = {
  email: "info@veipex.com",
  // "#" placeholders until the real profile URLs are provided
  socials: [
    { platform: "linkedin", url: "#" },
    { platform: "x", url: "#" },
    { platform: "facebook", url: "#" },
    { platform: "instagram", url: "#" },
    { platform: "youtube", url: "#" },
  ],
};
