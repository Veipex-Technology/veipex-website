import type { Metadata, Viewport } from "next";
import { Cairo, Poppins } from "next/font/google";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer/Footer";
import { Header } from "@/components/layout/header/Header";
import { WpBakeryCtaReveal } from "@/components/ui/WpBakeryCtaReveal";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import {
  getProductMenu,
  getServiceMenu,
  getSiteSettings,
  getTechnologyMenu,
} from "@/lib/content/service";
import { getDirection, isLocale, localeMeta, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildNavigation, routes } from "@/lib/navigation";
import "../globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://veipex.com";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#5A43C1",
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: dict.meta.defaultTitle,
      template: `%s | ${dict.meta.siteName}`,
    },
    description: dict.meta.defaultDescription,
    applicationName: dict.meta.siteName,
    alternates: {
      canonical: `/${lang}`,
      languages: { en: "/en", ar: "/ar", "x-default": "/en" },
    },
    openGraph: {
      type: "website",
      siteName: dict.meta.siteName,
      title: dict.meta.defaultTitle,
      description: dict.meta.defaultDescription,
      locale: localeMeta[lang].ogLocale,
      url: `/${lang}`,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, settings, products, technologies, services] = await Promise.all([
    getDictionary(lang),
    getSiteSettings(lang),
    getProductMenu(lang),
    getTechnologyMenu(lang),
    getServiceMenu(lang),
  ]);
  const navItems = buildNavigation(dict, { products, technologies, services });

  return (
    <html
      lang={lang}
      dir={getDirection(lang)}
      className={`${poppins.variable} ${cairo.variable}`}
      // The script below adds a "js" class to <html> before hydration
      suppressHydrationWarning
    >
      <body>
        <Script id="js-class" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>

        <a href="#main" className="skip-link">
          {dict.a11y.skipToContent}
        </a>
        <Header
          locale={lang}
          items={navItems}
          cta={{ label: dict.cta.reachUs, href: routes.contact }}
          labels={{
            home: dict.a11y.home,
            mainNav: dict.a11y.mainNav,
            openMenu: dict.a11y.openMenu,
            closeMenu: dict.a11y.closeMenu,
            switchLanguage: dict.a11y.switchLanguage,
          }}
          menuLabels={dict.menu}
        />
        <main id="main">{children}</main>
        <Footer
          locale={lang}
          dict={dict}
          settings={settings}
          items={navItems}
        />
        <WpBakeryCtaReveal />
        {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ? (
          <WhatsAppButton
            phone={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}
            label={dict.a11y.whatsapp}
          />
        ) : null}
      </body>
    </html>
  );
}
