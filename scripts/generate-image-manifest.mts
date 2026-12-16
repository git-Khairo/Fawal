/**
 * Regenerates public/products/README.md from the catalogue, so the shot list
 * can never drift from the products that actually exist.
 *   npm run manifest
 */
import { existsSync, writeFileSync } from "node:fs";
import { families, products } from "../content/catalog";

const rows = [
  { file: "factory", where: "Home, the plant section", ratio: "16:9 landscape, at least 2000px wide", note: "Wide shot of the Douma plant floor. Type is laid over the top, so keep the upper third uncluttered." },
  ...families.map((f) => ({ file: f.image, where: `Home, ${f.name.en} tile`, ratio: "16:9 landscape", note: `Something that reads as ${f.name.en.toLowerCase()} at a glance.` })),
  ...products.flatMap((p) =>
    p.gallery.map((slide, i) => ({
      file: slide.asset,
      where: i === 0
        ? `Product page and grid, ${p.name.en} (cover)`
        : `Product page gallery, ${p.name.en}, slide ${i + 1}`,
      ratio: "4:3 landscape",
      note: slide.alt.en + (slide.generated ? " (AI illustration)" : ""),
    })),
  ),
];

const EXTENSIONS = ["webp", "avif", "jpg", "jpeg", "png"];
const supplied = (file: string) =>
  EXTENSIONS.some((ext) => existsSync(new URL(`../public/products/${file}.${ext}`, import.meta.url)));
const missing = rows.filter((r) => !supplied(r.file));

const body = `# Product photography

Drop files in this folder and they replace the placeholder plates automatically.
No code change and no rebuild of any component is needed.

**Naming**: use exactly the file name in the first column plus an extension.
\`webp\` is preferred, then \`avif\`, \`jpg\`, \`jpeg\`, \`png\`. For example
\`${products[0].image}.webp\`.

**Shooting notes**: the site is a dark theme. Photographs sit best on it when the
background is dark and the light comes from one side, the same way every surface
on the site is lit. Avoid white studio backdrops; they punch a bright hole in the
page. Shoot at least 1600px on the long edge.

Anything not supplied keeps showing a brushed metal plate, which is a deliberate
blank rather than a broken image, so the site can ship before the photography is
finished. A missing gallery slide (anything after a product's cover) is simply
left out of that product's gallery until its file arrives.

Files ending in \`-cutout\` are generated from the photograph of the same name
by \`npm run cutouts\` (background removed, for the home page product lines).
Do not edit them; replace the original photograph and re-run that command.

Gallery slides are listed in \`content/product-gallery.ts\`. Slides marked as AI
illustrations show a note on the product page asking the buyer to confirm the
finish and specifications; replace them with real photographs when possible and
set \`generated\` to \`false\`.

| File name | Supplied | Where it appears | Aspect ratio | Notes |
| --- | --- | --- | --- | --- |
${rows.map((r) => `| \`${r.file}\` | ${supplied(r.file) ? "yes" : "**no**"} | ${r.where} | ${r.ratio} | ${r.note} |`).join("\n")}

Total: ${rows.length} images, ${missing.length} still missing.
`;

writeFileSync(new URL("../public/products/README.md", import.meta.url), body);
console.log(`Wrote manifest with ${rows.length} entries, ${missing.length} missing.`);
for (const r of missing) console.log(`  missing: ${r.file}`);
