"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/form/TextField";
import { PhoneField } from "@/components/ui/form/PhoneField";
import { Modal } from "@/components/ui/Modal";
import styles from "./LeadCaptureModal.module.css";

export type LeadCaptureLabels = {
  closeMenu: string;
  title: string;
  description: string;
  name: string;
  middleName: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  nameRequired: string;
  phoneRequired: string;
  emailInvalid: string;
  fieldRequired: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
};

type LeadCaptureModalProps = {
  open: boolean;
  onClose: () => void;
  resource: string;
  sheet_url?: string | null;
  labels: LeadCaptureLabels;
};

type LeadCaptureResponse = {
  ok?: boolean;
  downloadUrl?: string;
  leadName?: string;
  existing?: boolean;
  error?: string;
};

type FormErrors = {
  name?: string;
  middleName?: string;
  phone?: string;
  email?: string;
  city?: string;
  state?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Download the generated datasheet.
function triggerDownload(url: string) {
  const link = document.createElement("a");

  link.href = url;
  link.download = "";
  link.rel = "noopener noreferrer";

  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function LeadCaptureModal({
  open,
  onClose,
  resource,
  sheet_url,
  labels,
}: LeadCaptureModalProps) {
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const fileUrl = sheet_url?.trim() ?? "";

  useEffect(() => {
    if (!open) {
      setErrors({});
      setStatus("idle");
    }
  }, [open]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (status === "loading") return;

    // Ensure the datasheet URL is available.
    if (!fileUrl) {
      console.error("[lead-capture] Missing sheet_url for resource:", resource);
      setStatus("error");
      return;
    }

    const data = new FormData(e.currentTarget);

    const name = String(data.get("name") ?? "").trim();
    const middleName = String(data.get("middle_name") ?? "").trim();
    const dial = String(data.get("phone_code") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "")
      .trim()
      .toLowerCase();
    const city = String(data.get("city") ?? "").trim();
    const state = String(data.get("state") ?? "").trim();

    const nextErrors: FormErrors = {};

    if (!name) nextErrors.name = labels.nameRequired;
    if (!middleName) nextErrors.middleName = labels.fieldRequired;
    if (!phone) nextErrors.phone = labels.phoneRequired;
    if (!email || !EMAIL.test(email)) nextErrors.email = labels.emailInvalid;
    if (!city) nextErrors.city = labels.fieldRequired;
    if (!state) nextErrors.state = labels.fieldRequired;

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    // Combine dial code and national number.
    const fullPhone = `${dial}${phone}`.replace(/\s+/g, "");

    setStatus("loading");

    try {
      const response = await fetch("/api/lead-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          middleName,
          phone: fullPhone,
          email,
          city,
          state,
          resource,
          fileUrl,
        }),
      });

      const body = (await response.json()) as LeadCaptureResponse;

      if (!response.ok || !body.ok || !body.downloadUrl) {
        throw new Error(body.error || "Unable to generate datasheet download.");
      }

      triggerDownload(body.downloadUrl);
      setStatus("success");
    } catch (error) {
      console.error("[lead-capture] Submission failed:", error);
      setStatus("error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={labels.title}
      description={labels.description}
      closeLabel={labels.closeMenu}
    >
      {status === "success" ? (
        <p className={styles.success} role="status">
          {labels.success}
        </p>
      ) : (
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <TextField
            id="lead-name"
            name="name"
            label={labels.name}
            required
            error={errors.name}
            autoComplete="name"
          />

          <TextField
            id="lead-middle-name"
            name="middle_name"
            label={labels.middleName}
            required
            error={errors.middleName}
            autoComplete="additional-name"
          />

          <PhoneField
            id="lead-phone"
            name="phone"
            label={labels.phone}
            required
            error={errors.phone}
            autoComplete="tel-national"
          />

          <TextField
            id="lead-email"
            name="email"
            type="email"
            label={labels.email}
            required
            error={errors.email}
            autoComplete="email"
            dir="ltr"
          />

          <TextField
            id="lead-city"
            name="city"
            label={labels.city}
            required
            error={errors.city}
            autoComplete="address-level2"
          />

          <TextField
            id="lead-state"
            name="state"
            label={labels.state}
            required
            error={errors.state}
            autoComplete="address-level1"
          />

          {status === "error" && (
            <p className={styles.formError} role="alert">
              {!fileUrl
                ? "The datasheet is currently unavailable. Please contact us."
                : labels.error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={status === "loading"}
          >
            {status === "loading" ? labels.submitting : labels.submit}
          </Button>
        </form>
      )}
    </Modal>
  );
}
