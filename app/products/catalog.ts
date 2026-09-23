export type ProductRecord = {
  name?: string;
  product_category?: string;
  description?: string;
};

export type ItemRecord = {
  name?: string;
  item_category?: string;
  assigned_to_product?: string;
  description?: string;
};

export type SubItemListRecord = {
  name?: string;
  sub_item_category?: string;
  assigned_to_item?: string;
  description?: string;
  page_header?: string;
  page_subtitle?: string;
  cover_image?: string;
  page_description?: string;
};

export type SubItemRecord = {
  name?: string;
  sub_item_name?: string;
  assigned_to_sub_item_list?: string;
  description?: string;
  summarize_features?: string;
  key_feature?: string;
  sub_item_image?: string;
  sheet_url?: string;
  paner_of_page?: string;
};

export function slugify(value?: string) {
  return (value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/--+/g, "-");
}

export async function fetchCatalog() {
  const response = await fetch("/api/Products", { cache: "no-store" });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error || "Product catalogue could not be loaded.");
  }

  return {
    products: Array.isArray(result?.products)
      ? (result.products as ProductRecord[])
      : [],
    items: Array.isArray(result?.items) ? (result.items as ItemRecord[]) : [],
    subItemLists: Array.isArray(result?.subItemLists)
      ? (result.subItemLists as SubItemListRecord[])
      : [],
    subItems: Array.isArray(result?.subItems)
      ? (result.subItems as SubItemRecord[])
      : [],
  };
}
