import type { Metadata } from "next";
import Link from "next/link";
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

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.title}>{copy.breadcrumbCurrent}</h1>
          <p className={styles.description}>{copy.description}</p>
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
              "pre-sales": copy.filterPreSales,
              sales: copy.filterSales,
              management: copy.filterManagement,
            }}
            memberCountTemplate={copy.memberCount}
            noResults={copy.noResults}
          />
        )}
      </section>
    </div>
  );
}
