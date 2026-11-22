"use client";

import { motion, useReducedMotion } from "framer-motion";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { HomeContent } from "@/lib/content/types";
import { ButtonLink } from "@/components/ui/Button";
import styles from "./CtaBand.module.css";

export function CtaBand({
  locale,
  cta,
}: {
  locale: Locale;
  cta: HomeContent["cta"];
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="section" aria-labelledby="cta-title">
      <div className="container">
        <motion.div
          className={styles.band}
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 45, scale: 0.96 }
          }
          whileInView={
            shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
          }
          viewport={{ once: false, amount: 0.25 }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileHover={shouldReduceMotion ? undefined : { y: -4 }}
        >
          <div className={styles.copy}>
            <motion.h2
              id="cta-title"
              className={styles.title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: false, amount: 0.25 }}
              transition={{
                duration: 0.6,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {cta.title}
            </motion.h2>
            <motion.p
              className={styles.description}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: false, amount: 0.25 }}
              transition={{
                duration: 0.6,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {cta.description}
            </motion.p>
          </div>
          <motion.div
            className={styles.actions}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
            whileInView={
              shouldReduceMotion
                ? undefined
                : { opacity: 1, y: 0, scale: 1 }
            }
            viewport={{ once: false, amount: 0.25 }}
            transition={{
              duration: 0.6,
              delay: 0.36,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <ButtonLink
              href={localizedPath(locale, cta.primary.href)}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {cta.primary.label}
            </ButtonLink>
            <ButtonLink
              href={localizedPath(locale, cta.secondary.href)}
              variant="ghost"
              size="lg"
            >
              {cta.secondary.label}
            </ButtonLink>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
