"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef, type Ref } from "react";
import type { CSSProperties } from "react";
import styles from "./page.module.css";

type TechnologyStackCardProps = {
  description: string | null;
  image: string | null;
  index: number;
  isLast: boolean;
  isRtl: boolean;
  title: string;
  arabicTitle?: string | null;
};

type PanelScrollStyle = {
  scale: MotionValue<number>;
  rotate: MotionValue<number>;
  overlayOpacity: MotionValue<number>;
};

type TechnologyStackPanelProps = Omit<
  TechnologyStackCardProps,
  "arabicTitle"
> & {
  panelRef?: Ref<HTMLLIElement>;
  reduceMotion: boolean;
  scrollStyle?: PanelScrollStyle;
};

const toneClasses = [
  styles.tone0,
  styles.tone1,
  styles.tone2,
  styles.tone3,
] as const;

const revealVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const fadeVariants = {
  hidden: { opacity: 0, y: 0 },
  visible: { opacity: 1, y: 0 },
};

export function TechnologyStackCard({
  arabicTitle,
  ...props
}: TechnologyStackCardProps) {
  const reduceMotion = useReducedMotion();

  // Arabic: use the Arabic name, fall back to the English one if it is empty
  const cardProps = {
    ...props,
    title: props.isRtl ? arabicTitle || props.title : props.title,
  };

  if (cardProps.isLast || reduceMotion) {
    return (
      <TechnologyStackPanel
        {...cardProps}
        reduceMotion={reduceMotion === true}
      />
    );
  }

  return <AnimatedTechnologyStackCard {...cardProps} />;
}

function AnimatedTechnologyStackCard(
  props: Omit<TechnologyStackCardProps, "arabicTitle">,
) {
  const panelRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: panelRef,
    offset: ["start start", "end start"],
  });
  const scrollStyle = {
    scale: useTransform(scrollYProgress, [0, 1], [1, 0.94]),
    rotate: useTransform(scrollYProgress, [0, 1], [0, props.isRtl ? 2 : -2]),
    overlayOpacity: useTransform(scrollYProgress, [0, 1], [0, 0.18]),
  };

  return (
    <TechnologyStackPanel
      {...props}
      panelRef={panelRef}
      reduceMotion={false}
      scrollStyle={scrollStyle}
    />
  );
}

function TechnologyStackPanel({
  description,
  image,
  index,
  title,
  panelRef,
  reduceMotion,
  scrollStyle,
}: TechnologyStackPanelProps) {
  const indexLabel = String(index + 1).padStart(2, "0");
  const toneClass = toneClasses[index % toneClasses.length] ?? styles.tone0;

  return (
    <li
      ref={panelRef}
      className={styles.stackItem}
      style={{ "--i": index } as CSSProperties}
    >
      <motion.div
        className={styles.panelInner}
        style={
          scrollStyle
            ? {
                scale: scrollStyle.scale,
                rotate: scrollStyle.rotate,
                transformOrigin: "top center",
              }
            : undefined
        }
      >
        <article className={`${styles.technologyCard} ${toneClass}`}>
          <div className={styles.copy}>
            <motion.span
              className={styles.indexLabel}
              initial={reduceMotion ? false : "hidden"}
              whileInView={reduceMotion ? undefined : "visible"}
              variants={reduceMotion ? fadeVariants : revealVariants}
              transition={{ duration: 0.45, ease: "easeOut" }}
              viewport={{ once: false, amount: 0.3 }}
            >
              {indexLabel}
            </motion.span>
            <motion.h3
              className={styles.itemTitle}
              initial={reduceMotion ? false : "hidden"}
              whileInView={reduceMotion ? undefined : "visible"}
              variants={reduceMotion ? fadeVariants : revealVariants}
              transition={{ duration: 0.45, ease: "easeOut" }}
              viewport={{ once: false, amount: 0.3 }}
            >
              {title}
            </motion.h3>
          </div>

          <motion.div
            className={styles.media}
            initial={reduceMotion ? false : "hidden"}
            whileInView={reduceMotion ? undefined : "visible"}
            variants={reduceMotion ? fadeVariants : revealVariants}
            transition={{ duration: 0.45, ease: "easeOut" }}
            viewport={{ once: false, amount: 0.3 }}
          >
            {image ? (
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 900px) 566px, 100vw"
                unoptimized
              />
            ) : (
              <div className={styles.mediaPlaceholder} aria-hidden="true">
                <span className={styles.placeholderShape} />
                <span className={styles.placeholderNumber}>{indexLabel}</span>
              </div>
            )}
          </motion.div>

          {description ? (
            <motion.div
              className={styles.richDescription}
              initial={reduceMotion ? false : "hidden"}
              whileInView={reduceMotion ? undefined : "visible"}
              variants={reduceMotion ? fadeVariants : revealVariants}
              transition={{ duration: 0.45, ease: "easeOut" }}
              viewport={{ once: false, amount: 0.3 }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          ) : null}

          {scrollStyle ? (
            <motion.div
              className={styles.overlay}
              aria-hidden="true"
              style={{ opacity: scrollStyle.overlayOpacity }}
            />
          ) : null}
        </article>
      </motion.div>
    </li>
  );
}
