"use client";

import { useEffect, useState, type InputHTMLAttributes } from "react";
import { Field, type FieldProps } from "./Field";
import styles from "./Field.module.css";
import phoneStyles from "./PhoneField.module.css";

export type DialCode = { code: string; dial: string; label: string };

/** Common Gulf/regional and international codes; pass `countries` to override or extend. */
export const DEFAULT_DIAL_CODES: DialCode[] = [
  { code: "AE", dial: "+971", label: "UAE (+971)" },
  { code: "SA", dial: "+966", label: "Saudi Arabia (+966)" },
  { code: "QA", dial: "+974", label: "Qatar (+974)" },
  { code: "KW", dial: "+965", label: "Kuwait (+965)" },
  { code: "BH", dial: "+973", label: "Bahrain (+973)" },
  { code: "OM", dial: "+968", label: "Oman (+968)" },
  { code: "EG", dial: "+20", label: "Egypt (+20)" },
  { code: "JO", dial: "+962", label: "Jordan (+962)" },
  { code: "GB", dial: "+44", label: "United Kingdom (+44)" },
  { code: "US", dial: "+1", label: "United States (+1)" },
];

const COUNTRY_CODES_API = "/api/phone-codes";

type CountryCodeResponse = {
  cca2?: string;
  name?: { common?: string };
  idd?: { root?: string; suffixes?: string[] };
};

type CountryCodePayload =
  | CountryCodeResponse[]
  | DialCode[]
  | { data?: CountryCodeResponse[]; countries?: CountryCodeResponse[] };

function countriesFromPayload(payload: CountryCodePayload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  return Array.isArray(payload.countries) ? payload.countries : [];
}

function toDialCodes(countries: CountryCodeResponse[]): DialCode[] {
  return countries
    .flatMap((country) => {
      const root = country.idd?.root;
      const name = country.name?.common;
      if (!root || !name) return [];

      const suffixes = country.idd?.suffixes?.length
        ? country.idd.suffixes
        : [""];
      return suffixes.map((suffix) => {
        const dial = `${root}${suffix}`;
        return {
          code: `${country.cca2 ?? name}-${dial}`,
          dial,
          label: `${name} (${dial})`,
        };
      });
    })
    .sort((first, second) => first.code.localeCompare(second.code));
}

function sortDialCodes(codes: DialCode[]) {
  return [...codes].sort((first, second) =>
    first.code.localeCompare(second.code),
  );
}

type PhoneFieldProps = Omit<FieldProps, "children"> &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> & {
    /** Name for the dial-code <select>; defaults to `${name}_code`. */
    codeName?: string;
    defaultDialCode?: string;
    countries?: DialCode[];
  };

/** Phone number input with a country dial-code select, submitted as two form fields (`name` + `name_code`). */
export function PhoneField({
  label,
  error,
  hint,
  required,
  className,
  name,
  codeName,
  defaultDialCode = DEFAULT_DIAL_CODES[0].dial,
  countries,
  id,
  ...rest
}: PhoneFieldProps) {
  const [dialCodes, setDialCodes] = useState<DialCode[]>(
    sortDialCodes(countries ?? DEFAULT_DIAL_CODES),
  );

  useEffect(() => {
    if (countries) {
      setDialCodes(sortDialCodes(countries));
      return;
    }

    const controller = new AbortController();
    fetch(COUNTRY_CODES_API, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("country-codes-failed");
        return countriesFromPayload(
          (await response.json()) as CountryCodePayload,
        );
      })
      .then((data) => {
        const fetchedCodes =
          data.length > 0 && "dial" in data[0]
            ? (data as DialCode[])
            : toDialCodes(data as CountryCodeResponse[]);
        if (fetchedCodes.length > 0) setDialCodes(sortDialCodes(fetchedCodes));
      })
      .catch(() => {
        // Keep the built-in regional list when the remote source is unavailable.
      });

    return () => controller.abort();
  }, [countries]);

  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      {({ id: fieldId, describedBy }) => (
        <div className={phoneStyles.group} data-invalid={!!error}>
          <select
            name={codeName ?? `${name}_code`}
            defaultValue={defaultDialCode}
            aria-label={label ? `${label} country code` : "Country code"}
            className={phoneStyles.code}
          >
            {dialCodes.map((c) => (
              <option key={c.code} value={c.dial}>
                {c.code} ({c.dial})
              </option>
            ))}
          </select>
          <input
            id={fieldId}
            type="tel"
            name={name}
            inputMode="tel"
            autoComplete="tel-national"
            dir="ltr"
            className={`${styles.control} ${phoneStyles.number}`}
            required={required}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            {...rest}
          />
        </div>
      )}
    </Field>
  );
}
