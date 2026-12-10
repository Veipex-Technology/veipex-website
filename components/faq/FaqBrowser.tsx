"use client";

import { useMemo, useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/ui/Icon";
import type { HomeFaq } from "@/lib/content/types";
import styles from "./FaqBrowser.module.css";

type FaqBrowserProps = {
  faqs: HomeFaq[];
  labels: { all: string; search?: string; noMatches: string; clear: string };
};

// Remove inline styles (e.g. pasted background highlights) from answer HTML
function stripInlineStyles(html: string) {
  return html.replace(/\s+style=(["'])[\s\S]*?\1/gi, "");
}

export function FaqBrowser({ faqs, labels }: FaqBrowserProps) {
  const [category, setCategory] = useState("");

  const cleanFaqs = useMemo(
    () =>
      faqs.map((faq) => ({
        ...faq,
        question:
          typeof faq.question === "string"
            ? stripInlineStyles(faq.question)
            : faq.question,
        answer:
          typeof faq.answer === "string"
            ? stripInlineStyles(faq.answer)
            : faq.answer,
      })),
    [faqs],
  );

  const categories = useMemo(
    () =>
      [
        ...new Set(cleanFaqs.map((faq) => faq.category).filter(Boolean)),
      ] as string[],
    [cleanFaqs],
  );

  const filtered = cleanFaqs.filter(
    (faq) => !category || faq.category === category,
  );

  return (
    <div>
      {categories.length ? (
        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            className={!category ? styles.activeTab : ""}
            onClick={() => setCategory("")}
          >
            {labels.all}
          </button>
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? styles.activeTab : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length ? (
        <>
          <div className={styles.list}>
            <Accordion items={filtered} variant="list" />
          </div>
        </>
      ) : (
        <div className={styles.empty}>
          <Icon name="help" size={34} />
          <p>{labels.noMatches}</p>
          <button type="button" onClick={() => setCategory("")}>
            {labels.clear}
          </button>
        </div>
      )}
    </div>
  );
}
