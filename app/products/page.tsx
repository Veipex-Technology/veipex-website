"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  fetchCatalog,
  slugify,
  type ItemRecord,
  type ProductRecord,
} from "./catalog";

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [items, setItems] = useState<ItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const result = await fetchCatalog();

        if (!isMounted) {
          return;
        }

        setProducts(result.products);
        setItems(result.items);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Product catalogue could not be loaded.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const itemsByProduct = useMemo(() => {
    const grouped = new Map<string, ItemRecord[]>();

    products.forEach((product) => {
      const productKey = product.name || product.product_category || "Product";
      grouped.set(productKey, []);
    });

    items.forEach((item) => {
      const owner = item.assigned_to_product || "Unassigned product";
      const collection =
        grouped.get(owner) ?? grouped.get("Unassigned product");

      if (collection) {
        collection.push(item);
      }
    });

    return grouped;
  }, [items, products]);

  return (
    <main className="product-page-shell">
      <header className="site-header">
        <Link href="/" aria-label="Veipex home">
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
        <div className="section-kicker">Products</div>
        <h1>Explore the product catalogue.</h1>
        <p>
          Browse product categories, item groups, and ERP-backed sub-item
          details for each solution area.
        </p>
      </section>

      <section className="catalog-page-section">
        {loading ? (
          <p className="catalog-status">Loading products...</p>
        ) : error ? (
          <p className="catalog-status error">{error}</p>
        ) : products.length === 0 ? (
          <p className="catalog-status">No products were found.</p>
        ) : (
          <div className="catalog-grid">
            {products.map((product, index) => {
              const productName =
                product.name || product.product_category || "Product";
              const productSlug = slugify(productName);
              const productItems = itemsByProduct.get(productName) ?? [];

              return (
                <article
                  className="catalog-card"
                  key={productSlug || `product-${index}`}
                >
                  <div className="catalog-card-header">
                    <span className="catalog-index">0{index + 1}</span>
                    <h3>{productName}</h3>
                  </div>
                  <p className="catalog-card-copy">
                    {product.description || "No product description available."}
                  </p>
                  <div className="catalog-item-list">
                    {productItems.length > 0 ? (
                      productItems.map((item) => {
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
                    Open product →
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
