import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

// Data services (API-driven / ERPNext-backed with fallback)
import { getHomeTechnologies } from "@/lib/data/technology";
import { getHomeServices } from "@/lib/data/services";
import { getHomeSubItemLists } from "@/lib/data/products";
import { getAboutOverview } from "@/lib/data/about";
import { getLatestEvents } from "@/lib/data/events";
import { getLatestBlogs } from "@/lib/data/blogs";
import { getTeamMembers } from "@/lib/data/team";
import { getHomeFaqs } from "@/lib/data/faqs";

// Home components
import { HomeHero } from "@/components/home/HomeHero";
import { WhoWeAre } from "@/components/home/WhoWeAre";
import { SolutionsCta } from "@/components/home/SolutionsCta";
import { HomeTechnologies } from "@/components/home/HomeTechnologies";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeProducts } from "@/components/home/HomeProducts";
import { WhyPartner } from "@/components/home/WhyPartner";
import { OurValues } from "@/components/home/OurValues";
import { LatestEvents } from "@/components/home/LatestEvents";
import { LatestBlogs } from "@/components/home/LatestBlogs";
import { OurTeam } from "@/components/home/OurTeam";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { PartnerGallery } from "@/components/PartnerGallery/PartnerGallery";
import { partners } from "@/components/PartnerGallery/partners";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  // Fetch dictionary + all API-driven sections in parallel
  const [
    dict,
    technologies,
    services,
    products,
    overview,
    events,
    blogs,
    team,
    faqs,
  ] = await Promise.all([
    getDictionary(lang),
    getHomeTechnologies(lang),
    getHomeServices(lang),
    getHomeSubItemLists(lang),
    getAboutOverview(lang),
    getLatestEvents(lang),
    getLatestBlogs(lang),
    getTeamMembers(lang),
    getHomeFaqs(lang),
  ]);

  const h = dict.home;
  const learnMore = dict.cta.learnMore;

  return (
    <>
      {/* 1. Hero — animated hero with content swiper / carousel */}
      <HomeHero
        locale={lang}
        eyebrow={h.hero.eyebrow}
        headlinePrefix={h.hero.headlinePrefix}
        headlineHighlight={h.hero.headlineHighlight}
        headlineBody={h.hero.headlineBody}
        ctaLabel={h.hero.cta}
        ctaHref="/contact-us"
        slides={h.hero.slides}
      />

      {/* 2. Who We Are — photo + content block introducing the company, Learn More */}
      <WhoWeAre
        locale={lang}
        eyebrow={h.whoWeAre.eyebrow}
        title={h.whoWeAre.title}
        p1={h.whoWeAre.p1}
        p2={h.whoWeAre.p2}
        cta={h.whoWeAre.cta}
        imageAlt={h.whoWeAre.imageAlt}
      />

      {/* 4. Technologies — 4 cards (Business Applications, Cyber Security, etc.), API-driven */}
      <HomeTechnologies
        locale={lang}
        eyebrow={h.technologies.eyebrow}
        title={h.technologies.title}
        description={h.technologies.description}
        learnMoreLabel={learnMore}
        technologies={technologies}
      />

      {/* 5. Services — services pulled from API, scroll to anchor on /services */}
      <HomeServices
        locale={lang}
        eyebrow={h.services.eyebrow}
        title={h.services.title}
        description={h.services.description}
        learnMoreLabel={learnMore}
        services={services}
        demoTitle={overview.demoTitle}
        demoDescription={overview.demoDescription}
        demoCtaText={overview.ctaText}
        demoCtaHref={overview.ctaHref}
      />

      {/* 3. Get in touch with our solutions team — text + CTA button "Request a demo" */}
      <SolutionsCta
        locale={lang}
        eyebrow={h.solutionsCta.eyebrow}
        title={h.solutionsCta.title}
        description={h.solutionsCta.description}
        cta={h.solutionsCta.cta}
      />

      {/* 6. Products — Sub-Item List cards from ERPNext-backed hierarchy */}
      <HomeProducts
        locale={lang}
        eyebrow={h.products.eyebrow}
        title={h.products.title}
        description={h.products.description}
        learnMoreLabel={learnMore}
        products={products}
      />

      {/* 7. Why Partner with Veipex Technology — content block, links to /partners */}
      <WhyPartner
        locale={lang}
        eyebrow={h.whyPartner.eyebrow}
        title={h.whyPartner.title}
        description={h.whyPartner.description}
        vendorHeading={h.whyPartner.trustedTechnologies}
        cta={h.whyPartner.cta}
        reasons={
          h.whyPartner.reasons as {
            icon: import("@/lib/content/types").IconName;
            title: string;
            description: string;
          }[]
        }
      />

      <PartnerGallery partners={partners} />

      {/* 8. Our Values — content block (values grid) */}
      {/* <OurValues
        eyebrow={h.values.eyebrow}
        title={h.values.title}
        description={h.values.description}
        items={
          h.values.items as {
            icon: import("@/lib/content/types").IconName;
            title: string;
            description: string;
          }[]
        }
      /> */}

      {/* 9. Latest Events — latest 3 events, API-driven */}
      <LatestEvents
        locale={lang}
        eyebrow={h.events.eyebrow}
        title={h.events.title}
        description={h.events.description}
        viewAllLabel={h.events.viewAll}
        learnMoreLabel={learnMore}
        events={events}
      />

      {/* 10. Latest Blogs — latest 3 blog posts, API-driven */}
      {/* <LatestBlogs
        locale={lang}
        eyebrow={h.blogs.eyebrow}
        title={h.blogs.title}
        description={h.blogs.description}
        viewAllLabel={h.blogs.viewAll}
        learnMoreLabel={learnMore}
        blogs={blogs}
      /> */}

      {/* 11. Our Team — leadership team section (photos, names, roles) */}
      {/* <OurTeam
        eyebrow={h.team.eyebrow}
        title={h.team.title}
        description={h.team.description}
        team={team}
      /> */}

      {/* 12. FAQ — 3 most common questions, accordion style */}
      <HomeFaqSection
        locale={lang}
        eyebrow={h.faq.eyebrow}
        title={h.faq.title}
        description={h.faq.description}
        viewAllLabel={h.faq.viewAll}
        faqs={faqs}
      />

      {/* 13. Footer (already part of app/[lang]/layout.tsx, includes newsletter subscribe) */}
    </>
  );
}
