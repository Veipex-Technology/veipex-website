import "server-only";
import {
  erpFileUrl,
  getLocalizedList,
  isErpConfigured,
} from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";
import type { IconName } from "@/lib/content/types";

export type AboutOverviewData = {
  eyebrow: string;
  title: string;
  lead: string;
  storyParagraphs: string[];
  solutionsHeadline: string;
  solutions: {
    title: string;
    description: string;
    icon: IconName;
  }[];
  demoTitle: string;
  demoDescription: string;
  ctaText: string;
  ctaHref: string;
};

export type PresenceCountry = {
  id: string;
  countryName: string;
  capitalCity?: string;
  role?: string;
  address?: string;
  phone?: string;
  email?: string;
  code: "EG" | "SA" | "AE" | "KE";
  countryImage?: string;
};

type ERPPresence = {
  name: string;
  country_name?: string;
  country_code?: string;
  phone?: string;
  email?: string;
  address?: string;
  country_image?: string;
};

export type QuoteAchievementsData = {
  quote: string;
  author: string;
  authorTitle: string;
  stats: {
    value: number;
    prefix?: string;
    suffix?: string;
    label: string;
  }[];
};

export type MissionVisionValueItem = {
  id: string;
  tag: string;
  title: string;
  description: string;
  icon: IconName;
  highlights: string[];
  image?: string | null;
};

// ==========================================
// Fallback Bilingual Data
// ==========================================

const fallbackOverview: Record<Locale, AboutOverviewData> = {
  en: {
    eyebrow: "About Veipex Technologies",
    title: "We Redefine Technology Distribution for a Smarter Future",
    lead: "Connecting global innovators with regional enterprises across the Middle East and Africa with certified engineering, localized value, and reliable channel support.",
    storyParagraphs: [
      "Founded with the vision to 'Innovate Your World', Veipex Technologies is a trusted value-added distributor of mission-critical enterprise IT infrastructure. We bridge the gap between world-leading technology manufacturers and regional enterprises, government entities, telecom operators, and ambitious mid-market organizations.",
      "Unlike traditional hardware brokers, Veipex operates as a true strategic extension of our vendor partners and channel community. Our certified solutions architects, pre-sales engineers, and technical support specialists provide hands-on architectural sizing, bill-of-materials design, proof-of-concept testing, and round-the-clock SLA support.",
      "From safeguarding critical enterprise networks and deploying resilient IP telephony to modernizing ERP workflows and developing custom web/mobile platforms, Veipex equips regional partners with an unfair competitive advantage in an accelerating digital economy.",
    ],
    solutionsHeadline: "Comprehensive Enterprise IT Solutions Portfolio",
    solutions: [
      {
        title: "Cybersecurity & Zero Trust",
        description:
          "Next-Gen Firewalls, EDR/XDR, identity access management, and threat intelligence safeguarding digital perimeters.",
        icon: "shield",
      },
      {
        title: "Enterprise VoIP & Cloud IP-PBX",
        description:
          "High-definition desk phones, SIP session border controllers, analog/digital gateways, and scalable cloud telephony.",
        icon: "phone",
      },
      {
        title: "ERP & Business Automation",
        description:
          "ERPNext implementation, multi-currency financials, automated supply chain, and integrated inventory management.",
        icon: "chart",
      },
      {
        title: "Websites & Mobile Apps",
        description:
          "Custom corporate web platforms, customer self-service portals, and native iOS/Android enterprise applications.",
        icon: "globe",
      },
      {
        title: "CRM & Point of Sale (POS)",
        description:
          "Omnichannel sales pipeline automation, service desk ticketing, retail checkout hardware, and cloud data sync.",
        icon: "cart",
      },
      {
        title: "Managed Infrastructure & NOC",
        description:
          "Continuous telemetry, preventive firmware updates, and 24/7 SLA-backed escalation directly to tier-1 vendor labs.",
        icon: "server",
      },
    ],
    demoTitle: "Explore our enterprise technology stack in action",
    demoDescription:
      "Schedule an architectural sizing session and live hands-on demonstration with our engineering specialists.",
    ctaText: "Book A Demo",
    ctaHref: "/request-demo",
  },
  ar: {
    eyebrow: "نبذة عن فايبيكس تكنولوجيز",
    title: "نعيد تعريف توزيع التكنولوجيا من أجل مستقبل أذكى",
    lead: "نربط المبتكرين العالميين بالمؤسسات الإقليمية في الشرق الأوسط وأفريقيا بالهندسة المعتمدة، والقيمة المضافة المحلية، ودعم القنوات الموثوق.",
    storyParagraphs: [
      "انطلاقاً من شعارنا 'ابتكر عالمك'، تأسست شركة فايبيكس تكنولوجيز كموزع رائد ذي قيمة مضافة لحلول البنية التحتية لتكنولوجيا المعلومات الحيوية للمؤسسات. نسد الفجوة بين كبرى الشركات التكنولوجية العالمية والمؤسسات الإقليمية والجهات الحكومية ومشغلي الاتصالات والشركات الرائدة.",
      "على عكس الموزعين التقليديين، تعمل فايبيكس كشريك استراتيجي وامتداد حقيقي لشركائنا المصنّعين وشبكة الموزعين المعتمدين. يقدم فريقنا من مهندسي الحلول المعتمدين استشارات معمارية متخصصة، وتصميم جداول الكميات، واختبارات إثبات المفهوم PoC، ودعم فني على مدار الساعة بموجب اتفاقيات SLA.",
      "من حماية شبكات المؤسسات الحساسة ونشر أنظمة الاتصال الصوتي IP عالية التوافر إلى تحديث أنظمة ERP وتطوير منصات الويب وتطبيقات الجوال المخصصة، تزود فايبيكس شركاءها بميزة تنافسية استثنائية في الاقتصاد الرقمي المتسارع.",
    ],
    solutionsHeadline: "محفظة حلول تكنولوجيا المعلومات المتكاملة للمؤسسات",
    solutions: [
      {
        title: "الأمن السيبراني وبنية الثقة الصفرية",
        description:
          "جدران حماية متقدمة، كشف واستجابة لنقاط النهاية EDR، إدارة الهوية والوصول، وحماية استباقية للمحيط الرقمي.",
        icon: "shield",
      },
      {
        title: "الاتصالات الصوتية VoIP ومقاسم IP-PBX",
        description:
          "هواتف مكتبية عالية الدقة، بوابات VoIP تناظرية ورقمية، ومقاسم سحابية مرنة توحد اتصالات المؤسسات.",
        icon: "phone",
      },
      {
        title: "أنظمة ERP وأتمتة الأعمال",
        description:
          "تطبيق أنظمة ERPNext، إدارة مالية متعددة العملات، سلاسل إمداد مؤتمتة، وإدارة متطورة للمستودعات.",
        icon: "chart",
      },
      {
        title: "المواقع وتطبيقات الجوال",
        description:
          "منصات ويب مؤسسية مخصصة، بوابات خدمة ذاتية للعملاء، وتطبيقات جوال ذكية لنظامي iOS و Android.",
        icon: "globe",
      },
      {
        title: "إدارة علاقات العملاء CRM ونقاط البيع POS",
        description:
          "أتمتة مسارات المبيعات وخدمة العملاء، أجهزة كاشير حديثة، ومزامنة لحظية للبيانات مع الأنظمة المركزية.",
        icon: "cart",
      },
      {
        title: "الخدمات المُدارة ومراقبة الشبكات NOC",
        description:
          "متابعة استباقية للأداء، تحديثات برمجية منتظمة، ودعم فني على مدار الساعة بمسارات تصعيد مباشرة للمصنّعين.",
        icon: "server",
      },
    ],
    demoTitle: "استكشف منظومتنا التقنية للمؤسسات على أرض الواقع",
    demoDescription:
      "احجز جلسة لتقييم وتصميم البنية التقنية، وعرضًا عمليًا مباشرًا مع خبراء الهندسة لدينا.",
    ctaText: "احجز عرضًا توضيحيًا",
    ctaHref: "/request-demo",
  },
};

const fallbackPresence: Record<Locale, PresenceCountry[]> = {
  en: [
    {
      id: "uae",
      code: "AE",
      countryName: "United Arab Emirates",
      capitalCity: "Dubai",
      role: "Regional Headquarters & Strategic Logistics Hub",
      address: "Dubai Silicon Oasis / Business Bay, Dubai, UAE",
      phone: "+971 4 000 0000",
      email: "uae@veipex.com",
    },
    {
      id: "saudi-arabia",
      code: "SA",
      countryName: "Saudi Arabia",
      capitalCity: "Riyadh",
      role: "KSA Enterprise & Channel Distribution Center",
      address: "King Fahd Road, Riyadh, Kingdom of Saudi Arabia",
      phone: "+966 11 000 0000",
      email: "ksa@veipex.com",
    },
    {
      id: "egypt",
      code: "EG",
      countryName: "Egypt",
      capitalCity: "Cairo",
      role: "North Africa Operations & Technical Delivery Hub",
      address: "Smart Village / New Cairo, Cairo, Egypt",
      phone: "+20 2 0000 0000",
      email: "egypt@veipex.com",
    },
    {
      id: "kenya",
      code: "KE",
      countryName: "Kenya",
      capitalCity: "Nairobi",
      role: "East Africa Regional Expansion & Channel Support",
      address: "Westlands / Upper Hill, Nairobi, Kenya",
      phone: "+254 20 000 0000",
      email: "kenya@veipex.com",
    },
  ],
  ar: [
    {
      id: "uae",
      code: "AE",
      countryName: "الإمارات العربية المتحدة",
      capitalCity: "دبي",
      role: "المقر الإقليمي الرئيسي ومركز العمليات اللوجستية",
      address: "واحة دبي للسيليكون / الخليج التجاري، دبي، الإمارات",
      phone: "+971 4 000 0000",
      email: "uae@veipex.com",
    },
    {
      id: "saudi-arabia",
      code: "SA",
      countryName: "المملكة العربية السعودية",
      capitalCity: "الرياض",
      role: "مركز توزيع قنوات الأعمال والمشاريع المؤسسية في المملكة",
      address: "طريق الملك فهد، الرياض، المملكة العربية السعودية",
      phone: "+966 11 000 0000",
      email: "ksa@veipex.com",
    },
    {
      id: "egypt",
      code: "EG",
      countryName: "جمهورية مصر العربية",
      capitalCity: "القاهرة",
      role: "مركز عمليات شمال أفريقيا والتسليم الهندسي والتقني",
      address: "القرية الذكية / القاهرة الجديدة، القاهرة، مصر",
      phone: "+20 2 0000 0000",
      email: "egypt@veipex.com",
    },
    {
      id: "kenya",
      code: "KE",
      countryName: "كينيا",
      capitalCity: "نيروبي",
      role: "مركز التوسع الإقليمي ودعم قنوات التوزيع في شرق أفريقيا",
      address: "ويستلاندز / أبر هيل، نيروبي، كينيا",
      phone: "+254 20 000 0000",
      email: "kenya@veipex.com",
    },
  ],
};

const fallbackQuoteAchievements: Record<Locale, QuoteAchievementsData> = {
  en: {
    quote:
      "We redefine technology distribution for a smarter future — connecting global innovators with regional enterprises. Our commitment is to ensure regional organizations receive not just cutting-edge technology, but true engineering depth, dependable local compliance, and unwavering channel trust.",
    author: "Executive Leadership Team",
    authorTitle: "Veipex Technologies",
    stats: [
      { value: 250, suffix: "+", label: "Active Channel Partners" },
      { value: 15, suffix: "+", label: "Global Technology Innovators" },
      { value: 99, suffix: ".9%", label: "Support SLA Commitment" },
      { value: 18, suffix: "+", label: "Years Collective Leadership" },
      { value: 5000, suffix: "+", label: "Deployed Enterprise Endpoints" },
      { value: 4, label: "Regional Operating Hubs" },
    ],
  },
  ar: {
    quote:
      "نعيد تعريف توزيع التكنولوجيا من أجل مستقبل أذكى — نربط المبتكرين العالميين بالمؤسسات الإقليمية. التزامنا هو تمكين المؤسسات الإقليمية ليس فقط من أحدث التقنيات، بل بعمق هندسي حقيقي، وامتثال محلي موثوق، وشراكة راسخة مبنية على الثقة المتبادلة.",
    author: "فريق الإدارة التنفيذية",
    authorTitle: "فايبيكس تكنولوجيز",
    stats: [
      { value: 250, suffix: "+", label: "شريك وموزع معتمد" },
      { value: 15, suffix: "+", label: "مبتكر ومصنّع تكنولوجي عالمي" },
      { value: 99, suffix: ".9%", label: "نسبة الالتزام باتفاقيات SLA" },
      { value: 18, suffix: "+", label: "عاماً من الخبرة القيادية المشتركة" },
      { value: 5000, suffix: "+", label: "نظام ونقطة اتصال منشورة" },
      { value: 4, label: "مراكز تشغيل إقليمية" },
    ],
  },
};

const fallbackMissionVisionValues: Record<Locale, MissionVisionValueItem[]> = {
  en: [
    {
      id: "mission",
      tag: "Our Mission",
      title: "Empowering Regional Enterprises Through Smarter Distribution",
      description:
        "To accelerate digital transformation across the Middle East and Africa by distributing best-in-class, battle-tested IT infrastructure. We empower our channel partners with certified pre-sales architecture, reliable logistics, and 24/7 technical support that ensures operational excellence.",
      icon: "sparkles",
      highlights: [
        "Curated portfolio of vetted global technology leaders",
        "Deep technical pre-sales & proof-of-concept enablement",
        "Uncompromising channel loyalty — we never compete with partners",
      ],
    },
    {
      id: "vision",
      tag: "Our Vision",
      title: "To Be the Most Trusted Value-Added Technology Distributor",
      description:
        "To stand as the Middle East and Africa's premier technology gateway — recognized globally by manufacturers for market leadership and trusted regionally by enterprises for delivering secure, resilient, and future-proof digital infrastructure.",
      icon: "globe",
      highlights: [
        "Regional presence across Egypt, Saudi Arabia, UAE, and Kenya",
        "Driving next-gen zero trust, unified telecom, and cloud ERP",
        "Empowering regional economic growth through digital innovation",
      ],
    },
    {
      id: "values",
      tag: "Our Values",
      title: "Principles That Anchor Every Partnership We Build",
      description:
        "Our reputation is built on transparent relationships, deep technical rigor, and consistent delivery. We hold ourselves to the highest ethical and engineering benchmarks, treating every partner's success as our own.",
      icon: "shield",
      highlights: [
        "Integrity & Transparency in every commercial interaction",
        "Engineering Rigor and continuous certification",
        "Long-term Partner Mutual Prosperity over short-term gain",
      ],
    },
  ],
  ar: [
    {
      id: "mission",
      tag: "رسالتنا",
      title: "تمكين المؤسسات الإقليمية عبر توزيع أذكى للتكنولوجيا",
      description:
        "تسريع التحول الرقمي في الشرق الأوسط وأفريقيا عبر توزيع بنية تحتية لتكنولوجيا المعلومات معتمدة ومثبتة الكفاءة عالميًا. نمكّن شركاءنا بهندسة ما قبل البيع المعتمدة، والخدمات اللوجستية الموثوقة، والدعم الفني المستمر الذي يضمن تميز العمليات.",
      icon: "sparkles",
      highlights: [
        "محفظة منتقاة بعناية لكبرى الشركات التكنولوجية العالمية",
        "دعم هندسي متعمق لما قبل البيع واختبارات إثبات المفهوم PoC",
        "التزام مطلق بالولاء لشركاء القنوات — لا ننافس شركاءنا أبدًا",
      ],
    },
    {
      id: "vision",
      tag: "رؤيتنا",
      title: "أن نكون موزع التكنولوجيا ذي القيمة المضافة الأكثر موثوقية",
      description:
        "أن نقف كالبوابة التكنولوجية الأولى والأكثر موثوقية في الشرق الأوسط وأفريقيا — معترف بنا عالمياً من كبرى الشركات المصنعة لريادة السوق، وموثوق بنا إقليمياً لتقديم بنية رقمية آمنة ومرنة ومستدامة للأعمال.",
      icon: "globe",
      highlights: [
        "حضور إقليمي فاعل في مصر، السعودية، الإمارات، وكينيا",
        "قيادة حلول الثقة الصفرية والاتصالات الموحدة وأنظمة ERP السحابية",
        "تمكين النمو الاقتصادي الإقليمي من خلال الابتكار الرقمي",
      ],
    },
    {
      id: "values",
      tag: "قيمنا",
      title: "المبادئ التي ترتكز عليها كل شراكة نبنيها",
      description:
        "بنينا سمعتنا المؤسسية على العلاقات الشفافة، والصرامة الهندسية العالية، والوفاء المستمر بالعهود. نلتزم بأعلى المعايير الأخلاقية والمهنية، معتبرين نجاح كل شريك نجاحاً مباشراً لنا.",
      icon: "shield",
      highlights: [
        "النزاهة والشفافية المطلقة في كل تعامل تجاري وهندسي",
        "التميز التقني والحرص على التدريب والشهادات المعتمدة",
        "النمو المشترك المستدام مع شركائنا وتقديم القيمة الحقيقية",
      ],
    },
  ],
};

// ==========================================
// API-Driven Fetchers (with ERPNext wiring)
// ==========================================

export async function getAboutOverview(
  locale: Locale,
): Promise<AboutOverviewData> {
  if (isErpConfigured()) {
    try {
      // Future ERPNext DocType hook: e.g. "Website Page About"
      // const records = await getLocalizedList("About Page Overview", locale, ...);
    } catch {
      // Fallback
    }
  }
  return fallbackOverview[locale];
}

export async function getRegionalPresence(
  locale: Locale,
): Promise<PresenceCountry[]> {
  if (isErpConfigured()) {
    try {
      const records = await getLocalizedList<ERPPresence>(
        "Veipex-Presence",
        locale,
        [
          "name",
          "country_name",
          "country_code",
          "phone",
          "email",
          "address",
          "country_image",
        ],
        { limit: 100, orderBy: "modified desc" },
        { tags: ["presence"] },
      );
      const presence = records
        .map((record): PresenceCountry | null => {
          const countryName = record.country_name?.trim();
          const code = getPresenceCountryCode(record.country_code, countryName);
          if (!countryName || !code) return null;

          return {
            id: record.name,
            countryName,
            code,
            address: record.address?.trim() || undefined,
            phone: record.phone?.trim() || undefined,
            email: record.email?.trim() || undefined,
            countryImage: erpFileUrl(record.country_image) ?? undefined,
          };
        })
        .filter((record): record is PresenceCountry => record !== null)
        .sort((a, b) => {
          const aIsEgypt = a.countryName.trim().toLowerCase() === "egypt";
          const bIsEgypt = b.countryName.trim().toLowerCase() === "egypt";
          return Number(bIsEgypt) - Number(aIsEgypt);
        });

      if (presence.length > 0) return presence;
    } catch {
      // Fallback
    }
  }
  return fallbackPresence[locale];
}

function getPresenceCountryCode(
  countryCode?: string,
  countryName?: string,
): PresenceCountry["code"] | null {
  const value = `${countryCode ?? ""} ${countryName ?? ""}`.toLowerCase();
  if (/\b(ae|uae|united arab emirates|الإمارات)\b/.test(value)) return "AE";
  if (/\b(eg|egypt|مصر)\b/.test(value)) return "EG";
  if (/\b(ke|kenya|كينيا)\b/.test(value)) return "KE";
  if (/\b(sa|ksa|saudi arabia|السعودية)\b/.test(value)) return "SA";
  return null;
}

export async function getQuoteAchievements(
  locale: Locale,
): Promise<QuoteAchievementsData> {
  if (isErpConfigured()) {
    try {
      // Future ERPNext DocType hook: e.g. "About Achievements"
    } catch {
      // Fallback
    }
  }
  return fallbackQuoteAchievements[locale];
}

export async function getMissionVisionValues(
  locale: Locale,
): Promise<MissionVisionValueItem[]> {
  if (isErpConfigured()) {
    try {
      // Future ERPNext DocType hook: e.g. "Company Values"
    } catch {
      // Fallback
    }
  }
  return fallbackMissionVisionValues[locale];
}
