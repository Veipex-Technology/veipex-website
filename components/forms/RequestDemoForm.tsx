"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { MultiSelectField } from "@/components/ui/form/MultiSelectField";
import { PhoneField } from "@/components/ui/form/PhoneField";
import {
  SelectField,
  type SelectOption,
} from "@/components/ui/form/SelectField";
import { TextareaField } from "@/components/ui/form/TextareaField";
import { TextField } from "@/components/ui/form/TextField";
import type { Locale } from "@/lib/i18n/config";
import styles from "./RequestDemoForm.module.css";

type DemoOptions = {
  products: string[];
  technologies: string[];
  services: string[];
  countries: string[];
};

type FormErrors = Partial<
  Record<
    "full_name" | "phone_number" | "email_addrees" | "company_name",
    string
  >
>;

export type RequestDemoCopy = {
  formEyebrow: string;
  formDescription: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  country: string;
  companyName: string;
  products: string;
  technology: string;
  services: string;
  message: string;
  countryPlaceholder: string;
  productsPlaceholder: string;
  technologyPlaceholder: string;
  servicesPlaceholder: string;
  optionsUnavailable: string;
  messagePlaceholder: string;
  fullNameRequired: string;
  phoneRequired: string;
  companyRequired: string;
  emailInvalid: string;
  submit: string;
  submitting: string;
  error: string;
  successTitle: string;
  successDescription: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toOptions = (values: string[]): SelectOption[] =>
  values.map((value) => ({ value, label: value }));

export function RequestDemoForm({
  copy,
  locale,
  isPartner = false,
}: {
  copy: RequestDemoCopy;
  locale: Locale;
  isPartner?: boolean;
}) {
  const [options, setOptions] = useState<DemoOptions>({
    products: [],
    technologies: [],
    services: [],
    countries: [],
  });
  const [optionsError, setOptionsError] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  useEffect(() => {
    let active = true;
    fetch(`/api/Book-Demo?lang=${locale}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("options-failed");
        return (await response.json()) as DemoOptions;
      })
      .then((data) => {
        if (active) setOptions(data);
      })
      .catch(() => {
        if (active) setOptionsError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const fullName = String(data.get("full_name") ?? "").trim();
    const phone = String(data.get("phone_number") ?? "").trim();
    const email = String(data.get("email_addrees") ?? "").trim();
    const companyName = String(data.get("company_name") ?? "").trim();
    const nextErrors: FormErrors = {};

    if (!fullName) nextErrors.full_name = copy.fullNameRequired;
    if (!phone) nextErrors.phone_number = copy.phoneRequired;
    if (!email || !EMAIL.test(email)) {
      nextErrors.email_addrees = copy.emailInvalid;
    }
    if (!companyName) nextErrors.company_name = copy.companyRequired;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const dialCode = String(data.get("phone_number_code") ?? "").trim();
    data.set(
      "phone_number",
      phone.startsWith("+") ? phone : `${dialCode}${phone}`,
    );
    setStatus("loading");

    try {
      const response = await fetch("/api/Book-Demo", {
        method: "POST",
        body: data,
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok || !body) throw new Error(body.error ?? "submit-failed");
      setStatus("success");
      form.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successMark} aria-hidden="true">
          ✓
        </span>
        <h2>{copy.successTitle}</h2>
        <p>{copy.successDescription}</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {isPartner ? (
        <input type="hidden" name="custom_is_partner" value="true" />
      ) : null}
      <div className={styles.formHeader}>
        <p className="eyebrow">{copy.formEyebrow}</p>
        <p>{copy.formDescription}</p>
      </div>
      <div className={styles.fields}>
        <TextField
          id="demo-full-name"
          name="full_name"
          label={copy.fullName}
          required
          error={errors.full_name}
          autoComplete="name"
        />
        <PhoneField
          id="demo-phone-number"
          name="phone_number"
          label={copy.phoneNumber}
          required
          error={errors.phone_number}
          defaultDialCode="+20"
        />
        <TextField
          id="demo-email"
          name="email_addrees"
          label={copy.email}
          type="email"
          required
          error={errors.email_addrees}
          autoComplete="email"
          dir="ltr"
        />
        <SelectField
          id="demo-country"
          name="country"
          label={copy.country}
          options={toOptions(options.countries)}
          placeholder={copy.countryPlaceholder}
        />
        <TextField
          id="demo-company-name"
          name="company_name"
          label={copy.companyName}
          required
          error={errors.company_name}
          autoComplete="organization"
        />
        <MultiSelectField
          id="demo-products"
          name="interstedin"
          label={copy.products}
          options={toOptions(options.products)}
          placeholder={
            optionsError ? copy.optionsUnavailable : copy.productsPlaceholder
          }
        />
        <MultiSelectField
          id="demo-technology"
          name="interested_in_technology"
          label={copy.technology}
          options={toOptions(options.technologies)}
          placeholder={
            optionsError ? copy.optionsUnavailable : copy.technologyPlaceholder
          }
        />
        <MultiSelectField
          id="demo-services"
          name="interested_in_services"
          label={copy.services}
          options={toOptions(options.services)}
          placeholder={
            optionsError ? copy.optionsUnavailable : copy.servicesPlaceholder
          }
        />
        <TextareaField
          id="demo-message"
          name="message"
          label={copy.message}
          rows={5}
          placeholder={copy.messagePlaceholder}
        />
      </div>
      {status === "error" ? (
        <p className={styles.formError} role="alert">
          {copy.error}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={status === "loading"}
      >
        {status === "loading" ? copy.submitting : copy.submit}
      </Button>
    </form>
  );
}
