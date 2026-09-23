import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const form = await request.formData();
  const value = (name: string) => {
    const field = form.get(name);
    return typeof field === "string" ? field.trim() : "";
  };
  const applicant_name = value("applicant_name");
  const email_id = value("email_id");
  const phone_number = value("phone_number");
  const country = value("country");
  const job_title = value("job_title");
  const designation = value("designation");
  const source = value("source");
  const source_name = value("source_name");
  const employee_referral = value("employee_referral");
  const applicant_rating = value("applicant_rating");
  const notes = value("notes");
  const cover_letter = value("cover_letter");
  const resume_link = value("resume_link");
  const currency = value("currency");
  const lower_range = value("lower_range");
  const upper_range = value("upper_range");
  const resume = form.get("resume_attachment");
  if (!applicant_name || !email_id || !cover_letter)
    return NextResponse.json(
      { error: "Name, email, and a message are required." },
      { status: 400 },
    );
  const baseUrl = "http://172.26.60.78:8000";
  const apiKey = "18fa94494a5fa23";
  const apiSecret = "9e066d4de5cba8e";

  if (!baseUrl || !apiKey || !apiSecret)
    return NextResponse.json(
      { error: "Recruitment service is not configured yet." },
      { status: 503 },
    );
  const data: Record<string, string> = {
    applicant_name,
    email_id,
    phone_number,
    country,
    job_title,
    designation,
    status: "Open",
    source,
    source_name,
    employee_referral,
    applicant_rating,
    notes,
    cover_letter,
    resume_link,
    currency,
    lower_range,
    upper_range,
  };
  Object.keys(data).forEach((key) => {
    if (!data[key]) delete data[key];
  });
  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/api/resource/Job Applicant`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `token ${apiKey}:${apiSecret}`,
      },
      body: JSON.stringify({
        data,
      }),
    },
  );
  if (!response.ok)
    return NextResponse.json(
      { error: "We could not submit your application right now." },
      { status: 502 },
    );
  const created = await response.json();
  const applicantName = created.data?.name;
  if (resume instanceof File && resume.size > 0 && applicantName) {
    const upload = new FormData();
    upload.append("file", resume, resume.name);
    upload.append("is_private", "0");
    upload.append("doctype", "Job Applicant");
    upload.append("docname", applicantName);
    const uploadResponse = await fetch(
      `${baseUrl.replace(/\/$/, "")}/api/method/upload_file`,
      {
        method: "POST",
        headers: { Authorization: `token ${apiKey}:${apiSecret}` },
        body: upload,
      },
    );
    if (!uploadResponse.ok)
      return NextResponse.json(
        { error: "Application was saved, but the resume upload failed." },
        { status: 502 },
      );
    const uploaded = await uploadResponse.json();
    const fileUrl = uploaded.message?.file_url;
    if (fileUrl) {
      await fetch(
        `${baseUrl.replace(/\/$/, "")}/api/resource/Job Applicant/${encodeURIComponent(applicantName)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `token ${apiKey}:${apiSecret}`,
          },
          body: JSON.stringify({ data: { resume_attachment: fileUrl } }),
        },
      );
    }
  }
  return NextResponse.json({ success: true, name: applicantName });
}
