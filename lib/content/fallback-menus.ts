import type { Locale } from "@/lib/i18n/config";
import type { IconName, MenuNode } from "./types";

// Placeholder navigation data, used until the ERPNext DocTypes are wired.

type Seed = {
  slug: string;
  en: string;
  ar: string;
  icon?: IconName;
  children?: Seed[];
};

const localize = (seeds: Seed[], locale: Locale): MenuNode[] =>
  seeds.map(({ slug, icon, children, ...titles }) => ({
    slug,
    title: titles[locale],
    icon,
    image: null,
    children: children ? localize(children, locale) : undefined,
  }));

const productSeeds: Seed[] = [
  {
    slug: "cybersecurity",
    en: "Cybersecurity",
    ar: "الأمن السيبراني",
    icon: "shield",
    children: [
      {
        slug: "network-security",
        en: "Network Security",
        ar: "أمن الشبكات",
        icon: "lock",
        children: [
          {
            slug: "next-gen-firewalls",
            en: "Next-Gen Firewalls",
            ar: "جدران الحماية المتقدمة",
            icon: "shield",
          },
          {
            slug: "vpn-gateways",
            en: "VPN Gateways",
            ar: "بوابات VPN",
            icon: "lock",
          },
          {
            slug: "intrusion-prevention",
            en: "Intrusion Prevention",
            ar: "منع التسلل",
            icon: "server",
          },
        ],
      },
      {
        slug: "endpoint-protection",
        en: "Endpoint Protection",
        ar: "حماية الأجهزة الطرفية",
        icon: "mobile",
        children: [
          {
            slug: "antivirus-edr",
            en: "Antivirus & EDR",
            ar: "مكافحة الفيروسات و EDR",
            icon: "shield",
          },
          {
            slug: "device-control",
            en: "Device Control",
            ar: "التحكم بالأجهزة",
            icon: "mobile",
          },
        ],
      },
      {
        slug: "email-security",
        en: "Email Security",
        ar: "أمن البريد الإلكتروني",
        icon: "mail",
        children: [
          {
            slug: "anti-phishing",
            en: "Anti-Phishing",
            ar: "مكافحة التصيد",
            icon: "mail",
          },
          {
            slug: "email-encryption",
            en: "Email Encryption",
            ar: "تشفير البريد",
            icon: "lock",
          },
        ],
      },
    ],
  },
  {
    slug: "voip-ip-pbx",
    en: "VoIP & IP-PBX",
    ar: "الاتصال الصوتي ومقاسم IP-PBX",
    icon: "phone",
    children: [
      {
        slug: "ip-phones",
        en: "IP Phones",
        ar: "هواتف IP",
        icon: "phone",
        children: [
          {
            slug: "desk-phones",
            en: "Desk Phones",
            ar: "هواتف مكتبية",
            icon: "phone",
          },
          {
            slug: "dect-phones",
            en: "DECT Phones",
            ar: "هواتف DECT لاسلكية",
            icon: "wifi",
          },
          {
            slug: "conference-phones",
            en: "Conference Phones",
            ar: "هواتف المؤتمرات",
            icon: "users",
          },
        ],
      },
      {
        slug: "ip-pbx-systems",
        en: "IP-PBX Systems",
        ar: "أنظمة المقاسم",
        icon: "server",
        children: [
          {
            slug: "on-premise-pbx",
            en: "On-Premise PBX",
            ar: "مقاسم محلية",
            icon: "server",
          },
          {
            slug: "cloud-pbx",
            en: "Cloud PBX",
            ar: "مقاسم سحابية",
            icon: "cloud",
          },
        ],
      },
      {
        slug: "voip-gateways",
        en: "VoIP Gateways",
        ar: "بوابات VoIP",
        icon: "layers",
        children: [
          {
            slug: "analog-gateways",
            en: "Analog Gateways",
            ar: "بوابات تناظرية",
            icon: "layers",
          },
          {
            slug: "digital-gateways",
            en: "Digital Gateways",
            ar: "بوابات رقمية",
            icon: "chip",
          },
        ],
      },
    ],
  },
  {
    slug: "erp",
    en: "ERP",
    ar: "أنظمة تخطيط الموارد",
    icon: "chart",
    children: [
      {
        slug: "finance-accounting",
        en: "Finance & Accounting",
        ar: "المالية والمحاسبة",
        icon: "chart",
        children: [
          {
            slug: "general-ledger",
            en: "General Ledger",
            ar: "دفتر الأستاذ العام",
            icon: "layers",
          },
          { slug: "invoicing", en: "Invoicing", ar: "الفوترة", icon: "check" },
        ],
      },
      {
        slug: "operations",
        en: "Operations",
        ar: "العمليات",
        icon: "building",
        children: [
          { slug: "inventory", en: "Inventory", ar: "المخزون", icon: "store" },
          {
            slug: "hr-payroll",
            en: "HR & Payroll",
            ar: "الموارد البشرية والرواتب",
            icon: "users",
          },
        ],
      },
    ],
  },
  {
    slug: "websites-apps",
    en: "Websites & Mobile Apps",
    ar: "المواقع وتطبيقات الجوال",
    icon: "globe",
    children: [
      {
        slug: "websites",
        en: "Websites",
        ar: "المواقع الإلكترونية",
        icon: "globe",
        children: [
          {
            slug: "corporate-websites",
            en: "Corporate Websites",
            ar: "مواقع الشركات",
            icon: "building",
          },
          {
            slug: "web-portals",
            en: "Web Portals",
            ar: "بوابات الويب",
            icon: "code",
          },
        ],
      },
      {
        slug: "mobile-apps",
        en: "Mobile Apps",
        ar: "تطبيقات الجوال",
        icon: "mobile",
        children: [
          {
            slug: "ios-android",
            en: "iOS & Android Apps",
            ar: "تطبيقات iOS و Android",
            icon: "mobile",
          },
          {
            slug: "cross-platform",
            en: "Cross-Platform Apps",
            ar: "تطبيقات متعددة المنصات",
            icon: "layers",
          },
        ],
      },
    ],
  },
  {
    slug: "crm-pos",
    en: "CRM & POS",
    ar: "إدارة العملاء ونقاط البيع",
    icon: "cart",
    children: [
      {
        slug: "crm",
        en: "CRM",
        ar: "إدارة علاقات العملاء",
        icon: "users",
        children: [
          {
            slug: "sales-crm",
            en: "Sales CRM",
            ar: "إدارة المبيعات",
            icon: "chart",
          },
          {
            slug: "service-desk",
            en: "Service Desk",
            ar: "مكتب الخدمة",
            icon: "support",
          },
        ],
      },
      {
        slug: "pos",
        en: "POS",
        ar: "نقاط البيع",
        icon: "cart",
        children: [
          {
            slug: "retail-pos",
            en: "Retail POS",
            ar: "نقاط بيع التجزئة",
            icon: "store",
          },
          {
            slug: "restaurant-pos",
            en: "Restaurant POS",
            ar: "نقاط بيع المطاعم",
            icon: "cart",
          },
          {
            slug: "pos-hardware",
            en: "POS Hardware",
            ar: "أجهزة نقاط البيع",
            icon: "chip",
          },
        ],
      },
    ],
  },
];

const technologySeeds: Seed[] = [
  {
    slug: "cloud-computing",
    en: "Cloud Computing",
    ar: "الحوسبة السحابية",
    icon: "cloud",
  },
  {
    slug: "artificial-intelligence",
    en: "Artificial Intelligence",
    ar: "الذكاء الاصطناعي",
    icon: "sparkles",
  },
  {
    slug: "internet-of-things",
    en: "Internet of Things",
    ar: "إنترنت الأشياء",
    icon: "wifi",
  },
  {
    slug: "unified-communications",
    en: "Unified Communications",
    ar: "الاتصالات الموحدة",
    icon: "phone",
  },
  {
    slug: "data-analytics",
    en: "Data & Analytics",
    ar: "البيانات والتحليلات",
    icon: "chart",
  },
  {
    slug: "network-infrastructure",
    en: "Network Infrastructure",
    ar: "البنية التحتية للشبكات",
    icon: "server",
  },
];

const serviceSeeds: Seed[] = [
  { slug: "consulting", en: "Consulting", ar: "الاستشارات", icon: "sparkles" },
  {
    slug: "implementation",
    en: "Implementation & Integration",
    ar: "التنفيذ والتكامل",
    icon: "layers",
  },
  {
    slug: "custom-development",
    en: "Custom Development",
    ar: "التطوير المخصص",
    icon: "code",
  },
  { slug: "training", en: "Training", ar: "التدريب", icon: "graduation" },
  {
    slug: "technical-support",
    en: "Technical Support",
    ar: "الدعم الفني",
    icon: "support",
  },
  {
    slug: "managed-services",
    en: "Managed Services",
    ar: "الخدمات المُدارة",
    icon: "wrench",
  },
];

export const fallbackProductMenu = (locale: Locale) =>
  localize(productSeeds, locale);
export const fallbackTechnologyMenu = (locale: Locale) =>
  localize(technologySeeds, locale);
export const fallbackServiceMenu = (locale: Locale) =>
  localize(serviceSeeds, locale);
