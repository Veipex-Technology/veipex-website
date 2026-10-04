import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { getBlogs } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

const PAGE_SIZE = 9;

type BlogPageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.blogPage.title,
    description: dict.blogPage.description,
    alternates: {
      canonical: `/${lang}/blog`,
      languages: { en: "/en/blog", ar: "/ar/blog", "x-default": "/en/blog" },
    },
  };
}

export default async function BlogPage({
  params,
  searchParams,
}: BlogPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [{ page: requestedPage }, dict, blogs] = await Promise.all([
    searchParams,
    getDictionary(lang),
    getBlogs(lang),
  ]);
  const pageCount = Math.max(1, Math.ceil(blogs.length / PAGE_SIZE));
  const currentPage = Math.min(
    pageCount,
    Math.max(1, Number.parseInt(requestedPage || "1", 10) || 1),
  );
  const visibleBlogs = blogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const copy = dict.blogPage;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
      </header>

      <main className="section">
        <div className="container">
          {visibleBlogs.length ? (
            <ul className={styles.grid} role="list">
              {visibleBlogs.map((blog, index) => (
                <Card
                  key={blog.slug}
                  title={blog.title}
                  description={blog.excerpt}
                  image={blog.image}
                  icon={blog.icon}
                  unoptimizedImage
                  href={localizedPath(lang, blog.href)}
                  learnMoreLabel={copy.viewBlog}
                  meta={`${blog.category} · ${blog.date}`}
                  delay={index * 60}
                />
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>{copy.empty}</p>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={pageCount}
            hrefFor={(page) => localizedPath(lang, `/blog?page=${page}`)}
            labels={{
              previous: copy.previous,
              next: copy.next,
              page: copy.page,
            }}
          />
        </div>
      </main>
    </>
  );
}
