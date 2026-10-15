import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { FrappeIcon } from "@/components/FrappeIcon";
import { Icon, type IconName } from "./Icon";
import { Reveal } from "./Reveal";
import styles from "./Card.module.css";

export type CardProps = {
  title: string;
  description?: string;
  image?: string | null;
  icon?: string | null;
  /** Wraps the whole card in a link; omit for non-clickable cards (e.g. team members). */
  href?: string;
  learnMoreLabel?: string;
  /** Small text above the title, e.g. a date, category or role. */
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
  className?: string;
};

/**
 * Generic content card used for technologies, services, product sub-items, blog posts,
 * events and team members. The whole card is the link (when `href` is set) so "Learn More"
 * is a visual affordance rather than a nested, separately-focusable anchor.
 */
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
  className,
}: CardProps) {
  const content = (
    <>
      {image ? (
        <div className={`${styles.media} ${styles[imageAspect]}`}>
          <Image
            src={image}
            alt=""
            fill
            unoptimized={unoptimizedImage}
            sizes="(max-width: 640px) 100vw, 33vw"
            className={`${styles.image} ${imageFit === "contain" ? styles.containImage : ""}`}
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
          className={`${styles.body} ${descriptionOnHover ? styles.descriptionOnHover : ""}`}
        >
          {meta ? <div className={styles.meta}>{meta}</div> : null}
          <h3 className={styles.title}>{title}</h3>
          {description ? (
            <p
              className={`${styles.description} ${descriptionOnHover ? styles.hoverDescription : ""} ${descriptionClassName ?? ""}`}
              dangerouslySetInnerHTML={{ __html: description }}
            ></p>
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
    <Reveal as="li" delay={delay} duration={duration}>
      {card}
    </Reveal>
  );
}
