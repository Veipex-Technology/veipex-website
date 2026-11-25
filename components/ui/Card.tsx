import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { FrappeIcon } from "@/components/FrappeIcon";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";
import styles from "./Card.module.css";
import { getErpImageUrl } from "@/lib/erpnext/erp-image";

export type CardProps = {
  title: string;
  description?: string;
  image?: string | null;
  icon?: string | null;
  href?: string;
  learnMoreLabel?: string;
  meta?: ReactNode;
  badge?: string;
  imageAspect?: "video" | "square" | "portrait" | "wide";
  imageFit?: "cover" | "contain";
  unoptimizedImage?: boolean;
  descriptionOnHover?: boolean;
  descriptionClassName?: string;
  logoOnly?: boolean;
  delay?: number;
  duration?: number;
  disableReveal?: boolean;
  revealY?: number;
  revealScale?: number;
  revealViewportAmount?: number;
  className?: string;
};

export function Card({
  title,
  description,
  image,
  icon,
  href,
  learnMoreLabel,
  meta,
  badge,
  imageAspect = "video",
  imageFit = "cover",
  unoptimizedImage = false,
  descriptionOnHover = false,
  descriptionClassName,
  logoOnly = false,
  delay,
  duration = 0.75,
  disableReveal = false,
  revealY,
  revealScale,
  revealViewportAmount,
  className,
}: CardProps) {
  const content = (
    <>
      {image ? (
        <div className={`${styles.media} ${styles[imageAspect]}`}>
          <Image
            src={getErpImageUrl(image) ?? ""}
            alt=""
            fill
            unoptimized={unoptimizedImage}
            sizes="(max-width: 640px) 100vw, 33vw"
            className={`${styles.image} ${
              imageFit === "contain" ? styles.containImage : ""
            }`}
          />

          {badge ? <span className={styles.badge}>{badge}</span> : null}
        </div>
      ) : icon ? (
        <div
          className={`${styles.media} ${styles[imageAspect]} ${styles.iconMedia}`}
        >
          <FrappeIcon name={icon} size={32} />

          {badge ? <span className={styles.badge}>{badge}</span> : null}
        </div>
      ) : null}

      {logoOnly ? null : (
        <div
          className={`${styles.body} ${
            descriptionOnHover ? styles.descriptionOnHover : ""
          }`}
        >
          {meta ? <div className={styles.meta}>{meta}</div> : null}

          <h3 className={styles.title}>{title}</h3>

          {description ? (
            <div
              className={`${styles.description} ${
                descriptionOnHover ? styles.hoverDescription : ""
              } ${descriptionClassName ?? ""}`}
              dangerouslySetInnerHTML={{
                __html: description,
              }}
            />
          ) : null}

          {href && learnMoreLabel ? (
            <span className={styles.more}>
              {learnMoreLabel}
              <Icon name="arrow" size={16} />
            </span>
          ) : null}
        </div>
      )}
    </>
  );

  const classes = `${styles.card} ${className ?? ""}`;

  const card = href ? (
    <Link href={href} className={classes}>
      {content}
    </Link>
  ) : (
    <article className={classes}>{content}</article>
  );

  return disableReveal ? (
    card
  ) : (
    <Reveal
      as="li"
      delay={delay}
      duration={duration}
      offsetY={revealY}
      initialScale={revealScale}
      viewportAmount={revealViewportAmount}
    >
      {card}
    </Reveal>
  );
}
