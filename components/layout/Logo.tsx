import Link from "next/link";
import Image from "next/image";
import styles from "./Logo.module.css";
import logo from "./../../public/logo.png";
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
      <span className={styles.logoFrame}>
        <Image
          src={logo}
          alt=""
          width={1920}
          height={1080}
          className={styles.logoImage}
          priority
        />
      </span>
    </Link>
  );
}
