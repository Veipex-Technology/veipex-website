import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { TeamGrid } from "@/components/our-team/TeamGrid";
import styles from "@/components/our-team/OurTeam.module.css";
import { getOurTeamMembers, resolveMemberImageUrl } from "@/lib/data/our-team";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

type OurTeamPageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: OurTeamPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.ourTeam.metadataTitle,
    description: dict.ourTeam.metadataDescription,
    alternates: {
      canonical: `/${lang}/our-team`,
      languages: {
        en: "/en/our-team",
        ar: "/ar/our-team",
        "x-default": "/en/our-team",
      },
    },
  };
}

export default async function OurTeamPage({ params }: OurTeamPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, result] = await Promise.all([
    getDictionary(lang),
    getOurTeamMembers(lang),
  ]);
  const copy = dict.ourTeam;
  const members = result.members.map((member) => ({
    ...member,
    member_image: resolveMemberImageUrl(member.member_image) ?? undefined,
  }));

  const titleWords = [
    ...copy.titlePrefix
      .split(" ")
      .filter(Boolean)
      .map((text) => ({ text, highlight: false })),
    ...copy.titleHighlight
      .split(" ")
      .filter(Boolean)
      .map((text) => ({ text, highlight: true })),
  ];

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Image
          className={styles.heroImage}
          src="/images/our%20team-header.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
        />
        <div className={styles.heroInner}>
          <h1
            className={styles.title}
            aria-label={`${copy.titlePrefix} ${copy.titleHighlight}`}
          >
            {titleWords.map((word, i) => (
              <span
                key={`${word.text}-${i}`}
                aria-hidden="true"
                className={`${styles.word} ${
                  word.highlight ? styles.wordHighlight : ""
                }`}
                style={{ "--i": i } as React.CSSProperties}
              >
                {word.text}
              </span>
            ))}
          </h1>
          <p
            className={styles.description}
            style={{ "--i": titleWords.length } as React.CSSProperties}
          >
            {copy.description}
          </p>
        </div>
      </header>

      <section
        className={styles.gridSection}
        aria-label={copy.breadcrumbCurrent}
      >
        {result.error ? (
          <p className={`${styles.message} ${styles.error}`}>{copy.error}</p>
        ) : members.length === 0 ? (
          <p className={styles.message}>{copy.empty}</p>
        ) : (
          <TeamGrid
            members={members}
            filterLabel={copy.filterLabel}
            allLabel={copy.filterAll}
            departmentLabels={{
              technical: copy.filterTechnical,
              marketing: copy.filterMarketing,
              "pre-sales": copy.filterSales === "" ? "" : copy.filterPreSales,
              sales: copy.filterSales,
              managerial: copy.filterManagerial,
              management: dict.ourTeam.management,
            }}
            memberCountTemplate={copy.memberCount}
            noResults={copy.noResults}
          />
        )}
      </section>
    </div>
  );
}
