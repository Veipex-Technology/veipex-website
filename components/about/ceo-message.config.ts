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
    heading:
      "Innovation begins with vision. Success is achieved through partnership. The future is built through technology.",
    paragraphs: [
      "Technology is the foundation of innovation, growth, and competitive advantage. At Veipex Technology, our mission is to help organizations leverage AI, Cloud, Cybersecurity, Automation, and Digital Transformation solutions to achieve their business goals with confidence.",
      "We do more than deliver technology. We build trusted partnerships, create lasting value, and provide solutions that drive measurable results and sustainable growth.",
      "Together, we are shaping a smarter, more connected, and more innovative future.",
    ],
    name: "Mona Abdelfatah",
    title: "Chairman & Chief Executive Officer, Veipex Technology LLC",
  },
  ar: {
    eyebrow: "كلمة الرئيس التنفيذي",
    heading:
      "الابتكار يبدأ برؤية، والنجاح يتحقق بالشراكة، والمستقبل يُبنى بالتكنولوجيا.",
    paragraphs: [
      "التكنولوجيا هي أساس الابتكار والنمو والميزة التنافسية. في فايبيكس تكنولوجي، تتمثل مهمتنا في مساعدة المؤسسات على الاستفادة من حلول الذكاء الاصطناعي والحوسبة السحابية والأمن السيبراني والأتمتة والتحول الرقمي لتحقيق أهدافها بثقة.",
      "نحن لا نقدّم التكنولوجيا فحسب، بل نبني شراكات موثوقة، ونصنع قيمة دائمة، ونقدّم حلولاً تحقق نتائج ملموسة ونمواً مستداماً.",
      "معاً، نصنع مستقبلاً أكثر ذكاءً وترابطاً وابتكاراً.",
    ],
    name: "منى عبد الفتاح",
    title: "رئيس مجلس الإدارة والرئيس التنفيذي، فايبيكس تكنولوجي ذ.م.م",
  },
} satisfies CEOMessageConfig;
