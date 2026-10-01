import "server-only";
import { createDoc, updateDoc, uploadFile } from "@/lib/erpnext/client";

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
  const data: Record<string, string> = { status: "Open" };
  for (const [key, value] of Object.entries(application)) {
    if (value) data[key] = value;
  }

  const created = await createDoc<{ name: string }>(DOCTYPE, data);

  if (resume && resume.size > 0) {
    // Resumes are personal data: store as private files
    const fileUrl = await uploadFile(resume, {
      doctype: DOCTYPE,
      docname: created.name,
      isPrivate: true,
    });
    if (fileUrl)
      await updateDoc(DOCTYPE, created.name, { resume_attachment: fileUrl });
  }

  return created;
}
