/**
 * Makes background-free versions of the photographs used on the home page's
 * product lines section: one per category, the cover of its first product.
 *   npm run cutouts
 *
 * Writes public/products/<image>-cutout.webp next to each original. The
 * originals are untouched and still used everywhere else.
 *
 * How: every catalogue photograph is a lit metal object on a dark, plain
 * ground, and the site itself is dark. So the background is removed by
 * brightness rather than by an AI segmentation model: pixels near the
 * background's own level become transparent, bright metal stays opaque, and
 * the outer edge is feathered so no rectangle survives. Dark shadows inside a
 * coil turn partly transparent too, which on this site's dark ground looks the
 * same as the shadow did. On a light page it would not, so do not reuse these
 * cutouts on one.
 *
 * Re-run after replacing any of those photographs.
 */
import sharp from "sharp";
import { existsSync } from "node:fs";
import { categories, productsInCategory } from "../content/catalog";

/** Some photographs carry a thin light frame line; cropping removes it. */
const CROP = 8;
/** Width of the ring of edge pixels the background level is read from. */
const RING = 24;
/** Brightness above the background level at which metal becomes fully opaque. */
const RAMP = 48;
/** Share of each side, as a fraction, over which the edge fades out. */
const FEATHER = 0.14;

const dir = new URL("../public/products/", import.meta.url);

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

const smoothstep = (x: number) => {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};

async function cutout(name: string) {
  const source = new URL(`${name}.webp`, dir);
  if (!existsSync(source)) {
    console.log(`  skipped ${name}: no ${name}.webp`);
    return;
  }

  const meta = await sharp(source.pathname).metadata();
  const width = (meta.width ?? 0) - CROP * 2;
  const height = (meta.height ?? 0) - CROP * 2;

  const { data } = await sharp(source.pathname)
    .extract({ left: CROP, top: CROP, width, height })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const luma = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    luma[i] = 0.2126 * data[i * 3] + 0.7152 * data[i * 3 + 1] + 0.0722 * data[i * 3 + 2];
  }

  // The background level, read from a ring around the edge. A little headroom
  // above it so the gradient most studio grounds have also goes.
  const ring: number[] = [];
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      if (x < RING || y < RING || x >= width - RING || y >= height - RING) {
        ring.push(luma[y * width + x]);
      }
    }
  }
  const floor = median(ring) + 8;

  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    // Distance from the nearest edge as a fraction of the feather band, so the
    // frame dissolves rather than ending on a hard line.
    const fy = smoothstep(Math.min(y, height - 1 - y) / (height * FEATHER));
    for (let x = 0; x < width; x++) {
      const fx = smoothstep(Math.min(x, width - 1 - x) / (width * FEATHER));
      const i = y * width + x;
      const key = smoothstep((luma[i] - floor) / RAMP);
      out[i * 4] = data[i * 3];
      out[i * 4 + 1] = data[i * 3 + 1];
      out[i * 4 + 2] = data[i * 3 + 2];
      out[i * 4 + 3] = Math.round(255 * key * fx * fy);
    }
  }

  const target = new URL(`${name}-cutout.webp`, dir);
  // 1280px is wider than the stage ever draws it, and keeps the files small.
  await sharp(out, { raw: { width, height, channels: 4 } })
    .resize({ width: Math.min(width, 1280) })
    .webp({ quality: 82, alphaQuality: 85 })
    .toFile(target.pathname);
  console.log(`  ${name}-cutout.webp  (background level ${Math.round(floor - 8)})`);
}

const names = categories
  .map((c) => productsInCategory(c.slug)[0]?.image)
  .filter((n): n is string => Boolean(n));

console.log(`Making ${names.length} cutouts:`);
for (const name of names) await cutout(name);
