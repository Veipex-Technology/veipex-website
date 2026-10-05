import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { BlogFilterBar } from "@/components/blog/BlogFilterBar";
import { getBlogs } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { canRegister } from "@/lib/events";
import styles from "./page.module.css";

const PAGE_SIZE = 9;

type BlogPageProps = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    page?: string;
    category?: string | string[];
    q?: string;
  }>;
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

  const [{ page: requestedPage, category, q = "" }, dict, blogs] =
    await Promise.all([searchParams, getDictionary(lang), getBlogs(lang)]);
  const categories = [
    ...new Set(blogs.map((blog) => blog.category).filter(Boolean)),
  ];
  const selectedCategories = category
    ? Array.isArray(category)
      ? category
      : [category]
    : [];
  const filteredBlogs = blogs.filter(
    (blog) =>
      (!selectedCategories.length ||
        selectedCategories.includes(blog.category)) &&
      (!q || blog.title.toLowerCase().includes(q.toLowerCase())),
  );
  const pageCount = Math.max(1, Math.ceil(filteredBlogs.length / PAGE_SIZE));
  const currentPage = Math.min(
    pageCount,
    Math.max(1, Number.parseInt(requestedPage || "1", 10) || 1),
  );
  const visibleBlogs = filteredBlogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const copy = dict.blogPage;
  const featured = currentPage === 1 ? visibleBlogs[0] : null;
  const gridBlogs = currentPage === 1 ? visibleBlogs.slice(1) : visibleBlogs;

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          <BlogFilterBar
            locale={lang}
            search={q}
            categories={categories}
            selectedCategories={selectedCategories}
            searchLabel={copy.search}
            categoryLabel={copy.category}
          />
        </div>
      </header>

      <main className="section">
        <div className="container">
          {featured ? (
            <>
              <Card
                title={featured.title}
                description={featured.excerpt}
                image={featured.image}
                icon={featured.icon}
                href={localizedPath(lang, featured.href)}
                learnMoreLabel={copy.readMore}
                meta={`${featured.author || featured.category} · ${featured.eventDate || featured.date}`}
                badge={
                  featured.isEvent
                    ? `${copy.event}${canRegister(featured) ? ` · ${copy.register}` : ""}`
                    : featured.category
                }
                imageAspect="wide"
                unoptimizedImage
                className={styles.featured}
              />
              <ul className={styles.grid} role="list">
                {gridBlogs.map((blog, index) => (
                  <Card
                    key={blog.slug}
                    title={blog.title}
                    description={blog.excerpt}
                    image={blog.image}
                    icon={blog.icon}
                    unoptimizedImage
                    href={localizedPath(lang, blog.href)}
                    learnMoreLabel={copy.viewBlog}
                    meta={`${blog.author || blog.category} · ${blog.isEvent ? blog.eventDate || blog.date : blog.date}`}
                    badge={
                      blog.isEvent
                        ? `${copy.event}${canRegister(blog) ? ` · ${copy.register}` : ""}`
                        : blog.category
                    }
                    delay={index * 60}
                  />
                ))}
              </ul>
            </>
          ) : filteredBlogs.length ? (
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
                  learnMoreLabel={copy.readMore}
                  meta={`${blog.author || blog.category} · ${blog.isEvent ? blog.eventDate || blog.date : blog.date}`}
                  badge={
                    blog.isEvent
                      ? `${copy.event}${canRegister(blog) ? ` · ${copy.register}` : ""}`
                      : blog.category
                  }
                  delay={index * 60}
                />
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              {category ? copy.noCategory : copy.empty}
            </p>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={pageCount}
            hrefFor={(page) =>
              localizedPath(
                lang,
                `/blog?page=${page}${selectedCategories.map((item) => `&category=${encodeURIComponent(item)}`).join("")}${q ? `&q=${encodeURIComponent(q)}` : ""}`,
              )
            }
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
