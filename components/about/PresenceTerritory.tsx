"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { Icon } from "@/components/ui/Icon";
import type { PresenceCountry } from "@/lib/data/about";
import { CountryFlag } from "./CountryFlags";
import styles from "./AboutPresence.module.css";

export type PresenceTerritoryProps = {
  country: PresenceCountry;
  activeBadge: string;
  index: number;
};

const TILT_LIMIT_DEG = 4;

const fallbackCountryImages: Record<PresenceCountry["code"], string> = {
  EG: "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1200&q=80",
  SA: "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1200&q=80",
  AE: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
  KE: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80",
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PresenceTerritory({
  country,
  activeBadge,
  index,
}: PresenceTerritoryProps) {
  const cellRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const frameRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const headingId = useId();
  const [imageFailed, setImageFailed] = useState<
    "primary" | "fallback" | "none"
  >("primary");

  // Toggle the panel reveal state as it enters and leaves the viewport.
  useEffect(() => {
    const cell = cellRef.current;
    if (!cell) return;

    if (!("IntersectionObserver" in window)) {
      cell.setAttribute("data-revealed", "");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        cell.toggleAttribute("data-revealed", isVisible);
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(cell);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const applyTilt = () => {
    frameRef.current = 0;
    const article = articleRef.current;
    const pointer = pointerRef.current;
    if (!article || !pointer) return;

    article.style.setProperty("--spot-x", `${pointer.x * 100}%`);
    article.style.setProperty("--spot-y", `${pointer.y * 100}%`);
    article.style.setProperty(
      "--rx",
      `${((pointer.y - 0.5) * 2 * TILT_LIMIT_DEG).toFixed(2)}deg`,
    );
    article.style.setProperty(
      "--ry",
      `${((0.5 - pointer.x) * 2 * TILT_LIMIT_DEG).toFixed(2)}deg`,
    );
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;

    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
    };

    if (!frameRef.current) {
      frameRef.current = requestAnimationFrame(applyTilt);
    }
  };

  const handlePointerLeave = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    pointerRef.current = null;

    const article = articleRef.current;
    if (!article) return;
    article.style.setProperty("--rx", "0deg");
    article.style.setProperty("--ry", "0deg");
  };

  const imageSrc =
    imageFailed === "none"
      ? undefined
      : imageFailed === "fallback"
        ? fallbackCountryImages[country.code]
        : country.countryImage || fallbackCountryImages[country.code];
  const phoneHref = country.phone
    ? `tel:${country.phone.replace(/[^\d+]/g, "")}`
    : null;
  const hasContacts = Boolean(
    country.address ||
    (country.code === "EG" && (country.phone || country.email)),
  );

  return (
    <div
      ref={cellRef}
      className={styles.cell}
      style={{ "--i": index } as CSSProperties}
    >
      <article
        ref={articleRef}
        className={styles.territory}
        data-country={country.code}
        aria-labelledby={headingId}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className={styles.spotlight} aria-hidden="true" />

        <div className={styles.body}>
          <header className={styles.top}>
            <span className={styles.flagWrap}>
              <CountryFlag
                code={country.code}
                size={40}
                className={styles.flag}
              />
            </span>
            <span className={styles.badge}>
              <span className={styles.liveDot} aria-hidden="true" />
              {activeBadge}
            </span>
          </header>

          <div className={styles.heading}>
            <h3 id={headingId} className={styles.countryName}>
              {country.countryName}
            </h3>
            {country.capitalCity ? (
              <span className={styles.capitalCity}>{country.capitalCity}</span>
            ) : null}
            {country.role ? (
              <p className={styles.role}>{country.role}</p>
            ) : null}
          </div>

          <div className={styles.media}>
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt=""
                aria-hidden="true"
                fill
                unoptimized
                sizes="(max-width: 580px) 80vw, (max-width: 1100px) 50vw, 25vw"
                className={styles.image}
                onError={() =>
                  setImageFailed((state) =>
                    state === "primary" && country.countryImage
                      ? "fallback"
                      : "none",
                  )
                }
              />
            ) : null}
          </div>

          {hasContacts ? (
            <ul className={styles.contacts}>
              {country.address ? (
                <li className={styles.contactItem}>
                  <Icon name="pin" size={16} className={styles.contactIcon} />
                  <span>{country.address}</span>
                </li>
              ) : null}
              {country.code === "EG" && country.phone && phoneHref ? (
                <li className={styles.contactItem}>
                  <Icon name="phone" size={16} className={styles.contactIcon} />
                  <a className={styles.contactLink} href={phoneHref} dir="ltr">
                    {country.phone}
                  </a>
                </li>
              ) : null}
              {country.code === "EG" && country.email ? (
                <li className={styles.contactItem}>
                  <Icon name="mail" size={16} className={styles.contactIcon} />
                  <a
                    className={styles.contactLink}
                    href={`mailto:${country.email}`}
                    dir="ltr"
                  >
                    {country.email}
                  </a>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </article>
    </div>
  );
}
