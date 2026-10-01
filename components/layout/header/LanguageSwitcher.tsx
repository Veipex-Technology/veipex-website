"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LOCALE_COOKIE,
  localeMeta,
  locales,
  type Locale,
} from "@/lib/i18n/config";
import styles from "./LanguageSwitcher.module.css";

export function LanguageSwitcher({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname() ?? `/${locale}`;
  const hrefFor = (target: Locale) =>
    pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${target}`);

  return (
    <div
      role="group"
      aria-label={label}
      className={`${styles.switcher} ${className ?? ""}`}
    >
      {locales.map((target) => {
        const current = target === locale;
        return (
          <Link
            key={target}
            href={hrefFor(target)}
            hrefLang={target}
            lang={target}
            aria-label={localeMeta[target].label}
            aria-current={current ? "true" : undefined}
            className={styles.option}
            onClick={() => {
              document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
            }}
          >
            {target.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
