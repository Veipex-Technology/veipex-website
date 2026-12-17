import "server-only";
import { getLocalizedList, isErpConfigured } from "@/lib/erpnext/client";
import type { Locale } from "@/lib/i18n/config";

export type JobOpening = {
  name: string;
  job_title: string | null;
  department: string | null;
  location: string | null;
  employment_type: string | null;
  description: string | null;
  custom_arabic_description: string | null;
  status: string | null;
  posted_on: string | null;
};

export type JobOpeningCard = JobOpening & { slug: string };

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export async function getJobOpenings(
  locale: Locale,
): Promise<JobOpeningCard[]> {
  if (!isErpConfigured()) return [];
  try {
    const records = await getLocalizedList<JobOpening>(
      "Job Opening",
      locale,
      [
        "name",
        "job_title",
        "department",
        "location",
        "employment_type",
        "description",
        "custom_arabic_description",
        "status",
        "posted_on",
      ],
      {
        filters: [["status", "=", "Open"]],
        limit: 0,
        orderBy: "modified desc",
      },
      { tags: ["job-openings"] },
    );
    return records.map((job) => ({
      ...job,
      // Arabic: use the Arabic description, fall back to English if empty
      description:
        locale === "ar"
          ? job.custom_arabic_description || job.description
          : job.description,
      slug: slugify(job.name || job.job_title || "job-opening"),
    }));
  } catch {
    return [];
  }
}

export async function getJobOpening(locale: Locale, slug: string) {
  const jobs = await getJobOpenings(locale);
  return jobs.find((job) => job.slug === slug) ?? null;
}

export async function submitJobApplication(input: {
  job: string;
  name: string;
  email: string;
  phone: string;
  coverMessage?: string;
  resume?: File;
}) {
  const { createDoc, uploadFile } = await import("@/lib/erpnext/client");
  const applicant = await createDoc<{ name: string }>("Job Applicant", {
    applicant_name: input.name,
    email_id: input.email,
    phone_number: input.phone,
    job_title: input.job,
    cover_letter: input.coverMessage || "",
  });
  if (input.resume) {
    await uploadFile(input.resume, {
      doctype: "Job Applicant",
      docname: applicant.name,
      isPrivate: true,
    });
  }
  return { success: true, name: applicant.name };
}
