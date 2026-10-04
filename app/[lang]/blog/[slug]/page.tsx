import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getBlogPost } from "@/lib/data/blogs";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";
import styles from "./page.module.css";

type BlogDetailPageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = await getBlogPost(lang, slug);
  if (!post) return {};

  return {
    title: post.title || post.name,
    description: post.meta_description || post.blog_intro || undefined,
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  const [post, dict] = await Promise.all([
    getBlogPost(lang, slug),
    getDictionary(lang),
  ]);
  if (!post) notFound();

  const title = post.title || post.name;
  const content =
    post.content_html ||
    post.content ||
    post.content_md ||
    post.blog_intro ||
    "";
  const isHtml = Boolean(post.content_html || post.content);

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.headerContent}`}>
          <p className="eyebrow">
            {post.blog_category || dict.blogPage.eyebrow}
          </p>
          <h1>{title}</h1>
          <div className={styles.meta}>
            {post.blogger ? (
              <span>
                {dict.blogDetail.author} {post.blogger}
              </span>
            ) : null}
            {post.published_on ? (
              <span>
                {dict.blogDetail.published} {post.published_on}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <main className="section">
        <article className={`container ${styles.article}`}>
          {post.image ? (
            <div className={styles.featuredImage}>
              <Image
                src={post.image}
                alt={title}
                fill
                unoptimized
                sizes="(max-width: 900px) 100vw, 900px"
              />
            </div>
          ) : null}
          <div className={styles.content}>
            <h2>{dict.blogDetail.content}</h2>
            {isHtml ? (
              <div dangerouslySetInnerHTML={{ __html: content }} />
            ) : (
              <p className={styles.markdown}>{content}</p>
            )}
          </div>
        </article>
      </main>
    </>
  );
}
