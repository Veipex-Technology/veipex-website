"use client";

import { usePathname } from "next/navigation";
import { useReveal } from "@/src/hooks/useReveal";
import { NewsletterForm } from "@/components/layout/footer/NewsletterForm";
import styles from "./NewsletterSection.module.css";

export type NewsletterSectionLabels = {
  title: string;
  description: string;
  emailLabel: string;
  placeholder: string;
  subscribe: string;
  subscribing: string;
  success: string;
  invalid: string;
  error: string;
};

type NewsletterSectionProps = {
  labels: NewsletterSectionLabels;
};

export function NewsletterSection({ labels }: NewsletterSectionProps) {
  const pathname = usePathname();
  const ref = useReveal<HTMLElement>(pathname);

  return (
    <section
      ref={ref}
      className={styles.newsletter}
      aria-labelledby="newsletter-title"
    >
      <div className={styles.newsletterCopy}>
        <h2 id="newsletter-title" className={styles.newsletterTitle}>
          {labels.title}
        </h2>
        <p>{labels.description}</p>
      </div>
      <NewsletterForm
        labels={{
          emailLabel: labels.emailLabel,
          placeholder: labels.placeholder,
          subscribe: labels.subscribe,
          subscribing: labels.subscribing,
          success: labels.success,
          invalid: labels.invalid,
          error: labels.error,
        }}
      />
    </section>
  );
}
