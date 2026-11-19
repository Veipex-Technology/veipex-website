import { NextResponse } from "next/server";

export const runtime = "nodejs";

const INVALID_PATH_PATTERN = /\.\.|\/\/|\\|^[a-z][a-z\d+\-.]*:/i;

export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("path")?.trim() ?? "";

  if (
    !path ||
    INVALID_PATH_PATTERN.test(path) ||
    !path.startsWith("/files/")
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid datasheet path." },
      { status: 400 },
    );
  }

  const erpUrl = process.env.ERPNEXT_URL?.trim();
  if (!erpUrl) {
    return NextResponse.json(
      { ok: false, error: "Datasheet service is not configured." },
      { status: 500 },
    );
  }

  let erpBase: URL;
  let fileUrl: URL;
  try {
    erpBase = new URL(erpUrl);
    fileUrl = new URL(path, erpBase);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datasheet service is not configured." },
      { status: 500 },
    );
  }

  if (fileUrl.origin !== erpBase.origin) {
    return NextResponse.json(
      { ok: false, error: "Invalid datasheet path." },
      { status: 400 },
    );
  }

  let response: Response;
  try {
    response = await fetch(fileUrl, { cache: "no-store" });
  } catch (error) {
    console.error("[api/datasheet]", error);
    return NextResponse.json(
      { ok: false, error: "Datasheet not found." },
      { status: 404 },
    );
  }

  if (!response.ok || !response.body) {
    return NextResponse.json(
      { ok: false, error: "Datasheet not found." },
      { status: 404 },
    );
  }

  const basename = fileUrl.pathname.split("/").pop() || "datasheet.pdf";
  const filename = basename.replace(/["\\\r\n]/g, "_");
  return new NextResponse(response.body, {
    headers: {
      "Content-Type": response.headers.get("content-type") || "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
