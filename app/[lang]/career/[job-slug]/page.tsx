import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobApplicationForm } from "@/components/career/JobApplicationForm";
import { getJobOpening } from "@/lib/data/job-openings";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";
import styles from "./page.module.css";

type JobDetailPageProps = {
  params: Promise<{ lang: string; "job-slug": string }>;
};

const listValue = (value: string | string[] | null) =>
  (Array.isArray(value) ? value : value ? value.split(/[\n,]/) : [])
    .map((item) => item.trim())
    .filter(Boolean);

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { lang, "job-slug": slug } = await params;
  if (!isLocale(lang)) return {};
  const job = await getJobOpening(lang, slug);
  return job ? { title: job.job_title || job.name } : {};
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { lang, "job-slug": slug } = await params;
  if (!isLocale(lang)) notFound();
  const [job, dict] = await Promise.all([
    getJobOpening(lang, slug),
    getDictionary(lang),
  ]);
  if (!job) notFound();
  const copy = dict.careerDetail;
  const labels = {
    ...copy,
    invalidFile: copy.invalidFile,
  };

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <nav className={styles.breadcrumb}>
            <a href="/career">{copy.careers}</a>
            <span>/</span>
            <span>{job.department || "—"}</span>
            <span>/</span>
            <span>{job.job_title || job.name}</span>
          </nav>
          <span className={styles.department}>{job.department || "—"}</span>
          <h1>{job.job_title || job.name}</h1>
          <div className={styles.headerMeta}>
            <span>{job.location || "—"}</span>
            <span>{job.employment_type || "—"}</span>
          </div>
        </div>
      </header>
      <main className="section">
        <div className={`container ${styles.layout}`}>
          <article className={styles.details}>
            <div className={styles.facts}>
              <Fact label={copy.location} value={job.location} />
              <Fact label={copy.type} value={job.employment_type} />
              <Fact label={copy.department} value={job.department} />
              <Fact label={copy.posted} value={job.posted_on} />
            </div>
            <DetailSection title={copy.aboutRole} content={job.description} />
            <a href="#apply" className={styles.bottomApply}>
              {dict.careerPage.apply}
            </a>
          </article>
          <aside className={styles.applyCard} id="apply">
            <h2>{copy.applyTitle}</h2>
            <p>{copy.applySubtext}</p>
            <JobApplicationForm jobName={job.name} labels={labels} />
          </aside>
        </div>
      </main>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={styles.fact}>
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

function DetailSection({
  title,
  content,
}: {
  title: string;
  content: string | null;
}) {
  return (
    <section className={styles.detailSection}>
      <h2>{title}</h2>
      <div dangerouslySetInnerHTML={{ __html: content || "" }} />
    </section>
  );
}

function ListSection({
  title,
  items,
  optional = false,
}: {
  title: string;
  items: string[];
  optional?: boolean;
}) {
  if (optional && !items.length) return null;
  return (
    <section className={styles.detailSection}>
      <h2>{title}</h2>
      <ul className={styles.bulletList}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
