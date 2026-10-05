"use client";

import { useMemo, useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/ui/Icon";
import type { HomeFaq } from "@/lib/content/types";
import styles from "./FaqBrowser.module.css";

type FaqBrowserProps = {
  faqs: HomeFaq[];
  labels: { all: string; search: string; noMatches: string; clear: string };
};

export function FaqBrowser({ faqs, labels }: FaqBrowserProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = useMemo(
    () =>
      [...new Set(faqs.map((faq) => faq.category).filter(Boolean))] as string[],
    [faqs],
  );
  const filtered = faqs.filter(
    (faq) =>
      (!category || faq.category === category) &&
      (!query || faq.question.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div>
      <div className={styles.searchWrap}>
        <Icon name="help" size={20} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={labels.search}
          aria-label={labels.search}
        />
      </div>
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
        <Accordion items={filtered} variant="list" />
      ) : (
        <div className={styles.empty}>
          <Icon name="help" size={34} />
          <p>{labels.noMatches}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("");
            }}
          >
            {labels.clear}
          </button>
        </div>
      )}
    </div>
  );
}
