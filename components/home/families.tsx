import Link from "next/link";
import { ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { families, productsInFamily } from "@/content/catalog";
import { ProductImage } from "@/components/catalog/product-image";
import { resolveProductImage } from "@/lib/product-images";
import { Reveal } from "@/components/material/reveal";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/cn";

const order = ["fencing", "construction", "stationery"] as const;

export function Families({ locale, t }: { locale: Locale; t: Dictionary }) {
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const ordered = order.map((id) => families.find((f) => f.id === id)!);

  return (
    <section className="border-b border-hairline">
      <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-8 lg:py-20">
        <Reveal>
          <h2 className="max-w-[20ch] font-display text-3xl font-semibold tracking-tight text-ink lg:text-4xl">
            {t.home.familiesTitle}
          </h2>
        </Reveal>

        {/* One row, unequal widths. The fencing line is the largest part of the
            business, so it takes the widest column; a two-row layout made the
            section taller than the screen. */}
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          {ordered.map((family, i) => {
            const items = productsInFamily(family.id);
            const isLead = i === 0;

            return (
              <Reveal
                key={family.id}
                step={i as 0 | 1 | 2}
                className={cn("min-h-0", isLead && "md:col-span-2 lg:col-span-1")}
              >
                <Link
                  href={`/${locale}/products?field=${family.id}`}
                  className="specular group flex h-full flex-col overflow-hidden rounded-[--radius-plate] border border-hairline transition-colors duration-300 hover:border-edge"
                >
                  <ProductImage
                    src={resolveProductImage(family.image)}
                    alt=""
                    label={family.name[locale]}
                    pendingLabel={t.common.imagePending}
                    sizes={isLead ? "(min-width: 1024px) 41vw, 100vw" : "(min-width: 1024px) 29vw, (min-width: 768px) 50vw, 100vw"}
                    // One fixed height across the row, so the three cards line up.
                    className="h-36 w-full shrink-0 sm:h-48 lg:h-56"
                  />

                  <div className="flex flex-1 flex-col bg-deck p-5 lg:p-6">
                    <h3
                      className={cn(
                        "font-display font-semibold text-ink",
                        isLead ? "text-xl lg:text-2xl" : "text-lg",
                      )}
                    >
                      {family.name[locale]}
                    </h3>
                    <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-ink-3">
                      {family.blurb[locale]}
                    </p>

                    <p className="num mt-4 text-[11px] leading-relaxed text-ink-3">
                      {items.map((p) => p.name[locale]).join("  ·  ")}
                    </p>

                    <span className="mt-auto flex items-center gap-2 pt-5 text-xs font-medium text-patina">
                      {t.common.viewLine}
                      <Arrow
                        size={13}
                        weight="bold"
                        aria-hidden="true"
                        className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
