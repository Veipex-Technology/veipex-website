import { notFound } from "next/navigation";

// Catches unknown paths under /[lang] so they render the localized not-found page
export default function CatchAll() {
  notFound();
}
