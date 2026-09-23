"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  fetchCatalog,
  slugify,
  type SubItemListRecord,
  type SubItemRecord,
} from "../../../catalog";

export default function SubItemListDetailPage() {
  const params = useParams<{
    product?: string;
    item?: string;
    subItemList?: string;
  }>();
  const productSlug = params?.product ?? "";
  const itemSlug = params?.item ?? "";
  const subItemListSlug = params?.subItemList ?? "";

  const [subItemLists, setSubItemLists] = useState<SubItemListRecord[]>([]);
  const [subItems, setSubItems] = useState<SubItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const result = await fetchCatalog();

        if (!isMounted) {
          return;
        }

        setSubItemLists(result.subItemLists);
        setSubItems(result.subItems);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Sub-item data could not be loaded.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedSubItemList = useMemo(() => {
    return subItemLists.find(
      (subItemList) =>
        slugify(
          subItemList.name || subItemList.sub_item_category || "Sub item list",
        ) === subItemListSlug,
    );
  }, [subItemListSlug, subItemLists]);

  const relatedSubItems = useMemo(() => {
    if (!selectedSubItemList) {
      return [] as SubItemRecord[];
    }

    const listName =
      selectedSubItemList.name ||
      selectedSubItemList.sub_item_category ||
      "Sub item list";

    return subItems.filter(
      (subItem) =>
        subItem.assigned_to_sub_item_list === listName ||
        subItem.assigned_to_sub_item_list === selectedSubItemList.name ||
        subItem.assigned_to_sub_item_list ===
          selectedSubItemList.sub_item_category,
    );
  }, [selectedSubItemList, subItems]);

  const selectedSubItemListName =
    selectedSubItemList?.name ||
    selectedSubItemList?.sub_item_category ||
    "Sub item list";

  return (
    <main className="product-page-shell">
      <header className="site-header">
        <Link href="/" aria-label="Home">
          <div className="brand-logo compact">
            <img
              className="brand-logo-image"
              src="/veipex-logo.png"
              alt="Veipex logo"
            />
          </div>
        </Link>
        <nav className="desktop-nav" aria-label="Product navigation">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/technology">Technology</Link>
        </nav>
        <Link className="header-cta" href="#contact">
          Reach Us <span>↗</span>
        </Link>
      </header>

      <section className="product-hero">
        <Link
          className="back-link"
          href={`/products/${productSlug}/${itemSlug}`}
        >
          ← Back to item
        </Link>
        <div className="section-kicker">Sub item list</div>
        {loading ? (
          <p className="catalog-status">Loading sub-item data...</p>
        ) : error ? (
          <p className="catalog-status error">{error}</p>
        ) : selectedSubItemList ? (
          <>
            <h1>{selectedSubItemListName}</h1>
            <p>
              {selectedSubItemList.page_description ||
                selectedSubItemList.description ||
                "No sub-item list description available."}
            </p>
          </>
        ) : (
          <h1>Sub-item list not found</h1>
        )}
      </section>

      <section className="catalog-page-section">
        {selectedSubItemList && relatedSubItems.length > 0 ? (
          <div className="catalog-grid">
            {relatedSubItems.map((subItem, index) => {
              const subItemName =
                subItem.name || subItem.sub_item_name || "Sub item";
              const subItemSlug = slugify(subItemName);

              return (
                <article
                  className="catalog-card"
                  key={`${subItemListSlug}-${subItemSlug}-${index}`}
                >
                  <div className="catalog-card-header">
                    <span className="catalog-index">0{index + 1}</span>
                    <h3>{subItemName}</h3>
                  </div>
                  <p className="catalog-card-copy">
                    {subItem.description ||
                      "No sub-item description available."}
                  </p>
                  <div className="catalog-key-feature">
                    {subItem.key_feature || "No key features listed."}
                  </div>
                  <a
                    className="catalog-link"
                    href={subItem.sheet_url || "#"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open sheet →
                  </a>
                </article>
              );
            })}
          </div>
        ) : selectedSubItemList ? (
          <p className="catalog-status">No sub items found for this list.</p>
        ) : null}
      </section>
    </main>
  );
}
