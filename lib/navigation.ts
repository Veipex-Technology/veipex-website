import type { MenuNode } from "@/lib/content/types";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

export const routes = {
  home: "/",
  products: "/products",
  technologies: "/technologies",
  services: "/services",
  partners: "/partners",
  about: "/about-us",
  contact: "/contact-us",
  privacy: "/privacy-policy",
  terms: "/terms",
} as const;

export const productHref = (...slugs: string[]) =>
  `${routes.products}/${slugs.map(encodeURIComponent).join("/")}`;
export const technologyHref = (slug: string) =>
  `${routes.technologies}/${encodeURIComponent(slug)}`;
export const serviceHref = (slug: string) =>
  `${routes.services}#${encodeURIComponent(slug)}`;

export type NavLinkItem = {
  title: string;
  href: string;
  image?: string | null;
  icon?: string | null;
};

export type NavItem =
  | { kind: "link"; id: string; label: string; href: string }
  | { kind: "mega"; id: string; label: string; href: string; tree: MenuNode[] }
  | {
      kind: "dropdown";
      id: string;
      label: string;
      items: NavLinkItem[];
      /** Optional "view all" link shown under the list */
      overview?: { label: string; href: string };
    };

type MenuData = {
  products: MenuNode[];
  technologies: MenuNode[];
  services: MenuNode[];
};

export function resourceLinks(dict: Dictionary): NavLinkItem[] {
  return [
    { title: dict.resources.blog, href: "/blog", icon: "newspaper" },
    { title: dict.resources.events, href: "/events", icon: "calendar" },
    { title: dict.resources.faq, href: "/faq", icon: "help" },
    { title: dict.resources.ourTeam, href: "/our-team", icon: "users" },
    { title: dict.resources.contactUs, href: routes.contact, icon: "mail" },
    { title: dict.resources.career, href: "/career", icon: "briefcase" },
  ];
}

/** Single source for the header, mobile drawer and footer navigation. */
export function buildNavigation(dict: Dictionary, data: MenuData): NavItem[] {
  const toLinks = (
    nodes: MenuNode[],
    href: (slug: string) => string,
  ): NavLinkItem[] =>
    nodes.map((n) => ({
      title: n.title,
      href: href(n.slug),
      image: n.image,
      icon: n.icon,
    }));

  return [
    // 1. Home
    { kind: "link", id: "home", label: dict.nav.home, href: routes.home },

    // 2. About Us
    { kind: "link", id: "about", label: dict.nav.about, href: routes.about },

    // 3. Products
    {
      kind: "mega",
      id: "products",
      label: dict.nav.products,
      href: routes.products,
      tree: data.products,
    },

    // 4. Technologies
    {
      kind: "dropdown",
      id: "technologies",
      label: dict.nav.technologies,
      items: toLinks(data.technologies, technologyHref),
      overview: { label: dict.menu.allTechnologies, href: routes.technologies },
    },

    // 5. Services
    {
      kind: "dropdown",
      id: "services",
      label: dict.nav.services,
      items: toLinks(data.services, serviceHref),
      overview: { label: dict.menu.allServices, href: routes.services },
    },

    // 6. Partners
    {
      kind: "link",
      id: "partners",
      label: dict.nav.partners,
      href: routes.partners,
    },

    // 7. Resources
    {
      kind: "dropdown",
      id: "resources",
      label: dict.nav.resources,
      items: resourceLinks(dict),
    },
  ];
}

/** Whether `pathname` (already locale-prefixed) is at or below `href` (locale-less). */
export function isActivePath(
  pathname: string | null,
  locale: string,
  href: string,
) {
  if (!pathname) return false;
  const base = href.split("#")[0];
  const full = base === "/" ? `/${locale}` : `/${locale}${base}`;
  return base === "/"
    ? pathname === full
    : pathname === full || pathname.startsWith(`${full}/`);
}
