"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type TechnologyItem = {
  name?: string;
  technology_item_name?: string;
  technology_category?: string;
  assigned_to_technology_category?: string;
  description?: string;
};

function getRichTextHtml(value?: string) {
  if (!value) {
    return "";
  }

  const decoded = value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

  if (typeof window === "undefined") {
    return decoded;
  }

  const doc = new DOMParser().parseFromString(decoded, "text/html");
  const editorContent = doc.querySelector(".ql-editor")?.innerHTML;

  return editorContent || doc.body.innerHTML || decoded;
}

export default function TechnologyPage() {
  const [technologyItems, setTechnologyItems] = useState<TechnologyItem[]>([]);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const groupedTechnologyItems = useMemo(() => {
    const grouped = new Map<string, TechnologyItem[]>();

    for (const item of technologyItems) {
      const categoryName =
        item.assigned_to_technology_category ||
        item.technology_category ||
        "Unassigned category";
      const key = categoryName.trim();

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }

      grouped.get(key)?.push(item);
    }

    return grouped;
  }, [technologyItems]);

  useEffect(() => {
    async function loadTechnology() {
      try {
        const response = await fetch("/api/technology");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Technology catalogue could not be loaded.",
          );
        }

        setTechnologies(
          Array.isArray(result.technologies) ? result.technologies : [],
        );
        setTechnologyItems(
          Array.isArray(result.technologyItems) ? result.technologyItems : [],
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Technology catalogue could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadTechnology();
  }, []);

  return (
    <main className="technology-page">
      <header className="site-header">
        <Link href="/" aria-label="Veipex Technology home">
          <div className="brand-logo compact">
            <img
              className="brand-logo-image"
              src="/veipex-logo.png"
              alt="Veipex logo"
            />
          </div>
        </Link>
        <nav className="desktop-nav" aria-label="Technology navigation">
          <Link href="/">Home</Link>
          <Link href="/technology">Technology</Link>
          <a href="#technology-items">Items</a>
          <a href="#contact">Contact</a>
        </nav>
        <Link className="header-cta" href="#contact">
          Reach Us <span>↗</span>
        </Link>
      </header>

      <section className="technology-hero">
        <div className="section-kicker">Technology</div>
        <h1>Build with smarter digital capability.</h1>
        <p>
          Explore the ERP-backed technology catalog, including technology
          categories and the technology items mapped to each one.
        </p>
      </section>

      <section className="technology-section" id="technology-items">
        <div className="technology-header-row">
          <div>
            <div className="section-kicker">Technology categories</div>
            <h2>Solutions we support</h2>
          </div>
        </div>

        {loading ? (
          <p className="technology-status">Loading technology catalogue...</p>
        ) : error ? (
          <p className="technology-status error">{error}</p>
        ) : (
          <div className="technology-grid">
            {technologies.length > 0 ? (
              technologies.map((item, index) => {
                const categoryName =
                  item.technology_category || item.name || "Technology";
                const isExpanded = expandedCategory === categoryName;
                const itemsForCategory =
                  groupedTechnologyItems.get(categoryName) ?? [];

                return (
                  <article
                    className="tech-card"
                    key={categoryName || `tech-${index}`}
                  >
                    <button
                      type="button"
                      className="tech-category-toggle"
                      onClick={() =>
                        setExpandedCategory(isExpanded ? null : categoryName)
                      }
                    >
                      <div className="tech-header">
                        <span className="tech-index">0{index + 1}</span>
                        <h3>{categoryName}</h3>
                      </div>
                      <span className="tech-expand">
                        {isExpanded ? "−" : "+"}
                      </span>
                    </button>

                    <div
                      className="tech-description"
                      dangerouslySetInnerHTML={{
                        __html:
                          getRichTextHtml(item.description) ||
                          "No description available.",
                      }}
                    />

                    {isExpanded && (
                      <div className="tech-subitems">
                        {itemsForCategory.length > 0 ? (
                          itemsForCategory.map((subItem, subIndex) => (
                            <div
                              className="tech-subcard"
                              key={
                                subItem.name ??
                                `${categoryName}-item-${subIndex}`
                              }
                            >
                              <h4>
                                {subItem.technology_item_name ||
                                  subItem.name ||
                                  "Technology item"}
                              </h4>
                              <p className="tech-meta">
                                {subItem.assigned_to_technology_category ||
                                  categoryName}
                              </p>
                              <div
                                className="tech-description"
                                dangerouslySetInnerHTML={{
                                  __html:
                                    getRichTextHtml(subItem.description) ||
                                    "No description available.",
                                }}
                              />
                            </div>
                          ))
                        ) : (
                          <p className="technology-status">
                            No technology items assigned to this category.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            ) : (
              <p className="technology-status">
                No technology categories found.
              </p>
            )}
          </div>
        )}
      </section>

      <section className="technology-section alt">
        <div className="technology-header-row">
          <div>
            <div className="section-kicker">Technology items</div>
            <h2>Mapped product capabilities</h2>
          </div>
        </div>

        <div className="technology-grid">
          {technologyItems.length > 0 ? (
            technologyItems.map((item, index) => (
              <article className="tech-card" key={item.name ?? `item-${index}`}>
                <span className="tech-index">0{index + 1}</span>
                <h3>
                  {item.technology_item_name || item.name || "Technology item"}
                </h3>
                <p className="tech-meta">
                  {item.assigned_to_technology_category ||
                    "Unassigned category"}
                </p>
                <div
                  className="tech-description"
                  dangerouslySetInnerHTML={{
                    __html:
                      getRichTextHtml(item.description) ||
                      "No description available.",
                  }}
                />
              </article>
            ))
          ) : (
            <p className="technology-status">No technology items found.</p>
          )}
        </div>
      </section>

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
    </main>
  );
}
