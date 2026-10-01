import Link from "next/link";
import { Icon } from "./Icon";
import styles from "./Pagination.module.css";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  /** Builds the href for a given 1-based page number. */
  hrefFor: (page: number) => string;
  labels: { previous: string; next: string; page: string };
};

/** Page numbers to render around the current page, with "…" gaps. Always includes first/last. */
function pageTokens(current: number, total: number): (number | "gap")[] {
  const tokens = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...tokens]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | "gap")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

export function Pagination({
  currentPage,
  totalPages,
  hrefFor,
  labels,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={labels.page} className={styles.pagination}>
      <PageLink
        page={currentPage - 1}
        href={hrefFor(currentPage - 1)}
        disabled={currentPage <= 1}
        className={styles.edge}
        aria-label={labels.previous}
      >
        <Icon name="chevron" size={18} className={styles.prev} />
      </PageLink>

      <ul role="list" className={styles.list}>
        {pageTokens(currentPage, totalPages).map((token, index) =>
          token === "gap" ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={token}>
              <PageLink
                page={token}
                href={hrefFor(token)}
                current={token === currentPage}
              >
                {token}
              </PageLink>
            </li>
          ),
        )}
      </ul>

      <PageLink
        page={currentPage + 1}
        href={hrefFor(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={styles.edge}
        aria-label={labels.next}
      >
        <Icon name="chevron" size={18} />
      </PageLink>
    </nav>
  );
}

function PageLink({
  page,
  href,
  current,
  disabled,
  className,
  children,
  ...rest
}: {
  page: number;
  href: string;
  current?: boolean;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  const classes = `${styles.item} ${className ?? ""}`;
  if (disabled) {
    return (
      <span className={classes} aria-disabled="true" {...rest}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={classes}
      aria-current={current ? "page" : undefined}
      {...rest}
    >
      {children}
    </Link>
  );
}
