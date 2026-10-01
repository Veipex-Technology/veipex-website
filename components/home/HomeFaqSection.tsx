import { Accordion } from "@/components/ui/Accordion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeFaq } from "@/lib/content/types";
import styles from "./HomeFaqSection.module.css";

export type HomeFaqSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  faqs: HomeFaq[];
};

export function HomeFaqSection({
  eyebrow,
  title,
  description,
  faqs,
}: HomeFaqSectionProps) {
  return (
    <section className="section section--alt" aria-labelledby="home-faq-title">
      <div className="container">
        <SectionHeading
          id="home-faq-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className={styles.accordionWrap}>
          <Accordion items={faqs} defaultOpenId={faqs[0]?.id} />
        </div>
      </div>
    </section>
  );
}
