import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { BlogItem } from "@/lib/content/types";
import styles from "./HomeSectionGrid.module.css";

export type LatestBlogsProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  viewAllLabel: string;
  learnMoreLabel: string;
  blogs: BlogItem[];
};

export function LatestBlogs({
  locale,
  eyebrow,
  title,
  description,
  viewAllLabel,
  learnMoreLabel,
  blogs,
}: LatestBlogsProps) {
  return (
    <section
      className="section section--alt"
      aria-labelledby="latest-blogs-title"
    >
      <div className="container">
        <SectionHeading
          id="latest-blogs-title"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <ul role="list" className={styles.grid3}>
          {blogs.map((post, idx) => (
            <Card
              key={post.slug}
              title={post.title}
              description={post.excerpt}
              meta={`${post.category} • ${post.date}`}
              icon={post.icon}
              image={post.image}
              href={localizedPath(locale, post.href)}
              learnMoreLabel={learnMoreLabel}
              delay={idx * 80}
            />
          ))}
        </ul>

        <div className={styles.bottomAction}>
          <ButtonLink
            href={localizedPath(locale, "/blog")}
            variant="secondary"
            icon="arrow"
          >
            {viewAllLabel}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
