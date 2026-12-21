export interface CompanyInformation {
  title: string;
  content: string;
}

export const VEIPEX_COMPANY: CompanyInformation[] = [
  {
    title: "About Veipex",
    content: `
Veipex is a technology solutions company focused on delivering
integrated enterprise technology solutions that help businesses
improve communication, strengthen security, automate operations,
and support business growth.

Veipex provides solutions across business applications,
enterprise software, unified communications, networking,
cybersecurity, digital trust, artificial intelligence,
and automation.

Veipex aims to help organizations modernize their technology
infrastructure and achieve their business goals through
reliable and integrated technology solutions.
`,
  },
  {
    title: "Veipex Business Areas",
    content: `
Veipex operates across several technology areas:

1. Business Applications and Enterprise Software:
Cloud ERP, CRM, POS, and workforce productivity applications.

2. Cybersecurity and Digital Trust:
Next-generation firewalls, secure SD-WAN, PKI,
digital signatures, identity and access management,
and data loss prevention.

3. Unified Communication and Networking:
IP-PBX, VoIP, carrier-grade Softswitch,
networking infrastructure, and omnichannel contact centers.

4. Artificial Intelligence and Automation:
AI voice agents, conversational AI, chatbots,
and WhatsApp automation.
`,
  },
  {
    title: "What Veipex Does",
    content: `
Veipex helps businesses improve operational visibility,
communication, security, productivity, and automation.

The company provides integrated technology solutions
designed around business requirements.
`,
  },
  {
    title: "Veipex Customer Support",
    content: `
Visitors interested in Veipex products, services,
technology solutions, partnerships, or business inquiries
can contact the Veipex team through the official website's
Reach Us page.

For specific product availability, technical specifications,
pricing, and quotations, visitors should contact the sales team.
`,
  },
];

export function getCompanyKnowledge() {
  return VEIPEX_COMPANY.map((item) => ({
    doctype: "Company Information",
    name: item.title,
    title: item.title,
    content: item.content.trim(),
  }));
}
