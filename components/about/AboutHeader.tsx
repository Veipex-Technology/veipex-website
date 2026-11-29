import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import styles from "./AboutHeader.module.css";

export function AboutHeader() {
  return (
    <section className={styles.header} aria-label="About Veipex">
      <Reveal className={styles.visual}>
        <div className={styles.imageFrame}>
          <Image
            src="/images/about-us.jpg"
            alt="Veipex team"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className={styles.image}
          />
          <span className={styles.imageGlow} aria-hidden="true" />
        </div>
      </Reveal>
    </section>
  );
}
