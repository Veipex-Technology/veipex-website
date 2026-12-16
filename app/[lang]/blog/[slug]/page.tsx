import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { BlogEventRegistration } from "@/components/blog/BlogEventRegistration";
import { getBlogPost, getBlogs } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { canRegister } from "@/lib/events";
import { TableOfContents } from "./TableOfContents";
import { buildToc } from "./toc";
import styles from "./page.module.css";

type BlogDetailPageProps = { params: Promise<{ lang: string; slug: string }> };

// Slugs can arrive URL-encoded (e.g. "%2F" instead of "/"),
// so decode both sides before comparing them.
function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = await getBlogPost(lang, slug);
  return post
    ? {
        title: post.title || post.name,
        description:
          (lang === "ar"
            ? post.blog_intro || post.meta_description
            : post.meta_description || post.blog_intro) || undefined,
      }
    : {};
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const [post, dict, allPosts] = await Promise.all([
    getBlogPost(lang, slug),
    getDictionary(lang),
    getBlogs(lang),
  ]);
  if (!post) notFound();

  const dir = lang === "ar" ? "rtl" : "ltr";
  const title = post.title || post.name;
  const isEvent =
    post.is_event === true ||
    post.is_event === 1 ||
    post.is_event === "1" ||
    post.is_event === "true";
  const content =
    post.content_html ||
    post.content ||
    post.content_md ||
    post.blog_intro ||
    "";
  const { html: contentHtml, items: tocItems } = buildToc(content);

  // Related posts: exclude the current one, put the same category first,
  // then fill the remaining places with other posts (3 in total).
  const currentSlug = safeDecode(slug);
  const others = allPosts.filter(
    (item) => safeDecode(item.slug) !== currentSlug,
  );
  const sameCategory = others.filter(
    (item) => item.category === post.blog_category,
  );
  const otherCategories = others.filter(
    (item) => item.category !== post.blog_category,
  );
  const relatedPosts = [...sameCategory, ...otherCategories].slice(0, 3);

  const detail = dict.blogDetail;
  const postPath = `/blog/${slug}`;
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postPath)}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(title)}`;

  return (
    <>
      <header className={styles.header}>
        <div
          className={`container ${styles.headerContent} ${
            post.image ? styles.headerWithImage : ""
          }`}
          dir={dir}
        >
          <div className={styles.headerText}>
            <div className={styles.breadcrumb}>
              <a href={localizedPath(lang, "/blog")}>{detail.blog}</a>
              <span>/</span>
              <span>{post.blog_category || "Technology"}</span>
            </div>
            <span className={styles.category}>
              {post.blog_category || "Technology"}
            </span>
            <h1>{title}</h1>
            <div className={styles.meta}>
              {post.blogger ? (
                <span>
                  {detail.author} {post.blogger}
                </span>
              ) : null}
              {post.published_on ? (
                <span>
                  {detail.published} {post.published_on}
                </span>
              ) : null}
            </div>
            {isEvent ? (
              <div className={styles.eventStrip}>
                <strong>{detail.event}</strong>
                {post.event_date ? (
                  <span>
                    {detail.eventDate}: {post.event_date}
                  </span>
                ) : null}
                {post.event_location ? (
                  <span>
                    {detail.eventLocation}: {post.event_location}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          {post.image ? (
            <div className={styles.featuredImage}>
              <Image
                src={post.image}
                alt={title}
                fill
                unoptimized
                loading="eager"
                sizes="(max-width: 900px) 100vw, 550px"
              />
            </div>
          ) : null}
        </div>
      </header>

      <main>
        <article className={`section ${styles.article}`}>
          <div
            className={`container ${tocItems.length ? styles.articleLayout : ""}`}
          >
            <div className={styles.articleColumn} dir={dir}>
              {isEvent && canRegister(post) ? (
                <BlogEventRegistration
                  blogPost={post.name}
                  labels={{
                    title: detail.registrationTitle,
                    name: detail.registrationName,
                    email: detail.registrationEmail,
                    phone: detail.registrationPhone,
                    submit: detail.registrationSubmit,
                    submitting: detail.registrationSubmitting,
                    success: detail.registrationSuccess,
                    error: detail.registrationError,
                  }}
                />
              ) : null}
              <div className={styles.shareRow}>
                <span>{detail.share}</span>
                <a href={linkedInUrl} aria-label="LinkedIn">
                  in
                </a>
                <a href={whatsappUrl} aria-label="WhatsApp">
                  wa
                </a>
              </div>
              <div className={styles.content}>
                <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
              </div>
              <div className={styles.authorBlock}>
                <div className={styles.avatar}>
                  {(post.blogger || "V").slice(0, 1)}
                </div>
                <div>
                  <strong>{post.blogger || "VEIPEX"}</strong>
                  <p>{detail.authorBio}</p>
                </div>
              </div>
            </div>

            {tocItems.length ? (
              <aside className={styles.sidebar} dir={dir}>
                <TableOfContents
                  key={slug}
                  items={tocItems}
                  title={lang === "ar" ? "جدول المحتويات" : "Table of contents"}
                />
              </aside>
            ) : null}
          </div>
        </article>

        {relatedPosts.length ? (
          <section className="section section--alt">
            <div className={`container ${styles.related}`}>
              <h2>{detail.related}</h2>
              <ul>
                {relatedPosts.map((item) => (
                  <Card
                    key={item.slug}
                    title={item.title}
                    description={item.excerpt}
                    image={item.image}
                    icon={item.icon}
                    href={localizedPath(lang, item.href)}
                    learnMoreLabel={dict.blogPage.readMore}
                    unoptimizedImage
                  />
                ))}
              </ul>
            </div>
          </section>
        ) : null}
        <section className={styles.ctaBand}>
          <div className="container">
            <p>{detail.contact}</p>
            <a href={localizedPath(lang, "/contact-us")}>{detail.contactCta}</a>
          </div>
        </section>
      </main>
    </>
  );
}
