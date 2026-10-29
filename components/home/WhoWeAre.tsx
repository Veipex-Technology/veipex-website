import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import styles from "./WhoWeAre.module.css";
import heroImg from "@/public/images/about.jpg";

export type WhoWeAreProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  p1: string;
  p2: string;
  cta: string;
  imageAlt: string;
  /** Office / team photograph. Swap the bundled placeholder for a real photo. */
  image?: string;
};

/**
 * Split "Who We Are" panel: narrative copy beside a photograph.
 *
 * The content column is first in the DOM so the photograph lands on the inline-end
 * side (right in LTR, left in RTL) without duplicating markup per direction; on
 * mobile the columns stack with the photo first.
 */
export function WhoWeAre({
  locale,
  eyebrow,
  title,
  p1,
  p2,
  cta,
  imageAlt,
  image = "/images/about.jpg",
}: WhoWeAreProps) {
  return (
    <section className="section" aria-labelledby="who-we-are-title">
      <div className="container">
        <div className={styles.panel}>
          <div className={styles.contentCol}>
            <Reveal>
              <span className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</span>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="who-we-are-title" className={styles.title}>
                {title}
              </h2>
            </Reveal>
            <Reveal delay={140}>
              <p className={styles.paragraph}>{p1}</p>
            </Reveal>
            <Reveal delay={200}>
              <p className={styles.paragraph}>{p2}</p>
            </Reveal>
            <Reveal delay={260}>
              <ButtonLink
                href={localizedPath(locale, "/about-us")}
                variant="primary"
                icon="arrow"
              >
                {cta}
              </ButtonLink>
            </Reveal>
          </div>

          <Reveal delay={120} className={styles.photoCol}>
            <div className={styles.photoFrame}>
              <img
                src={image}
                alt={imageAlt}
                className={styles.photo}
                loading="lazy"
                decoding="async"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
