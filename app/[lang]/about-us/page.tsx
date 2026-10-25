import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

// Data services (API-driven / ERPNext-backed with fallback)
import {
  getAboutOverview,
  getRegionalPresence,
  getQuoteAchievements,
  getMissionVisionValues,
} from "@/lib/data/about";
import { getTeamMembers } from "@/lib/data/team";

// Section components
import { AboutHeader } from "@/components/about/AboutHeader";
import { AboutOverview } from "@/components/about/AboutOverview";
import { AboutPresence } from "@/components/about/AboutPresence";
import { AboutQuoteAchievements } from "@/components/about/AboutQuoteAchievements";
import { AboutMissionVision } from "@/components/about/AboutMissionVision";
import { CoreValues } from "@/components/about/CoreValues";
import { CeoMessage } from "@/components/about/CeoMessage";
import { AboutSolutionsPortfolio } from "@/components/about/AboutSolutionsPortfolio";
import { AboutCtaBand } from "@/components/about/AboutCtaBand";
import { OurTeam } from "@/components/home/OurTeam";

type AboutPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);

  return {
    title: dict.aboutPage.header.title,
    description: dict.aboutPage.header.description,
    alternates: {
      canonical: `/${lang}/about-us`,
      languages: {
        en: "/en/about-us",
        ar: "/ar/about-us",
        "x-default": "/en/about-us",
      },
    },
    openGraph: {
      title: `${dict.aboutPage.header.title} | ${dict.meta.siteName}`,
      description: dict.aboutPage.header.description,
      url: `/${lang}/about-us`,
    },
  };
}

export default async function AboutUsPage({ params }: AboutPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  // Fetch dictionary and API-driven sections in parallel
  const [
    dict,
    overview,
    presence,
    quoteAchievements,
    missionVisionValues,
    team,
  ] = await Promise.all([
    getDictionary(lang),
    getAboutOverview(lang),
    getRegionalPresence(lang),
    getQuoteAchievements(lang),
    getMissionVisionValues(lang),
    getTeamMembers(lang),
  ]);

  const p = dict.aboutPage;
  const missionVisionItems = missionVisionValues.filter(
    (item) => item.id !== "values",
  );
  const coreValuesItem = missionVisionValues.find(
    (item) => item.id === "values",
  );

  return (
    <>
      {/* 1. Page header/banner with prominent primary "Book A Demo" CTA */}
      {/* <AboutHeader
        locale={lang}
        eyebrow={p.header.eyebrow}
        title={p.header.title}
        description={p.header.description}
        bookDemoLabel={p.header.bookDemo}
        exploreSolutionsLabel={p.header.exploreSolutions}
        highlights={p.header.highlights}
      /> */}

      {/* 2. About Us (Veipex Overview) — API-driven rich text/content block + solutions portfolio + demo banner */}
      <AboutOverview locale={lang} data={overview} />

      {/* 5. Mission & Vision — two-panel layout, API-driven */}
      <AboutMissionVision
        eyebrow={p.missionVision.eyebrow}
        title={p.missionVision.title}
        description={p.missionVision.description}
        items={missionVisionItems}
      />

      {/* 5b. Core Values — standalone section, placeholder layout */}
      {coreValuesItem ? (
        <CoreValues item={coreValuesItem} locale={lang} />
      ) : null}

      {/* 5c. CEO Word — static bilingual message and optional local portrait */}
      <CeoMessage locale={lang} />

      {/* 6. Solutions Portfolio — the enterprise technology layers supported by Veipex */}
      {/* <AboutSolutionsPortfolio
        title={overview.solutionsHeadline}
        description={p.solutions.description}
        solutions={overview.solutions}
      /> */}

      {/* 3. Our Presence — grid of countries VEIPEX operates in (Egypt, Saudi Arabia, UAE, Kenya), API-driven */}
      <AboutPresence
        eyebrow={p.presence.eyebrow}
        title={p.presence.title}
        description={p.presence.description}
        activeBadge={p.presence.activeBadge}
        countries={presence}
      />

      {/* 4. Quote + Achievements Counter — highlighted quote alongside animated stats counter */}
      <AboutQuoteAchievements
        eyebrow={p.quote.eyebrow}
        title={p.quote.title}
        data={quoteAchievements}
      />

      {/* 6. Our Team — leadership team members from ERPNext, with localized fallback data */}
      {/* <OurTeam
        eyebrow={p.team.eyebrow}
        title={p.team.title}
        description={p.team.description}
        team={team}
      /> */}

      {/* Prominent Closing CTA Band */}
      <AboutCtaBand
        locale={lang}
        eyebrow={p.cta.eyebrow}
        title={p.cta.title}
        description={p.cta.description}
        bookDemoLabel={p.cta.bookDemo}
        contactUsLabel={p.cta.contactUs}
      />
    </>
  );
}
