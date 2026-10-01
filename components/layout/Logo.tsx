import Link from "next/link";
import styles from "./Logo.module.css";

/** Placeholder wordmark — swap the SVG/text for the supplied logo file (e.g. next/image from /public). */
export function Logo({
  href,
  label,
  inverted = false,
}: {
  href: string;
  label: string;
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`${styles.logo} ${inverted ? styles.inverted : ""}`}
    >
      <svg viewBox="0 0 40 40" width={38} height={38} aria-hidden="true">
        <defs>
          <linearGradient id="veipex-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5A43C1" />
            <stop offset="55%" stopColor="#7B61FF" />
            <stop offset="100%" stopColor="#2F80ED" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#veipex-mark)" />
        <path
          d="M11 12.5 20 29l9-16.5"
          fill="none"
          stroke="#fff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={styles.wordmark} dir="ltr">
        VEIPEX<span className={styles.sub}>Technologies</span>
      </span>
    </Link>
  );
}
