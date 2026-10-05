"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { MultiSelectField } from "@/components/ui/form/MultiSelectField";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/config";
import styles from "./BlogFilterBar.module.css";

export function BlogFilterBar({
  locale,
  search,
  categories,
  selectedCategories,
  searchLabel,
  categoryLabel,
}: {
  locale: Locale;
  search: string;
  categories: string[];
  selectedCategories: string[];
  searchLabel: string;
  categoryLabel: string;
}) {
  const router = useRouter();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const query = String(data.get("q") || "").trim();
    if (query) params.set("q", query);
    data
      .getAll("category")
      .forEach((value) => params.append("category", String(value)));
    router.push(localizedPath(locale, `/blog?${params.toString()}`));
  };

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      {/* <MultiSelectField
        id="blog-categories"
        name="category"
        label={""}
        options={categories.map((value) => ({ value, label: value }))}
        defaultValue={selectedCategories}
        placeholder={categoryLabel}
      /> */}
      <input
        name="q"
        defaultValue={search}
        placeholder={searchLabel}
        aria-label={searchLabel}
      />
      <Button type="submit" variant="primary">
        {searchLabel}
      </Button>
    </form>
  );
}
