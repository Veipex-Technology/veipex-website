import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagination } from "@/components/ui/Pagination";
import { BlogSlider, type BlogSlide } from "@/components/blog/BlogSlider";
import styles from "@/components/blog/BlogShowcase.module.css";
import { getBlogs } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { canRegister } from "@/lib/events";

const PAGE_SIZE = 9;
// How many of the fetched posts rotate in the slider (set to PAGE_SIZE to include all)
const SLIDER_SIZE = 5;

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

  type Blog = (typeof blogs)[number];
  const badgeFor = (blog: Blog) =>
    blog.isEvent
      ? `${copy.event}${canRegister(blog) ? ` · ${copy.register}` : ""}`
      : blog.category;

  // Slider and grid both come from the same ERP posts
  const slides: BlogSlide[] = visibleBlogs
    .slice(0, SLIDER_SIZE)
    .map((blog) => ({
      key: blog.slug,
      title: blog.title,
      excerpt: blog.excerpt,
      image: blog.image,
      href: localizedPath(lang, blog.href),
      badge: badgeFor(blog),
    }));
  const gridBlogs = visibleBlogs;

  const titleWords = copy.title.split(" ").filter(Boolean);
  const titleLead = titleWords.slice(0, -1).join(" ");
  const titleLast = titleWords[titleWords.length - 1] ?? "";

  return (
    <>
      <h1 className={styles.srOnly}>{copy.title}</h1>

      <BlogSlider
        slides={slides}
        label={copy.title}
        readMoreLabel={copy.readMore}
        previousLabel={copy.previous}
        nextLabel={copy.next}
      />

      <main className={styles.listing}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            {titleLead ? `${titleLead} ` : ""}
            <span className={styles.highlight}>{titleLast}</span>
          </h2>

          {gridBlogs.length ? (
            <ul className={styles.grid} role="list">
              {gridBlogs.map((blog) => (
                <li key={blog.slug}>
                  <Link
                    className={styles.card}
                    href={localizedPath(lang, blog.href)}
                  >
                    <div className={styles.cardMedia}>
                      {blog.image ? (
                        <Image
                          src={blog.image}
                          alt=""
                          fill
                          unoptimized
                          sizes="(max-width: 560px) 100vw, (max-width: 1000px) 50vw, 400px"
                          className={styles.cover}
                        />
                      ) : (
                        <span
                          className={styles.mediaFallback}
                          aria-hidden="true"
                        />
                      )}
                      {badgeFor(blog) ? (
                        <span className={styles.cardBadge}>
                          {badgeFor(blog)}
                        </span>
                      ) : null}
                    </div>
                    <div className={styles.cardBody}>
                      <p className={styles.cardMeta}>
                        {`${blog.author || blog.category} · ${
                          blog.isEvent ? blog.eventDate || blog.date : blog.date
                        }`}
                      </p>
                      <h3 className={styles.cardTitle}>{blog.title}</h3>
                      {blog.excerpt ? (
                        <p className={styles.cardExcerpt}>{blog.excerpt}</p>
                      ) : null}
                      <span className={styles.cardLink}>{copy.readMore}</span>
                    </div>
                  </Link>
                </li>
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
