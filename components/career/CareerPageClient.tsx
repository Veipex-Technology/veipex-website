"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/form/SelectField";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/config";
import styles from "./CareerPageClient.module.css";

type Job = {
  name: string;
  slug: string;
  job_title: string | null;
  department: string | null;
  location: string | null;
  employment_type: string | null;
};

export type CareerCopy = {
  eyebrow: string;
  title: string;
  description: string;
  department: string;
  location: string;
  allDepartments: string;
  allLocations: string;
  filter: string;
  results: string;
  apply: string;
  clear: string;
  noMatches: string;
  noJobs: string;
  generalInterest: string;
  close: string;
};

/* Change this to the real page/route for general applications. */
const GENERAL_APPLICATION_PATH = "/contact";

type BenefitIcon = "globe" | "cap" | "trend" | "users";

type Extra = {
  viewRoles: string;
  countries: string;
  openPositions: string;
  offices: string;
  officeList: string[];
  searchLabel: string;
  searchPlaceholder: string;
  whyEyebrow: string;
  whyTitle: string;
  benefits: { icon: BenefitIcon; title: string; text: string }[];
  rolesEyebrow: string;
  rolesTitle: string;
  showing: (shown: number, total: number) => string;
  ctaTitle: string;
  ctaText: string;
};

const EN: Extra = {
  viewRoles: "View Open Roles",
  countries: "Countries",
  openPositions: "Open positions",
  offices: "Offices",
  officeList: ["Egypt", "Saudi Arabia", "UAE", "Kenya"],
  searchLabel: "Search roles",
  searchPlaceholder: "Job title or keyword",
  whyEyebrow: "Why VEIPEX",
  whyTitle: "Grow with a regional technology leader",
  benefits: [
    {
      icon: "globe",
      title: "Regional Impact",
      text: "Work on projects that reach businesses across Egypt, Saudi Arabia, the UAE and Kenya.",
    },
    {
      icon: "cap",
      title: "Continuous Learning",
      text: "Stay close to the latest enterprise technologies from the global vendors we represent.",
    },
    {
      icon: "trend",
      title: "Growth Path",
      text: "Take on more responsibility as you grow, with clear goals and support from your team.",
    },
    {
      icon: "users",
      title: "Collaborative Culture",
      text: "Join a team that shares knowledge and solves problems together with partners.",
    },
  ],
  rolesEyebrow: "Open roles",
  rolesTitle: "Find your next role",
  showing: (shown, total) => `Showing ${shown} of ${total} positions`,
  ctaTitle: "Don't see the right role?",
  ctaText:
    "Send us your CV and tell us how you'd like to contribute. We'll reach out when a matching role opens.",
};

const AR: Extra = {
  viewRoles: "عرض الوظائف المتاحة",
  countries: "دول",
  openPositions: "وظائف شاغرة",
  offices: "المكاتب",
  officeList: ["مصر", "السعودية", "الإمارات", "كينيا"],
  searchLabel: "ابحث عن وظيفة",
  searchPlaceholder: "المسمى الوظيفي أو كلمة مفتاحية",
  whyEyebrow: "لماذا فيبكس",
  whyTitle: "انمُ مع رائد تقني إقليمي",
  benefits: [
    {
      icon: "globe",
      title: "تأثير إقليمي",
      text: "اعمل على مشاريع تصل إلى شركات في مصر والسعودية والإمارات وكينيا.",
    },
    {
      icon: "cap",
      title: "تعلّم مستمر",
      text: "كن قريبًا من أحدث تقنيات المؤسسات من الموردين العالميين الذين نمثلهم.",
    },
    {
      icon: "trend",
      title: "مسار نمو",
      text: "تحمّل مسؤولية أكبر مع نموك، بأهداف واضحة ودعم من فريقك.",
    },
    {
      icon: "users",
      title: "ثقافة تعاونية",
      text: "انضم إلى فريق يتشارك المعرفة ويحل المشكلات مع الشركاء.",
    },
  ],
  rolesEyebrow: "الوظائف المتاحة",
  rolesTitle: "اعثر على وظيفتك القادمة",
  showing: (shown, total) => `عرض ${shown} من ${total} وظيفة`,
  ctaTitle: "لم تجد الوظيفة المناسبة؟",
  ctaText:
    "أرسل لنا سيرتك الذاتية وأخبرنا كيف تود المساهمة. سنتواصل معك عند توفر وظيفة مناسبة.",
};

const EXTRA: Record<string, Extra> = { en: EN, ar: AR };

function SvgIcon({
  name,
  size = 22,
}: {
  name: BenefitIcon | "search";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case "cap":
      return (
        <svg {...common}>
          <path d="M22 10 12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "trend":
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

export function CareerPageClient({
  locale,
  copy,
}: {
  locale: Locale;
  copy: CareerCopy;
}) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const t = EXTRA[locale] ?? EN;

  useEffect(() => {
    let active = true;
    fetch(`/api/job-openings?lang=${locale}`)
      .then((response) => {
        if (!response.ok) throw new Error("jobs-failed");
        return response.json() as Promise<{
          jobs: Job[];
          departments: string[];
          locations: string[];
        }>;
      })
      .then((data) => {
        if (!active) return;
        setJobs(data.jobs || []);
        setDepartments(data.departments || []);
        setLocations(data.locations || []);
      })
      .catch(() => {
        if (active) setJobs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const q = query.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) => {
    if (department && job.department !== department) return false;
    if (location && job.location !== location) return false;
    if (!q) return true;
    return [job.job_title, job.name, job.department, job.location].some(
      (value) => (value ?? "").toLowerCase().includes(q),
    );
  });

  const clearFilters = () => {
    setDepartment("");
    setLocation("");
    setQuery("");
  };

  const departmentOptions = [
    { value: "", label: copy.allDepartments },
    ...departments.map((value) => ({ value, label: value })),
  ];
  const locationOptions = [
    { value: "", label: copy.allLocations },
    ...locations.map((value) => ({ value, label: value })),
  ];

  const titleWords = copy.title.trim().split(/\s+/);
  const titleLast = titleWords.pop();
  const titleFirst = titleWords.join(" ");
  const generalHref = localizedPath(locale, GENERAL_APPLICATION_PATH);

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <div className={styles.headerText}>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1>
              {titleFirst ? `${titleFirst} ` : ""}
              <span>{titleLast}</span>
            </h1>
            <p className={styles.lead}>{copy.description}</p>
            <div className={styles.heroActions}>
              <a
                href="#open-roles"
                className={`${styles.btn} ${styles.btnPrimary}`}
              >
                {t.viewRoles}
                <Icon name="arrow" size={16} />
              </a>
              <Link
                href={generalHref}
                className={`${styles.btn} ${styles.btnGhost}`}
              >
                {copy.generalInterest}
              </Link>
            </div>
          </div>

          <div className={styles.heroCards} aria-hidden="true">
            <div className={`${styles.glass} ${styles.glassOne}`}>
              <span className={styles.glassIcon}>
                <SvgIcon name="globe" />
              </span>
              <div>
                <strong>{t.officeList.length}</strong>
                <small>{t.countries}</small>
              </div>
            </div>
            <div className={`${styles.glass} ${styles.glassTwo}`}>
              <span className={`${styles.glassIcon} ${styles.glassIconSolid}`}>
                <Icon name="briefcase" size={22} />
              </span>
              <div>
                <strong>{loading ? "—" : jobs.length}</strong>
                <small>{t.openPositions}</small>
              </div>
            </div>
            <div className={`${styles.glass} ${styles.glassThree}`}>
              <small className={styles.officesLabel}>{t.offices}</small>
              <strong className={styles.officesList}>
                {t.officeList.join(" · ")}
              </strong>
            </div>
          </div>
        </div>
      </header>

      <div className={`container ${styles.searchWrap}`}>
        <div className={styles.searchCard}>
          <label className={styles.searchField}>
            <span className={styles.fieldLabel}>{t.searchLabel}</span>
            <span className={styles.searchInputWrap}>
              <SvgIcon name="search" size={18} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.searchPlaceholder}
              />
            </span>
          </label>

          <div className={styles.desktopFilters}>
            <SelectField
              id="career-department"
              name="department"
              label={copy.department}
              options={departmentOptions}
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
            />
            <SelectField
              id="career-location"
              name="location"
              label={copy.location}
              options={locationOptions}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>

          <span className={styles.count}>
            {loading ? "—" : `${filteredJobs.length} ${copy.results}`}
          </span>

          <Button
            type="button"
            variant="secondary"
            size="md"
            className={styles.mobileFilterButton}
            onClick={() => setFilterOpen(true)}
          >
            {copy.filter}
          </Button>
        </div>
      </div>

      <section className={styles.why}>
        <div className="container">
          <p className={`${styles.eyebrowDark} ${styles.center}`}>
            {t.whyEyebrow}
          </p>
          <h2 className={`${styles.sectionTitle} ${styles.center}`}>
            {t.whyTitle}
          </h2>
          <div className={styles.benefits}>
            {t.benefits.map((benefit) => (
              <article key={benefit.title} className={styles.benefit}>
                <span className={styles.benefitIcon}>
                  <SvgIcon name={benefit.icon} />
                </span>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.roles} id="open-roles">
        <div className="container">
          <div className={styles.rolesHead}>
            <div>
              <p className={styles.eyebrowDark}>{t.rolesEyebrow}</p>
              <h2 className={styles.sectionTitle}>{t.rolesTitle}</h2>
            </div>
            {!loading && (
              <span className={styles.showing}>
                {t.showing(filteredJobs.length, jobs.length)}
              </span>
            )}
          </div>

          <div className={styles.list}>
            {loading ? (
              <SkeletonRows />
            ) : filteredJobs.length ? (
              filteredJobs.map((job) => (
                <Link
                  key={job.slug}
                  href={localizedPath(locale, `/career/${job.slug}`)}
                  className={styles.jobCard}
                >
                  <div className={styles.jobMain}>
                    <span className={styles.department}>
                      {job.department || "—"}
                    </span>
                    <h3>{job.job_title || job.name}</h3>
                    <div className={styles.meta}>
                      <span>
                        <Icon name="pin" size={16} />
                        {job.location || "—"}
                      </span>
                      {job.employment_type ? (
                        <span>
                          <Icon name="briefcase" size={16} />
                          {job.employment_type}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span className={styles.applyBtn}>
                    {copy.apply}
                    <Icon name="arrow" size={16} />
                  </span>
                </Link>
              ))
            ) : (
              <div className={styles.empty}>
                <Icon name="briefcase" size={36} />
                <p>{jobs.length ? copy.noMatches : copy.noJobs}</p>
                {jobs.length ? (
                  <button type="button" onClick={clearFilters}>
                    {copy.clear}
                  </button>
                ) : null}
              </div>
            )}
          </div>

          <div className={styles.cta}>
            <div>
              <h2>{t.ctaTitle}</h2>
              <p>{t.ctaText}</p>
            </div>
            <Link
              href={generalHref}
              className={`${styles.btn} ${styles.btnWhite}`}
            >
              {copy.generalInterest}
              <Icon name="arrow" size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title={copy.filter}
        closeLabel={copy.close}
      >
        <div className={styles.mobileFilters}>
          <SelectField
            id="career-mobile-department"
            name="department"
            label={copy.department}
            options={departmentOptions}
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          />
          <SelectField
            id="career-mobile-location"
            name="location"
            label={copy.location}
            options={locationOptions}
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => setFilterOpen(false)}
          >
            {copy.filter}
          </Button>
        </div>
      </Modal>
    </>
  );
}

function SkeletonRows() {
  return (
    <>
      {[1, 2, 3, 4].map((item) => (
        <div className={styles.skeleton} key={item}>
          <span />
          <span />
          <span />
        </div>
      ))}
    </>
  );
}
