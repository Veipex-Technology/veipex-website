import { NextResponse } from "next/server";
import { apiError, formString } from "@/lib/api/http";
import {
  createJobApplication,
  JOB_APPLICANT_FIELDS,
  RESUME_MAX_BYTES,
  RESUME_TYPES,
  type JobApplication,
} from "@/lib/data/job-applicants";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid form submission." },
      { status: 400 },
    );
  }

  const application: JobApplication = Object.fromEntries(
    JOB_APPLICANT_FIELDS.map((name) => [name, formString(form, name)]),
  );

  if (
    !application.applicant_name ||
    !application.email_id ||
    !application.cover_letter
  ) {
    return NextResponse.json(
      { error: "Name, email, and a message are required." },
      { status: 400 },
    );
  }

  const resume = form.get("resume_attachment");
  const file = resume instanceof File && resume.size > 0 ? resume : undefined;
  if (
    file &&
    (file.size > RESUME_MAX_BYTES || !RESUME_TYPES.includes(file.type))
  ) {
    return NextResponse.json(
      { error: "Resume must be a PDF or Word document up to 5 MB." },
      { status: 400 },
    );
  }

  try {
    const created = await createJobApplication(application, file);
    return NextResponse.json({ success: true, name: created.name });
  } catch (error) {
    return apiError(
      "job-applications",
      error,
      "We could not submit your application right now.",
    );
  }
}
