import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/lib/content/types";
import styles from "./NavThumb.module.css";

type NavThumbProps = {
  image?: string | null;
  icon?: IconName;
  size?: "sm" | "md" | "lg";
};

/** Square visual for menu entries: CMS image when available, otherwise a branded icon tile. Decorative only. */
export function NavThumb({ image, icon, size = "md" }: NavThumbProps) {
  return (
    <span className={`${styles.thumb} ${styles[size]}`} aria-hidden="true">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- CMS host varies per environment
        <img src={image} alt="" loading="lazy" decoding="async" />
      ) : (
        <Icon
          name={icon ?? "sparkles"}
          size={size === "lg" ? 26 : size === "md" ? 20 : 16}
        />
      )}
    </span>
  );
}
