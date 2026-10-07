import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { ProductSubItemList } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type HomeProductsProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  learnMoreLabel: string;
  products: ProductSubItemList[];
};

export function HomeProducts({
  locale,
  eyebrow,
  title,
  description,
  learnMoreLabel,
  products,
}: HomeProductsProps) {
  console.log(products[2].description);
  return (
    <section
      className="section section--alt"
      aria-labelledby="home-products-title"
    >
      <div className="container">
        <SectionHeading
          id="home-products-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <ul role="list" className={styles.grid3}>
          {products.map((item, idx) => (
            <Card
              key={item.slug}
              title={item.title}
              description={item.description}
              meta={item.category}
              icon={item.icon}
              image={item.image}
              descriptionClassName={styles.productDescription}
              href={localizedPath(locale, item.href)}
              learnMoreLabel={learnMoreLabel}
              delay={idx * 70}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
