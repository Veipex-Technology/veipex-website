"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  fetchCatalog,
  slugify,
  type ItemRecord,
  type ProductRecord,
  type SubItemListRecord,
} from "../../catalog";

export default function ItemDetailPage() {
  const params = useParams<{ product?: string; item?: string }>();
  const productSlug = params?.product ?? "";
  const itemSlug = params?.item ?? "";

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [items, setItems] = useState<ItemRecord[]>([]);
  const [subItemLists, setSubItemLists] = useState<SubItemListRecord[]>([]);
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

        setProducts(result.products);
        setItems(result.items);
        setSubItemLists(result.subItemLists);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Item data could not be loaded.",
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

  const selectedProduct = useMemo(() => {
    return products.find(
      (product) =>
        slugify(product.name || product.product_category || "Product") ===
        productSlug,
    );
  }, [productSlug, products]);

  const selectedItem = useMemo(() => {
    return items.find(
      (item) => slugify(item.name || item.item_category || "Item") === itemSlug,
    );
  }, [itemSlug, items]);

  const relatedSubItemLists = useMemo(() => {
    if (!selectedItem) {
      return [] as SubItemListRecord[];
    }

    const itemName = selectedItem.name || selectedItem.item_category || "Item";

    return subItemLists.filter(
      (list) =>
        list.assigned_to_item === itemName ||
        list.assigned_to_item === selectedItem.item_category ||
        list.assigned_to_item === selectedItem.name,
    );
  }, [selectedItem, subItemLists]);

  const selectedItemName =
    selectedItem?.name || selectedItem?.item_category || "Item";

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
        <Link className="back-link" href={`/products/${productSlug}`}>
          ← Back to product
        </Link>
        <div className="section-kicker">Item</div>
        {loading ? (
          <p className="catalog-status">Loading item details...</p>
        ) : error ? (
          <p className="catalog-status error">{error}</p>
        ) : selectedItem ? (
          <>
            <h1>{selectedItemName}</h1>
            <p>
              {selectedItem.description || "No item description available."}
            </p>
          </>
        ) : (
          <h1>Item not found</h1>
        )}
      </section>

      <section className="catalog-page-section">
        {selectedItem && relatedSubItemLists.length > 0 ? (
          <div className="catalog-grid">
            {relatedSubItemLists.map((subList, index) => {
              const subListName =
                subList.name || subList.sub_item_category || "Sub item list";
              const subListSlug = slugify(subListName);

              return (
                <article
                  className="catalog-card"
                  key={`${productSlug}-${itemSlug}-${subListSlug}-${index}`}
                >
                  <div className="catalog-card-header">
                    <span className="catalog-index">0{index + 1}</span>
                    <h3>{subListName}</h3>
                  </div>
                  <p className="catalog-card-copy">
                    {subList.page_description ||
                      subList.description ||
                      "No sub-item list description available."}
                  </p>
                  <Link
                    className="catalog-link"
                    href={`/products/${productSlug}/${itemSlug}/${subListSlug}`}
                  >
                    Explore sub item list →
                  </Link>
                </article>
              );
            })}
          </div>
        ) : selectedItem ? (
          <p className="catalog-status">
            No sub item lists found for this item.
          </p>
        ) : null}
      </section>
    </main>
  );
}
