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
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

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

  const filteredJobs = jobs.filter(
    (job) =>
      (!department || job.department === department) &&
      (!location || job.location === location),
  );
  const clearFilters = () => {
    setDepartment("");
    setLocation("");
  };
  const departmentOptions = [
    { value: "", label: copy.allDepartments },
    ...departments.map((value) => ({ value, label: value })),
  ];
  const locationOptions = [
    { value: "", label: copy.allLocations },
    ...locations.map((value) => ({ value, label: value })),
  ];

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <div>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p>{copy.description}</p>
          </div>
          <div className={styles.headerArt} aria-hidden="true">
            <span>VEIPEX</span>
          </div>
        </div>
      </header>

      <div className={styles.filterBar}>
        <div className={`container ${styles.filterInner}`}>
          <span className={styles.count}>
            {loading ? "—" : `${filteredJobs.length} ${copy.results}`}
          </span>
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

      <main className="section">
        <div className={`container ${styles.list}`}>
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
                  <h2>{job.job_title || job.name}</h2>
                  <span className={styles.location}>
                    <Icon name="pin" size={16} />
                    {job.location || "—"}
                  </span>
                </div>
                <div className={styles.jobAction}>
                  <span className={styles.type}>
                    {job.employment_type || ""}
                  </span>
                  <span className={styles.apply}>
                    {copy.apply}
                    <Icon name="arrow" size={16} />
                  </span>
                </div>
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
              ) : (
                <Button type="button" variant="secondary">
                  {copy.generalInterest}
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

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
