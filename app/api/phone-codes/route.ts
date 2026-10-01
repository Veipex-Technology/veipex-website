import { NextResponse } from "next/server";

const COUNTRY_CODES_API = "https://api.restcountries.com/countries/v5";

type V5Country = {
  names?: { common?: string };
  codes?: { alpha_2?: string };
  calling_codes?: string[];
};

type V5Response = {
  data?: {
    objects?: V5Country[];
    meta?: { more?: boolean };
  };
  errors?: { message?: string }[];
};

type DialCode = { code: string; dial: string; label: string };

async function fetchPage(token: string, offset: number) {
  const query = new URLSearchParams({
    limit: "100",
    offset: String(offset),
    response_fields: "names.common,codes.alpha_2,calling_codes",
    pretty: "1",
  });
  const response = await fetch(`${COUNTRY_CODES_API}?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 86400 },
  });
  if (!response.ok) throw new Error("country-codes-failed");
  return (await response.json()) as V5Response;
}

function toDialCodes(countries: V5Country[]): DialCode[] {
  return countries
    .flatMap((country) => {
      const name = country.names?.common;
      const code = country.codes?.alpha_2;
      if (!name || !code) return [];

      return (country.calling_codes ?? []).map((callingCode) => {
        const dial = `+${callingCode.replace(/^\+/, "")}`;
        return { code, dial, label: `${name} (${dial})` };
      });
    })
    .sort((first, second) => first.code.localeCompare(second.code));
}

export async function GET() {
  const token = process.env.REST_COUNTRIES_API_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Country-code API is not configured." },
      { status: 503 },
    );
  }

  try {
    const countries: V5Country[] = [];
    let offset = 0;
    let more = true;

    while (more) {
      const page = await fetchPage(token, offset);
      if (page.errors?.length || !page.data?.objects) {
        throw new Error("country-codes-invalid-response");
      }
      countries.push(...page.data.objects);
      more = page.data.meta?.more ?? false;
      offset += 100;
    }

    return NextResponse.json(toDialCodes(countries));
  } catch {
    return NextResponse.json(
      { error: "Country codes could not be loaded." },
      { status: 502 },
    );
  }
}
