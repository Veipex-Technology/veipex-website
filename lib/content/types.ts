export type IconName =
  | "shield"
  | "phone"
  | "server"
  | "chart"
  | "globe"
  | "mobile"
  | "users"
  | "cart"
  | "handshake"
  | "store"
  | "chip"
  | "building"
  | "sparkles"
  | "support"
  | "layers"
  | "check"
  | "cloud"
  | "wifi"
  | "wrench"
  | "graduation"
  | "code"
  | "lock"
  | "newspaper"
  | "calendar"
  | "help"
  | "mail"
  | "briefcase"
  | "user";

export type FrappeIconField = {
  custom_icon?: string | null;
};

export type Link = { label: string; href: string };

/** A node in a navigation tree (e.g. Product Category → Item → Sub-Item). `icon` is shown when there's no image. */
export type MenuNode = {
  slug: string;
  title: string;
  description?: string | null;
  image?: string | null;
  icon?: string | null;
  children?: MenuNode[];
};

export type Solution = {
  slug: string;
  title: string;
  summary: string;
  icon: IconName;
  image?: string | null;
};

export type FeatureItem = {
  title: string;
  description: string;
  icon: IconName;
};

export type TechnologyCard = {
  slug: string;
  title: string;
  description: string;
  icon: string | null;
  image?: string | null;
  href: string;
};

export type ServiceCard = {
  slug: string;
  title: string;
  description: string;
  icon: string | null;
  image?: string | null;
  href: string;
};

export type ProductSubItemList = {
  slug: string;
  title: string;
  category?: string | null;
  description: string;
  image?: string | null;
  icon?: string | null;
  href: string;
};

export type EventItem = {
  slug: string;
  title: string;
  date: string;
  location: string;
  description: string;
  image?: string | null;
  icon?: string | null;
  badge?: string;
  href: string;
};

export type BlogItem = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  image?: string | null;
  icon?: string | null;
  href: string;
  isEvent?: boolean;
  eventDate?: string;
  eventLocation?: string;
  canRegister?: boolean;
  isOwnedByUs?: boolean;
  author?: string;
};

export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  image?: string | null;
  icon?: string | null;
  linkedin?: string;
};

export type HomeFaq = {
  id: string;
  question: string;
  answer: string;
  category?: string | null;
};

export type ValueItem = {
  title: string;
  description: string;
  icon: IconName;
};

export type HomeContent = {
  hero: {
    eyebrow: string;
    title: string;
    highlight: string;
    description: string;
    primaryCta: Link;
    secondaryCta: Link;
    image?: string | null;
  };
  solutionsIntro: { eyebrow: string; title: string; description: string };
  audiences: {
    eyebrow: string;
    title: string;
    description: string;
    items: FeatureItem[];
  };
  whyUs: {
    eyebrow: string;
    title: string;
    description: string;
    items: FeatureItem[];
  };
  cta: { title: string; description: string; primary: Link; secondary: Link };
};

export type SiteSettings = {
  email?: string;
  phone?: string;
  address?: string;
  socials: {
    platform: "linkedin" | "x" | "facebook" | "instagram" | "youtube";
    url: string;
  }[];
};
