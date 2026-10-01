"use client";

import { useId, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./NewsletterForm.module.css";

type Labels = {
  emailLabel: string;
  placeholder: string;
  subscribe: string;
  subscribing: string;
  success: string;
  invalid: string;
  error: string;
};

type Status = "idle" | "loading" | "success" | "invalid" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm({ labels }: { labels: Labels }) {
  const inputId = useId();
  const messageId = useId();
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();

    if (!EMAIL.test(email)) {
      setStatus("invalid");
      return;
    }

    setStatus("loading");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company: data.get("company") }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  const message =
    status === "success"
      ? labels.success
      : status === "invalid"
        ? labels.invalid
        : status === "error"
          ? labels.error
          : "";

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.row}>
        <label htmlFor={inputId} className="sr-only">
          {labels.emailLabel}
        </label>
        <input
          id={inputId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          required
          placeholder={labels.placeholder}
          className={styles.input}
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={message ? messageId : undefined}
          onChange={() =>
            status !== "idle" && status !== "loading" && setStatus("idle")
          }
        />
        {/* Honeypot for bots; hidden from people and assistive tech */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className={styles.honeypot}
        />
        <button
          type="submit"
          className={styles.button}
          disabled={status === "loading"}
        >
          <span>
            {status === "loading" ? labels.subscribing : labels.subscribe}
          </span>
          <Icon name="send" size={18} className="icon-directional" />
        </button>
      </div>
      <p
        id={messageId}
        className={styles.message}
        data-status={status}
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </form>
  );
}
