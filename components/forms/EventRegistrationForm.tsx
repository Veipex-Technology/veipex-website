"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { PhoneField } from "@/components/ui/form/PhoneField";
import {
  SelectField,
  type SelectOption,
} from "@/components/ui/form/SelectField";
import { TextField } from "@/components/ui/form/TextField";
import styles from "./EventRegistrationForm.module.css";

type EventRegistrationFormProps = {
  eventSlug: string;
  ticketTypes: string[];
  labels: {
    name: string;
    email: string;
    phone: string;
    ticketType: string;
    ticketPlaceholder: string;
    register: string;
    submitting: string;
    success: string;
    error: string;
    nameRequired: string;
    emailInvalid: string;
    phoneRequired: string;
  };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EventRegistrationForm({
  eventSlug,
  ticketTypes,
  labels,
}: EventRegistrationFormProps) {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (!name || !email || !EMAIL.test(email) || !phone) {
      setError(
        !name
          ? labels.nameRequired
          : !phone
            ? labels.phoneRequired
            : labels.emailInvalid,
      );
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError("");
    try {
      const response = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: eventSlug,
          name,
          email,
          phone,
          ticketType:
            ticketTypes.length > 1 ? data.get("ticketType") : undefined,
        }),
      });
      const result = (await response.json()) as {
        confirmation?: string;
        ticket?: string;
        error?: string;
      };
      if (!response.ok) throw new Error(result.error || labels.error);
      setStatus("success");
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

  const options: SelectOption[] = ticketTypes.map((ticket) => ({
    value: ticket,
    label: ticket,
  }));
  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <TextField
        id="event-name"
        name="name"
        label={labels.name}
        required
        autoComplete="name"
      />
      <TextField
        id="event-email"
        name="email"
        label={labels.email}
        type="email"
        required
        autoComplete="email"
        dir="ltr"
      />
      <PhoneField id="event-phone" name="phone" label={labels.phone} required />
      {ticketTypes.length > 1 ? (
        <SelectField
          id="event-ticket"
          name="ticketType"
          label={labels.ticketType}
          options={options}
          placeholder={labels.ticketPlaceholder}
          required
        />
      ) : null}
      {status === "error" ? (
        <p className={styles.error} role="alert">
          {error || labels.error}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={status === "loading"}
      >
        {status === "loading" ? labels.submitting : labels.register}
      </Button>
    </form>
  );
}
