import { NextResponse, type NextRequest } from "next/server";
import { apiError, localeFromRequest } from "@/lib/api/http";
import { getJobOpenings } from "@/lib/data/job-openings";

export async function GET(request: NextRequest) {
  try {
    const jobs = await getJobOpenings(localeFromRequest(request));
    return NextResponse.json({
      jobs,
      departments: [
        ...new Set(jobs.map((job) => job.department).filter(Boolean)),
      ].sort(),
      locations: [
        ...new Set(jobs.map((job) => job.location).filter(Boolean)),
      ].sort(),
    });
  } catch (error) {
    return apiError("job-openings", error, "Job openings could not be loaded.");
  }
}
