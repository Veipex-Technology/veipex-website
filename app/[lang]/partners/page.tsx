import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { OnboardingAccordion } from "@/components/partners/OnboardingAccordion";
import { ServicesGridReveal } from "@/components/partners/ServicesGridReveal";
import { getPartnerCategories, getPartners } from "@/lib/data/partners";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import PartnerGallery from "./PartnerGallery";
import styles from "./page.module.css";

type PartnersPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: PartnersPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.partnersPage.title,
    description: dict.partnersPage.description,
    alternates: {
      canonical: `/${lang}/partners`,
      languages: {
        en: "/en/partners",
        ar: "/ar/partners",
        "x-default": "/en/partners",
      },
    },
  };
}

export default async function PartnersPage({ params }: PartnersPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, categories, partners] = await Promise.all([
    getDictionary(lang),
    getPartnerCategories(lang),
    getPartners(lang),
  ]);
  const page = dict.partnersPage;
  const partnerHref = localizedPath(lang, "/request-demo?type=partner");

  return (
    <>
      <header className={styles.hero} aria-labelledby="partners-title">
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{page.hero.eyebrow}</p>
            <h1 id="partners-title" className={styles.heroTitle}>
              {page.hero.titleLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
            <p className={styles.heroDescription}>
              {page.hero.descriptionLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <div className={styles.heroActions}>
              <ButtonLink href={partnerHref} size="lg" icon="arrow">
                {page.becomePartner}
              </ButtonLink>
              <a
                className={styles.phoneLink}
                href={`tel:${page.hero.phoneHref}`}
              >
                <span className={styles.phoneIcon} aria-hidden="true">
                  <Icon name="phone" size={18} />
                </span>
                <span>
                  <small>{page.hero.callUs}</small>
                  <strong>{page.hero.phoneNumber}</strong>
                </span>
              </a>
            </div>
          </div>
          <div
            className={styles.heroPlaceholder}
            role="img"
            aria-label={page.hero.imageAlt}
          />
        </div>
      </header>

      <main>
        <section
          className={`section ${styles.approach}`}
          aria-labelledby="approach-title"
        >
          <div className={`container ${styles.approachHeader}`}>
            <div>
              <p className="eyebrow">{page.approach.eyebrow}</p>
              <h2 id="approach-title">{page.approach.title}</h2>
            </div>
            <p>{page.approach.description}</p>
          </div>
          <PartnerGallery
            categories={categories}
            partners={partners}
            allLabel={page.allLabel}
            emptyLabel={page.emptyLabel}
            filterAriaLabel={page.filterAriaLabel}
            isRtl={lang === "ar"}
          />
        </section>

        <section
          className={`section ${styles.story}`}
          aria-labelledby="story-title"
        >
          <div className={`container ${styles.storyGrid}`}>
            <div className={styles.collage} aria-label={page.story.imageAlt}>
              <div
                className={`${styles.imagePlaceholder} ${styles.collageMain}`}
                aria-hidden="true"
              >
                <Image
                  src="/images/partnership 1 black.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 900px) 100vw, 560px"
                  quality={85}
                  className={styles.collagePhoto}
                />
              </div>
              <div className={styles.collageBottom}>
                <div className={styles.statTile}>
                  <strong>{partners.length}</strong>
                  <span>{page.story.partnerStatLabel}</span>
                </div>
                <div
                  className={`${styles.imagePlaceholder} ${styles.collageSmall}`}
                  aria-hidden="true"
                >
                  <Image
                    src="/images/PARTNER.jpg"
                    alt=""
                    fill
                    sizes="(max-width: 900px) 100vw, 360px"
                    quality={85}
                    className={styles.collagePhoto}
                  />
                </div>
              </div>
            </div>

            <div className={styles.storyCopy}>
              <p className="eyebrow">{page.story.eyebrow}</p>
              <h2 id="story-title">{page.story.title}</h2>
              <p className={styles.storyDescription}>
                {page.story.description}
              </p>
              <div className={styles.storyActions}>
                <ButtonLink
                  href={localizedPath(lang, "/about-us")}
                  variant="secondary"
                  icon="arrow"
                >
                  {page.story.moreAbout}
                </ButtonLink>
                <div className={styles.ceo}>
                  <span className={styles.ceoAvatar} aria-hidden="true" />
                  <span>
                    <strong>{page.story.ceoName}</strong>
                    <small>{page.story.ceoTitle}</small>
                  </span>
                </div>
              </div>
              <div className={styles.storyCards}>
                <div className={styles.ratingCard}>
                  <strong>{page.story.satisfaction}</strong>
                  <span>{page.story.satisfactionLabel}</span>
                </div>
                <div className={styles.skillsCard}>
                  <strong>{page.story.skillsTitle}</strong>
                  <div className={styles.skillTags}>
                    {page.story.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className={`section ${styles.services}`}
          aria-labelledby="services-title"
        >
          <div className={`container ${styles.servicesHeader}`}>
            <div>
              <p className="eyebrow">{page.services.eyebrow}</p>
              <h2 id="services-title">{page.services.title}</h2>
            </div>
            <p>{page.services.description}</p>
          </div>
          <ServicesGridReveal
            services={page.services.items.map((service) => ({
              ...service,
              icon: service.icon as IconName,
            }))}
            gridClassName={`container ${styles.servicesGrid}`}
            cardClassName={styles.serviceCard}
            iconClassName={styles.serviceIcon}
            readyClassName={styles.servicesGridReady}
            revealedClassName={styles.servicesGridRevealed}
            animatingClassName={styles.servicesGridAnimating}
          />
        </section>

        <section
          className={`section ${styles.onboarding}`}
          aria-labelledby="onboarding-title"
        >
          <div className={`container ${styles.onboardingGrid}`}>
            <div className={styles.onboardingIntro}>
              <p className="eyebrow">{page.onboarding.eyebrow}</p>
              <h2 id="onboarding-title">{page.onboarding.title}</h2>
              <p>{page.onboarding.description}</p>
            </div>
            <OnboardingAccordion steps={page.onboarding.steps} />
          </div>
        </section>
      </main>

      <section
        className={styles.ctaSection}
        aria-labelledby="partners-cta-title"
      >
        <div className={`container ${styles.cta}`}>
          <div>
            <p className={styles.ctaEyebrow}>{page.cta.eyebrow}</p>
            <h2 id="partners-cta-title">{page.cta.title}</h2>
            <p>{page.cta.description}</p>
          </div>
          <div className={styles.ctaActions}>
            <ButtonLink
              href={partnerHref}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {page.becomePartner}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(lang, "/contact-us")}
              variant="ghost"
              size="lg"
            >
              {page.cta.contactTeam}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
