import { Reveal } from "./Reveal";
import styles from "./SectionHeading.module.css";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  id?: string;
  stagger?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
  stagger = false,
}: SectionHeadingProps) {
  if (stagger) {
    return (
      <div
        className={`${styles.heading} ${align === "center" ? styles.center : ""}`}
      >
        {eyebrow ? (
          <Reveal as="span" duration={0.6} delay={0}>
            <span className="eyebrow">{eyebrow}</span>
          </Reveal>
        ) : null}
        <Reveal
          as="h2"
          id={id}
          className={styles.title}
          duration={0.6}
          delay={100}
        >
          {title}
        </Reveal>
        {description ? (
          <Reveal as="p" className={styles.description} duration={0.6} delay={200}>
            <span dangerouslySetInnerHTML={{ __html: description }} />
          </Reveal>
        ) : null}
      </div>
    );
  }

  return (
    <Reveal
      className={`${styles.heading} ${align === "center" ? styles.center : ""}`}
    >
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {description ? (
        <p
          className={styles.description}
          dangerouslySetInnerHTML={{ __html: description }}
        ></p>
      ) : null}
    </Reveal>
  );
}
