"use client";
import { FormEvent, useEffect, useState } from "react";

type JobOpening = {
  name: string;
  job_title: string;
  designation?: string;
};

export default function ApplyForm() {
  const [status, setStatus] = useState("");
  const [openings, setOpenings] = useState<JobOpening[]>([]);
  const [loadingOpenings, setLoadingOpenings] = useState(true);

  useEffect(() => {
    async function loadOpenings() {
      try {
        const response = await fetch("/api/job-openings");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setOpenings(result.openings);
      } catch (error) {
        setStatus(
          error instanceof Error
            ? error.message
            : "Job openings could not be loaded.",
        );
      } finally {
        setLoadingOpenings(false);
      }
    }
    loadOpenings();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Sending application...");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/job-applications", {
      method: "POST",
      body: form,
    });
    const result = await response.json();
    setStatus(
      response.ok
        ? "Application received. Thank you for reaching out."
        : result.error || "Something went wrong. Please try again.",
    );
    if (response.ok) event.currentTarget.reset();
  }
  return (
    <form className="application-form" onSubmit={submit}>
      <label>
        Full name
        <input name="applicant_name" required placeholder="Your name" />
      </label>
      <label>
        Email address
        <input
          name="email_id"
          type="email"
          required
          placeholder="you@company.com"
        />
      </label>
      <label>
        Phone number
        <input name="phone_number" placeholder="Optional" />
      </label>
      <label>
        Country
        <input name="country" placeholder="Your country" />
      </label>
      <label>
        Job opening
        <select
          name="job_title"
          required
          disabled={loadingOpenings || openings.length === 0}
          defaultValue=""
        >
          <option value="" disabled>
            {loadingOpenings
              ? "Loading open positions..."
              : "Select an open position"}
          </option>
          {openings.map((opening) => (
            <option key={opening.name} value={opening.name}>
              {opening.job_title}
              {opening.designation ? ` - ${opening.designation}` : ""}
            </option>
          ))}
        </select>
      </label>
      <label>
        Designation
        <input name="designation" placeholder="Optional" />
      </label>
      <label>
        Source
        <input name="source" placeholder="Website" />
      </label>
      <label>
        Source name
        <input name="source_name" placeholder="Optional" />
      </label>
      <label>
        Employee referral
        <input name="employee_referral" placeholder="Optional" />
      </label>
      <label>
        Applicant rating
        <input
          name="applicant_rating"
          type="number"
          min="0"
          max="5"
          step="0.1"
          placeholder="0 - 5"
        />
      </label>
      <label>
        Notes
        <input name="notes" placeholder="Optional" />
      </label>
      <label>
        Cover letter
        <textarea
          name="cover_letter"
          required
          rows={5}
          placeholder="A few thoughtful lines..."
        />
      </label>
      <label>
        Resume attachment
        <input name="resume_attachment" type="file" accept=".pdf,.doc,.docx" />
      </label>
      <label>
        Resume link
        <input
          name="resume_link"
          type="url"
          placeholder="Link to your resume"
        />
      </label>
      <label>
        Currency
        <input name="currency" placeholder="Optional, e.g. USD" />
      </label>
      <label>
        Lower salary range
        <input
          name="lower_range"
          type="number"
          min="0"
          step="0.01"
          placeholder="Optional"
        />
      </label>
      <label>
        Upper salary range
        <input
          name="upper_range"
          type="number"
          min="0"
          step="0.01"
          placeholder="Optional"
        />
      </label>
      <button
        className="button button-dark"
        type="submit"
        disabled={loadingOpenings || openings.length === 0}
      >
        Submit application <span>↗</span>
      </button>
      {status && (
        <p className="form-status" role="status">
          {status}
        </p>
      )}
    </form>
  );
}
