export type TocItem = { id: string; text: string; level: 2 | 3 };

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  ndash: "–",
  mdash: "—",
};

function toPlainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] !== "#") return entities[code.toLowerCase()] ?? match;
      const point =
        code[1].toLowerCase() === "x"
          ? parseInt(code.slice(2), 16)
          : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

// Headings that introduce the written list of contents inside a post
const TOC_TITLES = [
  "table of contents",
  "جدول المحتويات",
  "المحتويات",
  "فهرس المحتويات",
];

// Ignores numbering, punctuation and letter case when comparing two titles
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/^\s*[\p{N}]+\s*[.)\-]\s*/u, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Keeps only the headings named in the post's own "Table of Contents". */
function pickListed(
  html: string,
  items: TocItem[],
): { html: string; items: TocItem[] } {
  const isTocTitle = (text: string) => TOC_TITLES.includes(normalize(text));
  const start = items.findIndex((item) => isTocTitle(item.text));
  if (start === -1) return { html, items };

  const after = items.slice(start + 1);
  const from = html.indexOf(`id="${items[start].id}"`);
  const to = after.length ? html.indexOf(`id="${after[0].id}"`) : html.length;
  const listed = new Set(
    html
      .slice(html.indexOf(">", from) + 1, to)
      .split(/<\/(?:li|p|div|h[1-6])>|<br\s*\/?>|\n/i)
      .map((line) => normalize(toPlainText(line)))
      .filter(Boolean),
  );
  const matched = after.filter((item) => listed.has(normalize(item.text)));
  // If the written list matches no heading, show the headings that follow it
  const picked = matched.length ? matched : after;
  return {
    html: removeWrittenList(html, items[start].id, picked),
    items: picked,
  };
}

/** Removes the written "Table of Contents" heading and its list from the post. */
function removeWrittenList(
  html: string,
  tocId: string,
  titles: TocItem[],
): string {
  const known = new Set(titles.map((item) => normalize(item.text)));
  const heading = [
    ...html.matchAll(/<h([23])(?:\s[^>]*)?>[\s\S]*?<\/h\1>/gi),
  ].find((match) =>
    match[0].slice(0, match[0].indexOf(">")).includes(`id="${tocId}"`),
  );
  if (!heading) return html;

  // A list, paragraph or line break that comes right after the previous removal
  const block = /\s*(?:<(ol|ul|p)(?:\s[^>]*)?>([\s\S]*?)<\/\1>|<br\s*\/?>)/iy;
  let end = heading.index + heading[0].length;
  block.lastIndex = end;

  for (let match = block.exec(html); match; match = block.exec(html)) {
    const lines = (match[2] ?? "")
      .split(/<\/li>|<br\s*\/?>/i)
      .map((line) => normalize(toPlainText(line)))
      .filter(Boolean);
    // Stop at the first block that holds anything other than listed titles
    if (!lines.every((line) => known.has(line))) break;
    end = block.lastIndex;
  }

  return html.slice(0, heading.index) + html.slice(end);
}

/** Reads the h2/h3 headings from the post HTML and gives each one an id. */
export function buildToc(html: string): { html: string; items: TocItem[] } {
  const items: TocItem[] = [];
  const used = new Set<string>();

  const output = html.replace(
    /<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi,
    (match, level: string, attrs: string = "", inner: string) => {
      const text = toPlainText(inner);
      if (!text) return match;

      const idPattern = /\sid\s*=\s*(["'])(.*?)\1/i;
      const existing = attrs.match(idPattern)?.[2];
      // Keeps Arabic letters as well as Latin ones
      const base =
        existing ||
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
          .replace(/^-+|-+$/g, "") ||
        "section";

      let id = base;
      for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
      used.add(id);

      items.push({ id, text, level: Number(level) as 2 | 3 });
      return `<h${level}${attrs.replace(idPattern, "")} id="${id}">${inner}</h${level}>`;
    },
  );

  return pickListed(output, items);
}
