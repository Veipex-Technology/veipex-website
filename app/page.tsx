"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  fetchCatalog,
  slugify,
  type ItemRecord,
  type ProductRecord,
} from "./products/catalog";

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-logo ${compact ? "compact" : ""}`}>
      <img
        className="brand-logo-image"
        src="/veipex-logo.png"
        alt="Veipex logo"
      />
    </div>
  );
}

const stripHtml = (value?: string) =>
  (value || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const verticals = [
  "Banking & Financial Services",
  "Government & Public Sector",
  "Healthcare",
  "Healthcare & Wellness",
  "Energy",
  "Education & Training",
  "Retail & Commerce",
  "Logistics & Transport",
  "Hospitality & Travel",
  "Technology & Communication",
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoStatus, setDemoStatus] = useState("");
  const [demoOptions, setDemoOptions] = useState({
    countries: [] as string[],
    products: [] as string[],
    technologies: [] as string[],
    services: [] as string[],
  });
  const [faqs, setFaqs] = useState<[string, string][]>([]);
  const [productCatalog, setProductCatalog] = useState<{
    products: ProductRecord[];
    items: ItemRecord[];
    subItemLists: unknown[];
    subItems: unknown[];
  }>({ products: [], items: [], subItemLists: [], subItems: [] });
  const [productCatalogLoading, setProductCatalogLoading] = useState(true);
  const [productCatalogError, setProductCatalogError] = useState("");

  async function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDemoStatus("Sending your demo request...");

    const form = new FormData(event.currentTarget);

    [
      "interstedin",
      "interested_in_technology",
      "interested_in_services",
    ].forEach((fieldName) => {
      const selected = form.getAll(fieldName);
      if (selected.length > 0) {
        form.set(fieldName, selected.map(String).join(","));
      }
    });

    const response = await fetch("/api/Book-Demo", {
      method: "POST",
      body: form,
    });

    const result = await response.json();

    if (response.ok) {
      setDemoStatus("Your demo request has been sent successfully.");
      event.currentTarget.reset();
      setTimeout(() => {
        setDemoOpen(false);
        setDemoStatus("");
      }, 1200);
      return;
    }

    setDemoStatus(result?.error || "Something went wrong. Please try again.");
  }

  async function loadDemoOptions() {
    try {
      const response = await fetch("/api/Book-Demo", { cache: "no-store" });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "Demo options could not be loaded.");
      }

      const records = Array.isArray(result?.demoForms) ? result.demoForms : [];

      setDemoOptions({
        countries: Array.isArray(result?.countries) ? result.countries : [],
        products: Array.isArray(result?.products) ? result.products : [],
        technologies: Array.isArray(result?.technologies)
          ? result.technologies
          : [],
        services: Array.isArray(result?.services)
          ? result.services
          : records
              .flatMap((item: any) =>
                String(item?.interested_in_services || "").split(/[\n,]/),
              )
              .map((item: string) => item.trim())
              .filter(Boolean),
      });
    } catch (error) {
      console.error("Failed to load demo options:", error);
      setDemoOptions({
        countries: [],
        products: [],
        technologies: [],
        services: [],
      });
    }
  }

  useEffect(() => {
    async function loadFaqs() {
      try {
        const response = await fetch("/api/FAQS", { cache: "no-store" });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error || "FAQs could not be loaded.");
        }

        const faqRecords = Array.isArray(result?.faqList) ? result.faqList : [];

        const mappedFaqs = faqRecords.map((item: any) => {
          const question = stripHtml(item?.frequently_question);
          const answer =
            stripHtml(item?.frequently_answer) || "No answer provided.";

          return [question, answer] as [string, string];
        });

        setFaqs(
          mappedFaqs.filter(
            ([question, answer]: [string, string]) =>
              Boolean(question?.trim()) && Boolean(answer?.trim()),
          ),
        );
      } catch (error) {
        console.error("Failed to load FAQs:", error);
        setFaqs([]);
      }
    }

    async function loadProductCatalog() {
      try {
        const result = await fetchCatalog();
        setProductCatalog(result);
      } catch (error) {
        console.error("Failed to load product catalogue:", error);
        setProductCatalog({
          products: [],
          items: [],
          subItemLists: [],
          subItems: [],
        });
        setProductCatalogError(
          error instanceof Error
            ? error.message
            : "Product catalogue could not be loaded.",
        );
      } finally {
        setProductCatalogLoading(false);
      }
    }

    void loadDemoOptions();
    void loadProductCatalog();
    loadFaqs();

    // Load services for the Services section
    (async function loadServices() {
      try {
        setServicesLoading(true);
        setServicesError("");

        const resp = await fetch("/api/Services", { cache: "no-store" });
        const data = await resp.json();

        if (!resp.ok) {
          throw new Error(data?.error || "Services could not be loaded.");
        }

        const list = Array.isArray(data?.services) ? data.services : [];
        setServicesList(list);
      } catch (err) {
        setServicesError(err instanceof Error ? err.message : String(err));
        setServicesList([]);
      } finally {
        setServicesLoading(false);
      }
    })();
  }, []);

  const itemsByProduct = useMemo(() => {
    const grouped = new Map<string, ItemRecord[]>();

    productCatalog.products.forEach((product) => {
      const productKey = product.name || product.product_category || "Product";
      grouped.set(productKey, []);
    });

    productCatalog.items.forEach((item) => {
      const owner = item.assigned_to_product || "Unassigned product";
      const collection =
        grouped.get(owner) ?? grouped.get("Unassigned product");

      if (collection) {
        collection.push(item);
      }
    });

    return grouped;
  }, [productCatalog.items, productCatalog.products]);

  const [demoServices, setDemoServices] = useState<string[]>([]);
  const [demoServicesLoading, setDemoServicesLoading] = useState(false);
  const [demoServicesError, setDemoServicesError] = useState("");

  const [servicesList, setServicesList] = useState<
    {
      name?: string;
      service_name?: string;
      service_description?: string;
    }[]
  >([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  useEffect(() => {
    if (!demoOpen) return;

    const fetchDemoServices = async () => {
      try {
        setDemoServicesLoading(true);
        setDemoServicesError("");

        const response = await fetch("/api/demo-forms", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Services could not be loaded.");
        }

        const result = await response.json();

        setDemoServices(Array.isArray(result.services) ? result.services : []);
      } catch (error) {
        setDemoServicesError(
          error instanceof Error
            ? error.message
            : "Services could not be loaded.",
        );

        setDemoServices([]);
      } finally {
        setDemoServicesLoading(false);
      }
    };

    fetchDemoServices();
  }, [demoOpen]);
  return (
    <main className="veipex-home">
      <header className="site-header">
        <Link href="/" aria-label="Veipex Technology home">
          <BrandLogo compact />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <Link href="/products">Products</Link>
          <Link href="/technology">Technology</Link>
          <a href="#services">Services</a>
          <a href="#partners">Partners</a>
          <a href="#contact">Contact</a>
        </nav>
        <Link className="header-cta" href="#contact">
          Reach Us <span>↗</span>
        </Link>
        <button
          className="mobile-menu-button"
          aria-label="Toggle mobile menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {mobileMenuOpen && (
        <section className="mobile-menu-panel">
          <div className="mobile-menu-head">
            <div>
              <span className="section-kicker light">Vertical Solutions</span>
              <h3>Verticals</h3>
            </div>
            <button
              className="mobile-close"
              aria-label="Close mobile menu"
              onClick={() => setMobileMenuOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="mobile-verticals">
            {verticals.map((vertical) => (
              <a
                className="mobile-vertical-item"
                href="#contact"
                key={vertical}
              >
                <span>{vertical}</span>
                <small>↗</small>
              </a>
            ))}
          </div>
          <div className="mobile-contact-card">
            <span className="mobile-contact-label">Contact Us</span>
            <a className="mobile-contact-link" href="mailto:hello@veipex.com">
              hello@veipex.com
            </a>
            <a className="mobile-contact-link" href="https://veipex.com">
              www.veipex.com
            </a>
            <span className="mobile-contact-address">
              Veipex Technology Office · Dubai, United Arab Emirates
            </span>
            <a className="mobile-contact-link" href="tel:+97140000000">
              +971 4 000 0000
            </a>
          </div>
        </section>
      )}

      <section className="hero">
        <div className="hero-grid" />

        <div className="hero-copy-wrap">
          <div className="hero-content">
            <div className="hero-kicker">
              <span className="kicker-line" /> Innovate. Secure. Empower.
            </div>
            <h1>
              Distributed by Veipex.
              <br />
              Trusted by Businesses.
            </h1>
            <p className="hero-copy">
              Veipex connects vendors, enterprise teams, and digital capability
              through practical technology distribution, infrastructure,
              cybersecurity, and transformation programs.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  void loadDemoOptions();
                  setDemoOpen(true);
                }}
              >
                Book a Demo <span>↗</span>
              </button>
              <Link className="text-link" href="/products">
                Explore Products <span>→</span>
              </Link>
            </div>

            <div className="hero-proof">
              <div>
                <span className="proof-number">360+</span>
                <span className="proof-label">Technology Programs</span>
              </div>
              <div>
                <span className="proof-number">24/7</span>
                <span className="proof-label">Partner Support</span>
              </div>
              <div>
                <span className="proof-number">01</span>
                <span className="proof-label">Digital Growth Platform</span>
              </div>
            </div>
          </div>

          <div
            className="hero-image-group wow fadeInRight"
            data-wow-delay="1s"
            style={{
              visibility: "visible",
              animationDelay: "1s",
              animationName: "fadeInRight",
            }}
          >
            <div className="group-image1 shake-y">
              <img
                className="image"
                src="https://www.quantumedgemea.com/uploads/511846.png"
                alt="Image"
              />
            </div>
            <div className="group-image2 pulse">
              <img
                src="https://www.quantumedgemea.com/uploads/737862.jpeg"
                alt="Image"
              />
            </div>
            <img
              className="group-image3"
              src="https://www.quantumedgemea.com/img/shape-5.svg"
              alt="Image"
            />
            <img
              className="group-image4 pulse"
              src="https://www.quantumedgemea.com/img/shape-6.svg"
              alt="Image"
            />
            <img
              className="group-image5 pulse"
              src="https://www.quantumedgemea.com/img/shape-7.svg"
              alt="Image"
            />
            <img
              className="group-image6 pulse"
              src="https://www.quantumedgemea.com/img/shape-8.svg"
              alt="Image"
            />
          </div>
        </div>
      </section>

      <section className="section product-catalog" id="products">
        <div className="section-heading">
          <div className="section-kicker">Products</div>
          <h2>ERP-backed product menus for every solution area.</h2>
        </div>

        {productCatalogLoading ? (
          <p className="catalog-status">Loading product catalogue...</p>
        ) : productCatalogError ? (
          <p className="catalog-status error">{productCatalogError}</p>
        ) : productCatalog.products.length === 0 ? (
          <p className="catalog-status">No products available right now.</p>
        ) : (
          <div className="catalog-grid">
            {productCatalog.products.map((product, index) => {
              const productName =
                product.name || product.product_category || "Product";
              const productSlug = slugify(productName);
              const productItems = itemsByProduct.get(productName) ?? [];

              return (
                <article
                  className="catalog-card"
                  key={productSlug || `home-product-${index}`}
                >
                  <div className="catalog-card-header">
                    <span className="catalog-index">0{index + 1}</span>
                    <h3>{productName}</h3>
                  </div>
                  <p className="catalog-card-copy">
                    {product.description || "No description available."}
                  </p>
                  <div className="catalog-item-list">
                    {productItems.length > 0 ? (
                      productItems.slice(0, 6).map((item) => {
                        const itemName =
                          item.name || item.item_category || "Item";

                        return (
                          <Link
                            href={`/products/${productSlug}/${slugify(itemName)}`}
                            key={`${productSlug}-${slugify(itemName)}`}
                          >
                            {itemName}
                          </Link>
                        );
                      })
                    ) : (
                      <span className="catalog-empty">No items linked.</span>
                    )}
                  </div>
                  <Link
                    className="catalog-link"
                    href={`/products/${productSlug}`}
                  >
                    View product →
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="section trust-strip">
        <div className="section-kicker light-black">Our direction</div>
        <div className="trust-grid">
          <article className="trust-card">
            <span>01</span>
            <h3>Innovation</h3>
            <p>
              Turn digital ambition into product strategy, delivery, and
              momentum.
            </p>
          </article>
          <article className="trust-card">
            <span>02</span>
            <h3>Distribution</h3>
            <p>
              Connect vendors, teams, and capabilities across faster channels.
            </p>
          </article>
          <article className="trust-card">
            <span>03</span>
            <h3>Transformation</h3>
            <p>
              Modernize operations with secure technology that grows with you.
            </p>
          </article>
        </div>
      </section>

      <section className="section intro" id="about">
        <div className="section-kicker">About Veipex</div>
        <div>
          <h2>
            We unite technology, <em>strategy</em>, and distribution.
          </h2>
          <p className="lede">
            Veipex transforms how organizations source, build, manage, and scale
            technology capability across cloud, communications, enterprise
            infrastructure, and intelligent business services.
          </p>
          <Link className="arrow-link" href="#technology">
            Discover our capabilities <span>↗</span>
          </Link>
        </div>
      </section>

      <section className="section dark-section" id="technology">
        <div className="section-heading centered-heading">
          <div className="section-kicker light">Technology</div>
          <h2>
            Veipex capability
            <br />
            for a connected enterprise.
          </h2>
        </div>
        <div className="product-grid">
          {[
            [
              "01",
              "Cloud & AI",
              "Design scalable AI, automation, cloud, and managed operations programs.",
            ],
            [
              "02",
              "Unified Communications",
              "Create voice, collaboration, and customer experience systems that move faster.",
            ],
            [
              "03",
              "Cybersecurity",
              "Protect critical systems with strategy, access, resilience, and monitoring.",
            ],
            [
              "04",
              "Systems Integration",
              "Connect your technology stack into one dependable operating model.",
            ],
          ].map(([number, title, text]) => (
            <article className="product-card" key={title}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <a href="#contact" aria-label={`Explore ${title}`}>
                ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="section services" id="services">
        <div className="section-heading">
          <div className="section-kicker">Services</div>
          <h2>
            Delivery that moves
            <br />
            from <em>signal</em> to scale.
          </h2>
        </div>
        <div className="service-list">
          {servicesLoading ? (
            <p className="catalog-status">Loading services...</p>
          ) : servicesError ? (
            <p className="catalog-status error">{servicesError}</p>
          ) : servicesList.length === 0 ? (
            <>
              {[
                [
                  "01",
                  "Strategy & Architecture",
                  "Turn ideas and requirements into a technology roadmap that your business can deliver.",
                ],
                [
                  "02",
                  "Digital Platforms",
                  "Launch customer-facing and internal digital products that connect business goals to modern tools.",
                ],
                [
                  "03",
                  "Managed Infrastructure",
                  "Operate secure, agile cloud and communications environments with vendor alignment.",
                ],
                [
                  "04",
                  "Partner Enablement",
                  "Grow regional ecosystem capability with practical enablement and dependable supply.",
                ],
              ].map(([number, title, text]) => (
                <a
                  className="service-row"
                  href="#contact"
                  key={title as string}
                >
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <b>↗</b>
                </a>
              ))}
            </>
          ) : (
            servicesList.map((s, idx) => {
              const title = s.service_name || s.name || `Service ${idx + 1}`;
              const desc = s.service_description || "No description available.";

              return (
                <a className="service-row" href="#contact" key={title}>
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <b>↗</b>
                </a>
              );
            })
          )}
        </div>
      </section>

      <section className="section vendor-section" id="partners">
        <div className="section-heading">
          <div className="section-kicker">Partner network</div>
          <h2>
            Our vendor ecosystem
            <br />
            brings <em>choice</em> and momentum.
          </h2>
        </div>
        <div className="vendor-grid">
          {[
            "Cloud Systems",
            "Enterprise Networks",
            "Security",
            "UC & Voice",
            "AI Platforms",
            "ERP Solutions",
          ].map((vendor, index) => (
            <article className="vendor-card" key={vendor}>
              <span className="vendor-number">0{index + 1}</span>
              <h3>{vendor}</h3>
              <p>
                Technology capability designed for measurable operational
                growth.
              </p>
              <a href="#contact">Explore ↗</a>
            </article>
          ))}
        </div>
      </section>

      <section className="section stats-band">
        <div className="stats-grid">
          <div>
            <span className="stat-number">360+</span>
            <span className="stat-text">Projects delivered</span>
          </div>
          <div>
            <span className="stat-number">24/7</span>
            <span className="stat-text">Service support</span>
          </div>
          <div>
            <span className="stat-number">08+</span>
            <span className="stat-text">Technology domains</span>
          </div>
          <div>
            <span className="stat-number">360°</span>
            <span className="stat-text">Growth coverage</span>
          </div>
        </div>
      </section>

      <section className="section insights">
        <div className="section-heading">
          <div className="section-kicker">Insights</div>
          <h2>
            Fresh thinking for <em>digital growth.</em>
          </h2>
        </div>
        <div className="blog-grid">
          {[
            [
              "Strategy",
              "From vendor complexity to a stronger operating model",
              "How technology ecosystems become a business advantage.",
            ],
            [
              "Cloud",
              "A practical path to cloud-ready operations",
              "The systems, signals, and decisions that make transformation real.",
            ],
            [
              "Security",
              "Resilience planning in a changing technology era",
              "Security strategy is a growth strategy when it is connected to delivery.",
            ],
          ].map(([tag, title, text]) => (
            <article className="blog-card" key={title}>
              <div className="blog-art">
                <span>V</span>
              </div>
              <small>{tag}</small>
              <h3>{title}</h3>
              <p>{text}</p>
              <a href="#insights">Read story ↗</a>
            </article>
          ))}
        </div>
      </section>

      <section className="faq section">
        <div className="section-heading">
          <div className="section-kicker">FAQ</div>
          <h2>
            Good questions,
            <br />
            <em>better answers.</em>
          </h2>
        </div>
        <div className="faq-list">
          {faqs.length > 0 ? (
            faqs.map(([question, answer], index) => (
              <div
                className={`faq-item ${openFaq === index ? "is-open" : ""}`}
                key={`${question}-${index}`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span>0{index + 1}</span>
                  <strong>{question}</strong>
                  <b>{openFaq === index ? "−" : "+"}</b>
                </button>
                {openFaq === index && <p>{answer}</p>}
              </div>
            ))
          ) : (
            <p className="faq-empty">No FAQs available right now.</p>
          )}
        </div>
      </section>

      {demoOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10, 13, 83, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
          onClick={() => setDemoOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 720,
              background: "#fff",
              borderRadius: 18,
              padding: 24,
              boxShadow: "0 24px 60px rgba(10,13,83,0.2)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: 12, letterSpacing: 2, opacity: 0.7 }}>
                  BOOK A DEMO
                </div>
                <h3 style={{ margin: "8px 0 0", fontSize: 28 }}>
                  Request a Demo
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close demo form"
                onClick={() => setDemoOpen(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: 28,
                  cursor: "pointer",
                  color: "#0a0d53",
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={submitDemo} style={{ display: "grid", gap: 14 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Full Name
                  <input
                    name="full_name"
                    required
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                    }}
                  />
                </label>
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Phone Number
                  <input
                    name="phone_number"
                    required
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                    }}
                  />
                </label>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Email Address
                  <input
                    name="email_addrees"
                    type="email"
                    required
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                    }}
                  />
                </label>
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Country
                  <select
                    name="country"
                    defaultValue=""
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    <option value="">Select country</option>
                    {demoOptions.countries.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Company Name
                  <input
                    name="company_name"
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                    }}
                  />
                </label>
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Interested In Products
                  <select
                    name="interstedin"
                    multiple
                    size={5}
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    {demoOptions.products.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Interested in Technology
                  <select
                    name="interested_in_technology"
                    multiple
                    size={5}
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    {demoOptions.technologies.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    color: "#0a0d53",
                    fontWeight: 600,
                  }}
                >
                  Interested in Services
                  <select
                    name="interested_in_services"
                    multiple
                    size={5}
                    style={{
                      padding: "12px 14px",
                      border: "1px solid #dfe3f0",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    {demoOptions.services.length > 0 ? (
                      demoOptions.services.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No services available
                      </option>
                    )}
                  </select>
                </label>
              </div>

              <label
                style={{
                  display: "grid",
                  gap: 6,
                  color: "#0a0d53",
                  fontWeight: 600,
                }}
              >
                Message
                <textarea
                  name="message"
                  rows={4}
                  style={{
                    padding: "12px 14px",
                    border: "1px solid #dfe3f0",
                    borderRadius: 10,
                    resize: "vertical",
                  }}
                />
              </label>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 8,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  style={{
                    padding: "12px 18px",
                    borderRadius: 10,
                    border: "1px solid #dfe3f0",
                    background: "#fff",
                    color: "#0a0d53",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "12px 18px",
                    borderRadius: 10,
                    border: "none",
                    background: "#0a0d53",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  Send Request
                </button>
              </div>

              {demoStatus && (
                <p
                  style={{
                    margin: 0,
                    color: demoStatus.includes("success")
                      ? "#1e7a4a"
                      : "#b42318",
                  }}
                >
                  {demoStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      <section className="newsletter" id="contact">
        <div className="newsletter-intro">
          <div className="section-kicker light">
            Let&apos;s plan your next move
          </div>
          <h2>
            Innovate with
            <br />
            <em>Veipex.</em>
          </h2>
        </div>
        <div className="contact-panel">
          <div className="contact-panel-title">Contact Us</div>
          <div className="contact-panel-row">
            <span className="contact-panel-label">Email</span>
            <a href="mailto:hello@veipex.com">hello@veipex.com</a>
          </div>
          <div className="contact-panel-row">
            <span className="contact-panel-label">Website</span>
            <a href="https://veipex.com">www.veipex.com</a>
          </div>
          <div className="contact-panel-row">
            <span className="contact-panel-label">Address</span>
            <span>Veipex Technology Office · Dubai, United Arab Emirates</span>
          </div>
          <div className="contact-panel-row">
            <span className="contact-panel-label">Phone</span>
            <a href="tel:+97140000000">+971 4 000 0000</a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <Link href="/">
          <BrandLogo compact />
        </Link>
        <div className="footer-links">
          <div>
            <small>Explore</small>
            <a href="#about">About us</a>
            <a href="#services">Services</a>
            <a href="#partners">Partners</a>
          </div>
          <div>
            <small>Connect</small>
            <a href="mailto:hello@veipex.com">hello@veipex.com</a>
            <a href="tel:+10000000000">+1 000 000 0000</a>
            <a href="/careers">Careers</a>
          </div>
        </div>
        <p>© 2026 Veipex Technology</p>
      </footer>
    </main>
  );
}
