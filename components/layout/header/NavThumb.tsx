import { FrappeIcon } from "@/components/FrappeIcon";
import styles from "./NavThumb.module.css";

type NavThumbProps = {
  image?: string | null;
  icon?: string | null;
  size?: "sm" | "md" | "lg";
  imageVariant?: "tile" | "plain";
};

/** Square visual for menu entries: CMS image when available, otherwise a branded icon tile. Decorative only. */
export function NavThumb({
  image,
  icon,
  size = "md",
  imageVariant = "tile",
}: NavThumbProps) {
  return (
    <span
      className={`${styles.thumb} ${styles[size]} ${image && imageVariant === "plain" ? styles.plainImage : ""}`}
      aria-hidden="true"
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- CMS host varies per environment
        <img src={image} alt="" loading="lazy" decoding="async" />
      ) : (
        <FrappeIcon
          name={icon ?? "sparkles"}
          size={size === "lg" ? 26 : size === "md" ? 20 : 16}
        />
      )}
    </span>
  );
}
