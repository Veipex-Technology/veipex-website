"use client";

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { DemoBanner } from "@/components/ui/DemoBanner";
import type { Locale } from "@/lib/i18n/config";
import type { AboutOverviewData } from "@/lib/data/about";
import styles from "./AboutOverview.module.css";

export type AboutOverviewProps = {
  locale: Locale;
  data: AboutOverviewData;
};

// replace placeholder values and labels with verified figures before launch.
const STAT_PLACEHOLDERS: { value: string; label: Record<Locale, string> }[] = [
  { value: "04", label: { en: "Countries", ar: "دولة" } },
  { value: "50", label: { en: "Vendor partners", ar: "شريك تقني" } },
  { value: "100", label: { en: "Enterprise clients", ar: "عميل مؤسسي" } },
  { value: "24/7", label: { en: "Support coverage", ar: "تغطية الدعم" } },
];

// Bridge endpoint labels. Review both locales.
const BRIDGE_LABELS: Record<Locale, { from: string; to: string }> = {
  en: { from: "Global Innovators", to: "Regional Enterprises" },
  ar: { from: "المبتكرون العالميون", to: "المؤسسات الإقليمية" },
};

// Must match the title text verbatim so the gradient sweep applies.
const KEY_PHRASE: Record<Locale, string> = {
  en: "Smarter Future",
  ar: "مستقبل أذكى",
};

// Bridge geometry in a 1000x200 viewBox. Nodes sit at the path endpoints.
const ARC_PATH = "M 20 180 C 230 -30, 770 -30, 980 180";

type TitleToken = { text: string; isKey: boolean };

function tokenizeTitle(title: string, phrase: string): TitleToken[] {
  const toWords = (segment: string): TitleToken[] =>
    segment
      .split(/\s+/)
      .filter(Boolean)
      .map((text) => ({ text, isKey: false }));

  const at = phrase ? title.indexOf(phrase) : -1;
  if (at === -1) return toWords(title);

  return [
    ...toWords(title.slice(0, at)),
    { text: phrase, isKey: true },
    ...toWords(title.slice(at + phrase.length)),
  ];
}

export function AboutOverview({ locale, data }: AboutOverviewProps) {
  const paragraphs = data.storyParagraphs.slice(0, 3);
  const titleTokens = tokenizeTitle(data.title, KEY_PHRASE[locale]);
  const bridgeLabels = BRIDGE_LABELS[locale];

  // useId may contain characters that are invalid inside url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const arcId = `${uid}-arc`;

  const rootRef = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Marks [data-reveal] elements once they enter the viewport.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.setAttribute("data-revealed", ""));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-revealed", entry.isIntersecting);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // The chapter crossing the middle band of the viewport is active.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveIndex(Number(entry.target.getAttribute("data-index")));
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Desktop, fine-pointer only: cursor spotlight follows the pointer.
  useEffect(() => {
    const root = rootRef.current;
    const spot = spotRef.current;
    if (!root || !spot) return;
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canHover.matches) return;

    const onMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      spot.style.transform = `translate3d(${event.clientX - rect.left}px, ${event.clientY - rect.top}px, 0)`;
    };

    root.addEventListener("pointermove", onMove);
    return () => root.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section
      ref={rootRef}
      className={`section ${styles.about}`}
      aria-labelledby="about-overview-title"
    >
      <div className={styles.bg} aria-hidden="true">
        <Image
          src="/images/about-us.jpg"
          alt=""
          fill
          sizes="100vw"
          className={styles.bgImage}
        />
      </div>
      <div className={styles.grid} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowA}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowB}`} aria-hidden="true" />
      <div ref={spotRef} className={styles.spot} aria-hidden="true" />

      <div className={`container ${styles.content}`}>
        <div className={styles.intro}>
          <div className={styles.aside}>
            <span className={`eyebrow ${styles.reveal}`} data-reveal>
              {data.eyebrow}
            </span>

            <h2
              id="about-overview-title"
              className={styles.headline}
              data-reveal
            >
              {titleTokens.map((token, idx) => (
                <Fragment key={`${idx}-${token.text}`}>
                  {idx > 0 ? " " : null}
                  <span
                    className={
                      token.isKey
                        ? `${styles.word} ${styles.keyPhrase}`
                        : styles.word
                    }
                    data-text={token.isKey ? token.text : undefined}
                    style={{ "--i": idx } as CSSProperties}
                  >
                    {token.text}
                  </span>
                </Fragment>
              ))}
            </h2>

            <p
              className={`${styles.lead} ${styles.reveal}`}
              data-reveal
              style={{ "--delay": "300ms" } as CSSProperties}
            >
              {data.lead}
            </p>

            <div className={styles.bridge} data-reveal>
              <div className={styles.bridgeFrame}>
                <svg
                  className={styles.bridgeSvg}
                  viewBox="0 0 1000 200"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={`${uid}-line`}
                      gradientUnits="userSpaceOnUse"
                      x1="20"
                      y1="0"
                      x2="980"
                      y2="0"
                    >
                      <stop
                        offset="0"
                        style={{ stopColor: "var(--color-primary)" }}
                      />
                      <stop
                        offset="0.5"
                        style={{ stopColor: "var(--color-accent)" }}
                      />
                      <stop
                        offset="1"
                        style={{ stopColor: "var(--color-secondary)" }}
                      />
                    </linearGradient>
                    <radialGradient id={`${uid}-glow`}>
                      <stop
                        offset="0"
                        style={{
                          stopColor: "var(--color-accent)",
                          stopOpacity: 0.6,
                        }}
                      />
                      <stop
                        offset="1"
                        style={{
                          stopColor: "var(--color-accent)",
                          stopOpacity: 0,
                        }}
                      />
                    </radialGradient>
                  </defs>

                  <path className={styles.bridgeTrack} d={ARC_PATH} />
                  <path
                    id={arcId}
                    className={styles.bridgePath}
                    d={ARC_PATH}
                    pathLength={1}
                    stroke={`url(#${uid}-line)`}
                  />
                  <circle className={styles.nodeStart} cx="20" cy="180" r="9" />
                  <circle className={styles.nodeEnd} cx="980" cy="180" r="9" />

                  <g className={styles.bridgeDot}>
                    <circle
                      className={styles.bridgeGlow}
                      r="18"
                      fill={`url(#${uid}-glow)`}
                    />
                    <circle className={styles.bridgeCore} r="4.5" />
                    <animateMotion dur="6s" repeatCount="indefinite">
                      <mpath href={`#${arcId}`} />
                    </animateMotion>
                  </g>
                </svg>
              </div>

              <div className={styles.bridgeLabels}>
                <span className={styles.bridgeLabelFrom}>
                  {bridgeLabels.from}
                </span>
                <span className={styles.bridgeLabelTo}>{bridgeLabels.to}</span>
              </div>
            </div>
          </div>

          <ol className={styles.chapters}>
            {paragraphs.map((para, idx) => (
              <li
                key={idx}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`${styles.chapter} ${styles.reveal}`}
                data-reveal
                data-index={idx}
                data-active={idx === activeIndex ? "true" : "false"}
                style={{ "--delay": `${idx * 120}ms` } as CSSProperties}
              >
                <span className={styles.numeral} aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className={styles.paragraph}>{para}</p>
              </li>
            ))}
          </ol>
        </div>

        <dl className={`${styles.stats} ${styles.reveal}`} data-reveal>
          {STAT_PLACEHOLDERS.map((stat) => (
            <div key={stat.label.en} className={styles.stat}>
              <dt className={styles.statLabel}>{stat.label[locale]}</dt>
              <dd className={styles.statValue}>{stat.value}</dd>
            </div>
          ))}
        </dl>

        {/* <div className={styles.demo}>
          <DemoBanner
            locale={locale}
            title={data.demoTitle}
            description={data.demoDescription}
            ctaText={data.ctaText}
            ctaHref={data.ctaHref}
          />
        </div> */}
      </div>
    </section>
  );
}
