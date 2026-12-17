import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DIR = "public/images/Vendor Logos";

for (const file of await fs.readdir(DIR)) {
  const ext = path.extname(file).toLowerCase();
  if (![".png", ".webp", ".jpg", ".jpeg"].includes(ext)) continue;

  const input = path.join(DIR, file);
  const buffer = await fs.readFile(input);

  try {
    const trimmed = await sharp(buffer).trim({ threshold: 10 }).toBuffer();
    await fs.writeFile(input, trimmed);
    console.log("trimmed", file);
  } catch (err) {
    console.log("skipped", file, err.message);
  }
}
