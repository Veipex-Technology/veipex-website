import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountUp, TeamGrid } from "@/components/our-team/TeamGrid";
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
  const countLabel = copy.memberCount.replace(
    "{count}",
    String(members.length),
  );

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumbs} aria-label={copy.breadcrumbLabel}>
            <Link className={styles.breadcrumbLink} href={`/${lang}`}>
              {copy.breadcrumbHome}
            </Link>
            <span className={styles.separator} aria-hidden="true" />
            <span aria-current="page">{copy.breadcrumbCurrent}</span>
          </nav>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 className={styles.title}>
            {copy.titlePrefix}{" "}
            <span className={styles.titleHighlight}>{copy.titleHighlight}</span>
          </h1>
          <p className={styles.description}>{copy.description}</p>
          {/* <div className={styles.stat} aria-label={countLabel}>
            <span className={styles.statNumber}>
              <CountUp count={members.length} />
            </span>
            <span className={styles.statLabel}>{copy.memberLabel}</span>
          </div> */}
        </div>
      </header>
      <section
        className={styles.gridSection}
        aria-labelledby="our-team-grid-title"
      >
        {/* <h2 id="our-team-grid-title" className="visually-hidden">
          {copy.breadcrumbCurrent}
        </h2> */}
        {result.error ? (
          <p className={`${styles.message} ${styles.error}`}>{copy.error}</p>
        ) : members.length === 0 ? (
          <p className={styles.message}>{copy.empty}</p>
        ) : (
          <TeamGrid
            members={members}
            searchLabel={copy.searchLabel}
            searchPlaceholder={copy.searchPlaceholder}
            noResults={copy.noResults}
          />
        )}
      </section>
    </div>
  );
}
