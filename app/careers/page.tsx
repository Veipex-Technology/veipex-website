"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CareersPage() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/job-openings");
        const result = await response.json();
        setData(result.openings);
      } catch (error) {
        console.log(error);
      }
    }

    fetchData();
  }, []);

  //   console.log(data);

  return (
    <main className="inner-page">
      <header className="site-header">
        <Link href="/">
          <div className="brand-logo compact">
            <img
              className="brand-logo-image"
              src="/veipex-logo.png"
              alt="Veipex logo"
            />
          </div>
        </Link>
        <Link className="arrow-link" href="/">
          Back to home <span>↗</span>
        </Link>
      </header>
      <section className="careers-hero">
        <div className="section-kicker">Careers at Veipex</div>
        <h1>
          Make technology
          <br />
          <em>matter more.</em>
        </h1>
        <p>
          We are building a thoughtful team for the next era of useful
          technology. Bring your curiosity, your craft, and your point of view.
        </p>
      </section>
      <section className="jobs section">
        <div className="section-kicker">Open role</div>
        {data && data.length > 0 ? (
          data.map((job) => (
            <div className="job-card" key={job.name ?? job.job_title}>
              <div>
                <p className="job-type">Full time · Remote / Hybrid</p>
                <h2>{job.job_title}</h2>
                <p>
                  Help us create clear, fast, human digital experiences for the
                  people and businesses we serve.
                </p>
              </div>
              <Link className="button button-dark" href="/apply">
                View role & apply <span>↗</span>
              </Link>
            </div>
          ))
        ) : (
          <p>No open roles at the moment. Please check back later.</p>
        )}
      </section>
    </main>
  );
}
