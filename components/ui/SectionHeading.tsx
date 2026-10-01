import { Reveal } from "./Reveal";
import styles from "./SectionHeading.module.css";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  id?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
}: SectionHeadingProps) {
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
