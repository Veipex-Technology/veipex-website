"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  fetchCatalog,
  slugify,
  type ItemRecord,
  type ProductRecord,
} from "../catalog";

export default function ProductDetailPage() {
  const params = useParams<{ product?: string }>();
  const productSlug = params?.product ?? "";

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [items, setItems] = useState<ItemRecord[]>([]);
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
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Product data could not be loaded.",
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

  const productItems = useMemo(() => {
    if (!selectedProduct) {
      return [] as ItemRecord[];
    }

    const productName =
      selectedProduct.name || selectedProduct.product_category || "Product";

    return items.filter(
      (item) =>
        item.assigned_to_product === productName ||
        item.assigned_to_product === selectedProduct.product_category ||
        item.assigned_to_product === selectedProduct.name,
    );
  }, [items, selectedProduct]);

  const selectedProductName =
    selectedProduct?.name || selectedProduct?.product_category || "Product";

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
        <Link className="back-link" href="/products">
          ← Back to products
        </Link>
        <div className="section-kicker">Product</div>
        {loading ? (
          <p className="catalog-status">Loading product details...</p>
        ) : error ? (
          <p className="catalog-status error">{error}</p>
        ) : selectedProduct ? (
          <>
            <h1>{selectedProductName}</h1>
            <p>
              {selectedProduct.description ||
                "No product description available."}
            </p>
          </>
        ) : (
          <h1>Product not found</h1>
        )}
      </section>

      <section className="catalog-page-section">
        {selectedProduct && productItems.length > 0 ? (
          <div className="catalog-grid">
            {productItems.map((item, index) => {
              const itemName = item.name || item.item_category || "Item";
              const itemSlug = slugify(itemName);

              return (
                <article
                  className="catalog-card"
                  key={`${productSlug}-${itemSlug}-${index}`}
                >
                  <div className="catalog-card-header">
                    <span className="catalog-index">0{index + 1}</span>
                    <h3>{itemName}</h3>
                  </div>
                  <p className="catalog-card-copy">
                    {item.description || "No item description available."}
                  </p>
                  <Link
                    className="catalog-link"
                    href={`/products/${productSlug}/${itemSlug}`}
                  >
                    View item details →
                  </Link>
                </article>
              );
            })}
          </div>
        ) : selectedProduct ? (
          <p className="catalog-status">No items found for this product.</p>
        ) : null}
      </section>
    </main>
  );
}
