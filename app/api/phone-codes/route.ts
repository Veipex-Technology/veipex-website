import { NextResponse } from "next/server";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";

export const dynamic = "force-static"; // data never changes, build once

type DialCode = { code: string; dial: string; label: string };

export async function GET() {
  const names = new Intl.DisplayNames(["en"], { type: "region" });

  const list: DialCode[] = getCountries()
    .map((code) => {
      const dial = `+${getCountryCallingCode(code)}`;
      return { code, dial, label: `${names.of(code) ?? code} (${dial})` };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

  return NextResponse.json(list);
}
