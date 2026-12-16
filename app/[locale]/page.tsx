import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { categories, productsInCategory } from "@/content/catalog";
import { resolveProductImage } from "@/lib/product-images";
import { CinematicHero } from "@/components/wire/hero/CinematicHero";
import { Families } from "@/components/home/families";
import { ProductLines, type ProductLine } from "@/components/home/product-lines";
import { Factory } from "@/components/home/factory";
import { QuoteBand } from "@/components/home/quote-band";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);

  // One entry per catalogue category, in catalogue order, pictured by the
  // cover photograph of the first product in it, background removed
  // (`npm run cutouts`). Until a cutout exists the plain photograph is used.
  const productLines: ProductLine[] = categories.map((c) => {
    const lead = productsInCategory(c.slug)[0];
    const cutout = lead ? resolveProductImage(`${lead.image}-cutout`) : null;
    return {
      slug: c.slug,
      name: c.name[locale],
      blurb: c.blurb[locale],
      image: cutout ?? (lead ? resolveProductImage(lead.image) : null),
      cutout: Boolean(cutout),
    };
  });

  return (
    <>
      <CinematicHero
        copy={{
          wordmarkA: t.home.heroWordmarkA,
          wordmarkB: t.home.heroWordmarkB,
          years: t.home.heroYears,
          tagline: t.home.heroTagline,
          primary: t.common.requestQuote,
          secondary: t.common.browseProducts,
        }}
        primaryHref={`/${locale}/inquiry`}
        secondaryHref={`/${locale}/products`}
      />
      <Families locale={locale} t={t} />
      <ProductLines
        lines={productLines}
        locale={locale}
        title={t.home.productsTitle}
        body={t.home.productsBody}
        ctaLabel={t.common.viewProduct2}
        selectorLabel={t.products.filterLabel}
        pendingLabel={t.common.imagePending}
      />
      <Factory t={t} />
      <QuoteBand locale={locale} t={t} />
    </>
  );
}
