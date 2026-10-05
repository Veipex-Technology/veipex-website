"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PhoneField } from "@/components/ui/form/PhoneField";
import { TextareaField } from "@/components/ui/form/TextareaField";
import { TextField } from "@/components/ui/form/TextField";
import styles from "./ContactForm.module.css";

type ContactFormProps = {
  labels: {
    name: string;
    phone: string;
    email: string;
    subject: string;
    message: string;
    submit: string;
    submitting: string;
    success: string;
    error: string;
  };
};

export function ContactForm({ labels }: ContactFormProps) {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: `${data.get("phone_code") || ""}${data.get("phone") || ""}`,
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || labels.error);
      setStatus("success");
      event.currentTarget.reset();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : labels.error,
      );
      setStatus("error");
    }
  };

  if (status === "success")
    return (
      <p className={styles.success} role="status">
        {labels.success}
      </p>
    );

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <TextField
        id="contact-name"
        name="name"
        label={labels.name}
        required
        autoComplete="name"
      />
      <PhoneField
        id="contact-phone"
        name="phone"
        label={labels.phone}
        required
      />
      <TextField
        id="contact-email"
        name="email"
        label={labels.email}
        type="email"
        required
        autoComplete="email"
        dir="ltr"
      />
      <TextField
        id="contact-subject"
        name="subject"
        label={labels.subject}
        required
      />
      <TextareaField
        id="contact-message"
        name="message"
        label={labels.message}
        required
        rows={6}
      />
      {status === "error" ? (
        <p className={styles.error} role="alert">
          {error}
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
  );
}
