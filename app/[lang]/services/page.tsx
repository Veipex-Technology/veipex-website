import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { FrappeIcon } from "@/components/FrappeIcon";
import { Reveal } from "@/components/Reveal";
import { getHomeServices } from "@/lib/data/services";
import { erpFileUrl } from "@/lib/erpnext/client";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import styles from "./page.module.css";

type ServicesPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: ServicesPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const dict = await getDictionary(lang);
  return {
    title: dict.servicesPage.title,
    description: dict.servicesPage.description,
    alternates: {
      canonical: `/${lang}/services`,
      languages: {
        en: "/en/services",
        ar: "/ar/services",
        "x-default": "/en/services",
      },
    },
  };
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [dict, services] = await Promise.all([
    getDictionary(lang),
    getHomeServices(lang),
  ]);
  const page = dict.servicesPage;

  return (
    <>
      <header className={styles.header}>
        <div className="container">
          <span className="eyebrow">{page.eyebrow}</span>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.description}>{page.description}</p>
          <ButtonLink
            href={localizedPath(lang, "/request-demo")}
            variant="primary"
            size="lg"
            icon="arrow"
          >
            {dict.cta.bookDemo}
          </ButtonLink>
        </div>
      </header>

      <main>
        {services.map((service, index) => (
          <section
            key={service.slug}
            id={service.slug}
            className={`${styles.serviceSection} ${index % 2 === 1 ? styles.alt : ""}`}
            aria-labelledby={`${service.slug}-title`}
          >
            <div className="container">
              <Reveal className={styles.serviceLayout}>
                <div className={styles.serviceMedia}>
                  {erpFileUrl(service.image) ? (
                    <Image
                      src={erpFileUrl(service.image) as string}
                      alt={service.title}
                      fill
                      unoptimized
                      sizes="(max-width: 700px) 100vw, 45vw"
                    />
                  ) : (
                    <FrappeIcon name={service.icon} size={48} />
                  )}
                </div>
                <div className={styles.serviceCopy}>
                  <div className={styles.serviceHeading}>
                    <span className={styles.number} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 id={`${service.slug}-title`}>{service.title}</h2>
                  </div>
                  <div
                    className={styles.serviceDescription}
                    dangerouslySetInnerHTML={{ __html: service.description }}
                  />
                </div>
              </Reveal>
            </div>
          </section>
        ))}
      </main>

      <section
        className={styles.ctaSection}
        aria-labelledby="services-cta-title"
      >
        <div className="container">
          <div className={styles.cta}>
            <div>
              <h2 id="services-cta-title">{page.title}</h2>
              <p>{page.description}</p>
            </div>
            <ButtonLink
              href={localizedPath(lang, "/request-demo")}
              variant="light"
              size="lg"
              icon="arrow"
            >
              {dict.cta.bookDemo}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
