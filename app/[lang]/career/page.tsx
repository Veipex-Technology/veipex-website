import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CareerPageClient,
  type CareerCopy,
} from "@/components/career/CareerPageClient";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";

type CareerPageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: CareerPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.careerPage.title,
    description: dict.careerPage.description,
  };
}

export default async function CareerPage({ params }: CareerPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <CareerPageClient locale={lang} copy={dict.careerPage as CareerCopy} />
  );
}
