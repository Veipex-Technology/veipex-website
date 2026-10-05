"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PhoneField } from "@/components/ui/form/PhoneField";
import { TextField } from "@/components/ui/form/TextField";
import styles from "./BlogEventRegistration.module.css";

export function BlogEventRegistration({
  blogPost,
  labels,
}: {
  blogPost: string;
  labels: {
    title: string;
    name: string;
    email: string;
    phone: string;
    submit: string;
    submitting: string;
    success: string;
    error: string;
  };
}) {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("fullName") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const nextErrors: Record<string, string> = {};
    if (!fullName) nextErrors.fullName = "Required";
    if (!email || !/^\S+@\S+\.\S+$/.test(email))
      nextErrors.email = "Invalid email";
    if (!phone) nextErrors.phone = "Required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setStatus("loading");
    try {
      const response = await fetch("/api/blog/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blogPost,
          fullName,
          email,
          phone: `${data.get("phone_code") || ""}${phone}`,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || labels.error);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success")
    return (
      <div className={styles.success} role="status">
        <span>✓</span>
        <p>{labels.success}</p>
      </div>
    );
  return (
    <div className={styles.card}>
      <h2>{labels.title}</h2>
      <form onSubmit={onSubmit} noValidate>
        <TextField
          id="blog-event-name"
          name="fullName"
          label={labels.name}
          required
          error={errors.fullName}
        />
        <TextField
          id="blog-event-email"
          name="email"
          label={labels.email}
          type="email"
          required
          error={errors.email}
          dir="ltr"
        />
        <PhoneField
          id="blog-event-phone"
          name="phone"
          label={labels.phone}
          required
          error={errors.phone}
        />
        {status === "error" ? (
          <p className={styles.error} role="alert">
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
    </div>
  );
}
