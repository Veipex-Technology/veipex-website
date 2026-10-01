"use client";

import { useState, type FormEvent } from "react";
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
  phone: string;
  email: string;
  nameRequired: string;
  phoneRequired: string;
  emailInvalid: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
};

type LeadCaptureModalProps = {
  open: boolean;
  onClose: () => void;
  /** Identifies the resource being requested (e.g. a product sub-item slug); sent to the API. */
  resource: string;
  labels: LeadCaptureLabels;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Triggers a browser download from `url` without navigating away from the page. */
function triggerDownload(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function LeadCaptureModal({
  open,
  onClose,
  resource,
  labels,
}: LeadCaptureModalProps) {
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const dial = String(data.get("phone_code") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();

    const nextErrors: typeof errors = {};
    if (!name) nextErrors.name = labels.nameRequired;
    if (!phone) nextErrors.phone = labels.phoneRequired;
    if (!email || !EMAIL.test(email)) nextErrors.email = labels.emailInvalid;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      const response = await fetch("/api/lead-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: `${dial}${phone}`,
          email,
          resource,
        }),
      });
      const body = (await response.json()) as {
        downloadUrl?: string;
        error?: string;
      };
      if (!response.ok || !body.downloadUrl)
        throw new Error(body.error ?? "request-failed");

      triggerDownload(body.downloadUrl);
      setStatus("success");
    } catch {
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
          {status === "error" ? (
            <p className={styles.formError} role="alert">
              {labels.error}
            </p>
          ) : null}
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
