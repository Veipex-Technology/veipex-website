import "server-only";
import { createDoc, uploadFile } from "@/lib/erpnext/client";

const DOCTYPE = "Job Applicant";

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;
export const RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const JOB_APPLICANT_FIELDS = [
  "applicant_name",
  "email_id",
  "phone_number",
  "country",
  "job_title",
  "designation",
  "source",
  "source_name",
  "employee_referral",
  "applicant_rating",
  "notes",
  "cover_letter",
  "resume_link",
  "currency",
  "lower_range",
  "upper_range",
] as const;

export type JobApplication = Partial<
  Record<(typeof JOB_APPLICANT_FIELDS)[number], string>
>;

export async function createJobApplication(
  application: JobApplication,
  resume?: File,
) {
  if (!resume || resume.size === 0) {
    throw new Error("Resume is required");
  }
  if (resume.size > RESUME_MAX_BYTES) {
    throw new Error("Resume is too large");
  }
  if (!RESUME_TYPES.includes(resume.type)) {
    throw new Error("Unsupported resume file type");
  }

  const data: Record<string, string> = { status: "Open" };
  for (const [key, value] of Object.entries(application)) {
    if (value) data[key] = value;
  }

  // Upload first, with no doctype/docname because the doc doesn't exist yet
  const fileUrl = await uploadFile(resume, { isPrivate: true });
  if (!fileUrl) throw new Error("Resume upload failed");
  data.resume_attachment = fileUrl;

  return createDoc<{ name: string }>(DOCTYPE, data);
}
