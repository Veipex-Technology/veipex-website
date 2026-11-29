"use client";

import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { MissionVisionValueItem } from "@/lib/data/about";
import styles from "./AboutMissionVision.module.css";

export type AboutMissionVisionProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** Expects [mission, vision] in that order. */
  items: MissionVisionValueItem[];
};

type PanelVariant = "mission" | "vision";

const PANEL_NUMBERS: Record<PanelVariant, string> = {
  mission: "01",
  vision: "02",
};

// Arc endpoints sit under each panel's centre in a 1000x88 viewBox.
const ARC_PATH = "M 250 0 C 330 88, 670 88, 750 0";

type PanelProps = {
  item: MissionVisionValueItem;
  variant: PanelVariant;
};

function Panel({ item, variant }: PanelProps) {
  const headingId = useId();
  const isMission = variant === "mission";

  // Moves the cursor glow. Visibility is limited to fine-pointer hover in CSS.
  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const panel = event.currentTarget;
    const spot = panel.querySelector<HTMLElement>("[data-spot]");
    if (!spot) return;
    const rect = panel.getBoundingClientRect();
    spot.style.transform = `translate3d(${event.clientX - rect.left}px, ${event.clientY - rect.top}px, 0)`;
  };

  return (
    <article
      aria-labelledby={headingId}
      className={`${styles.panel} ${isMission ? styles.panelMission : styles.panelVision}`}
      onPointerMove={handlePointerMove}
    >
      <span className={styles.mesh} aria-hidden="true" />
      <span className={styles.hairlines} aria-hidden="true" />
      {isMission ? (
        <span className={styles.ghost} aria-hidden="true">
          {PANEL_NUMBERS[variant]}
        </span>
      ) : null}
      <span className={styles.spot} data-spot aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.topRow}>
          <span className={styles.chip}>{item.tag}</span>
          <div className={styles.ring}>
            <Icon name={item.icon} size={36} className={styles.icon} />
            <span
              className={`${styles.orbit} ${
                isMission ? styles.orbitMission : styles.orbitVision
              }`}
              aria-hidden="true"
            >
              <span className={styles.orbitDot} />
            </span>
          </div>
        </div>

        <h3 id={headingId} className={styles.title}>
          {item.title}
        </h3>
        <p className={styles.body}>{item.description}</p>

        {item.highlights.length > 0 ? (
          <ol role="list" className={styles.timeline}>
            {item.highlights.map((highlight, index) => (
              <li
                key={index}
                className={styles.timelineItem}
                style={{ "--i": index } as CSSProperties}
              >
                {highlight}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </article>
  );
}

export function AboutMissionVision({
  eyebrow,
  title,
  description,
  items,
}: AboutMissionVisionProps) {
  const rootRef = useRef<HTMLElement>(null);
  // useId may contain characters that are invalid inside url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [mission, vision] = items;

  // Reveals the two content columns once they enter the viewport.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-reveal]");
    const timelines = root.querySelectorAll<HTMLOListElement>(
      `.${styles.timeline}`,
    );

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.setAttribute("data-revealed", ""));
      timelines.forEach((timeline) => timeline.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    const timelineObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        }
      },
      { threshold: 0.3 },
    );

    timelines.forEach((timeline) => timelineObserver.observe(timeline));
    return () => {
      observer.disconnect();
      timelineObserver.disconnect();
    };
  }, []);

  if (!mission || !vision) return null;

  return (
    <section
      ref={rootRef}
      className={`section section--alt ${styles.section}`}
      aria-labelledby="about-mvv-title"
    >
      <div className="container">
        <SectionHeading
          id="about-mvv-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.panels}>
          <div
            className={`${styles.frame} ${styles.frameMission}`}
            data-reveal
            style={{ "--delay": "0ms" } as CSSProperties}
          >
            <Panel item={mission} variant="mission" />
          </div>

          <div
            className={`${styles.frame} ${styles.frameVision}`}
            data-reveal
            style={{ "--delay": "160ms" } as CSSProperties}
          >
            <Panel item={vision} variant="vision" />
          </div>

          <span className={styles.axis} aria-hidden="true" />

          <svg
            className={styles.arc}
            data-reveal
            viewBox="0 0 1000 88"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={`${uid}-arc`}
                gradientUnits="userSpaceOnUse"
                x1="250"
                y1="0"
                x2="750"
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
            </defs>

            <path className={styles.arcTrack} d={ARC_PATH} />
            <path
              id={`${uid}-path`}
              className={styles.arcPath}
              d={ARC_PATH}
              pathLength={1}
              stroke={`url(#${uid}-arc)`}
            />
            <g className={styles.arcDot}>
              <circle className={styles.arcHalo} r="10" />
              <circle className={styles.arcCore} r="4.5" />
              <animateMotion dur="5s" repeatCount="indefinite">
                <mpath href={`#${uid}-path`} />
              </animateMotion>
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
