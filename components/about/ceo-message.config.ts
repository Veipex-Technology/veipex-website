export type CEOMessageLocale = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  name: string;
  title: string;
};

export type CEOMessageConfig = {
  image: string;
  en: CEOMessageLocale;
  ar: CEOMessageLocale;
};

export const CEO_MESSAGE = {
  image: "",
  en: {
    eyebrow: "A Word From Our CEO",
    heading: "TODO",
    paragraphs: ["TODO"],
    name: "TODO",
    title: "TODO",
  },
  ar: {
    eyebrow: "كلمة الرئيس التنفيذي",
    heading: "TODO",
    paragraphs: ["TODO"],
    name: "TODO",
    title: "TODO",
  },
} satisfies CEOMessageConfig;
