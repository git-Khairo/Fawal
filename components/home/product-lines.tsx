"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ProductImage } from "@/components/catalog/product-image";
import { ProductSelector } from "./product-selector";
import { cn } from "@/lib/cn";

export type ProductLine = {
  /** Catalogue category slug; the CTA lands on the products list filtered to it. */
  slug: string;
  name: string;
  blurb: string;
  /** A real photograph from the line, or null while none has been supplied. */
  image: string | null;
  /** True when `image` has its background removed and should float, unframed. */
  cutout: boolean;
};

/**
 * The product lines, each shown by a real photograph of what it makes, with
 * its background removed so the product stands on the page itself.
 *
 * This used to be a drawn wire that morphed from one form into the next. The
 * drawings never looked like the actual products, so the stage now shows the
 * products themselves. All photographs are stacked and cross-dissolve with a
 * slight settle in scale, which keeps the sense of one thing becoming another
 * without pretending to be a 3D model.
 */
export function ProductLines({
  lines,
  locale,
  title,
  body,
  ctaLabel,
  selectorLabel,
  pendingLabel,
}: {
  lines: ProductLine[];
  locale: string;
  title: string;
  body: string;
  ctaLabel: string;
  selectorLabel: string;
  pendingLabel: string;
}) {
  const [activeSlug, setActiveSlug] = useState(lines[0]?.slug ?? "");
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const activeIndex = Math.max(0, lines.findIndex((l) => l.slug === activeSlug));
  const active = lines[activeIndex];
  if (!active) return null;

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="relative border-b border-hairline"
    >
      <div className="mx-auto max-w-[1400px] px-5 py-20 lg:px-8 lg:py-28">
        <h2
          id="products-heading"
          className="max-w-[20ch] font-display text-3xl font-semibold tracking-tight text-ink lg:text-5xl"
        >
          {title}
        </h2>
        <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-ink-2">{body}</p>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
          <div>
            <ProductSelector
              items={lines.map(({ slug, name }) => ({ slug, name }))}
              activeSlug={active.slug}
              onSelect={setActiveSlug}
              label={selectorLabel}
            />

            {/* Reserved height so switching lines never reflows the column. */}
            <div className="mt-8 min-h-[7.5rem]">
              <p className="max-w-[46ch] text-sm leading-relaxed text-ink-2">{active.blurb}</p>
              <Link
                href={`/${locale}/products?category=${active.slug}`}
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-patina transition-colors duration-200 hover:text-ink"
              >
                {ctaLabel}
                <Arrow size={14} weight="bold" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* No frame: the cutouts float on the section itself. */}
          <div className="relative order-first aspect-[4/3] w-full lg:order-none">
            {lines.map((line, i) => {
              const shown = i === activeIndex;
              return (
                // Each photograph gets its own positioned layer. Passing
                // `absolute` to ProductImage directly does not work: it sets
                // `relative` itself, and cn() does not resolve the conflict.
                // Hidden layers stay mounted so the next photograph is already
                // decoded when it is picked, and the dissolve never waits.
                <div
                  key={line.slug}
                  aria-hidden={shown ? undefined : true}
                  className={cn(
                    "absolute inset-0 transition-[opacity,transform] duration-700 ease-metal",
                    shown ? "scale-100 opacity-100" : "pointer-events-none scale-[1.04] opacity-0",
                  )}
                >
                  {line.image && line.cutout ? (
                    <Image
                      src={line.image}
                      alt={line.name}
                      fill
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      // Contain, never crop: the whole object is the picture.
                      className="select-none object-contain"
                      draggable={false}
                    />
                  ) : (
                    <ProductImage
                      src={line.image}
                      alt={line.name}
                      label={line.name}
                      pendingLabel={pendingLabel}
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      className="h-full w-full rounded-[--radius-plate] border border-hairline"
                    />
                  )}
                </div>
              );
            })}

            <p
              aria-hidden="true"
              className="num absolute bottom-0 start-0 text-[11px] tabular-nums text-ink-2"
            >
              {String(activeIndex + 1).padStart(2, "0")}
              <span className="text-ink-3"> / {String(lines.length).padStart(2, "0")}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
