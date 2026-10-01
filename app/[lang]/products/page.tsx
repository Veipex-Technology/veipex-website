import { redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";

type ProductsPageProps = {
  params: Promise<{ lang: string }>;
};

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { lang } = await params;
  redirect(isLocale(lang) ? `/${lang}/about-us` : "/about-us");
}
