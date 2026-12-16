"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ProductImage } from "./product-image";
import { cn } from "@/lib/cn";

export type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  generated: boolean;
};

export type GalleryLabels = {
  label: string;
  previous: string;
  next: string;
  viewImage: string;
  position: string;
  illustration: string;
};

/** Native touch scrolling, no autoplay, and immediate keyboard navigation. */
export function ProductGallery({
  images,
  name,
  locale,
  labels,
  pendingLabel,
}: {
  images: GalleryImage[];
  name: string;
  locale: "ar" | "en";
  labels: GalleryLabels;
  pendingLabel: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const id = useId();
  const rtl = locale === "ar";
  const Previous = rtl ? ArrowRight : ArrowLeft;
  const Next = rtl ? ArrowLeft : ArrowRight;
  const current = images[active] ?? images[0];
  const position = (index: number) => labels.position
    .replace("{current}", String(index + 1))
    .replace("{total}", String(images.length));

  function goTo(index: number, animate = false) {
    const node = viewport.current;
    if (!node) return;
    const next = Math.max(0, Math.min(index, images.length - 1));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({
      left: (rtl ? -1 : 1) * next * node.clientWidth,
      behavior: animate && !reduced ? "smooth" : "instant",
    });
  }

  if (!current) {
    return <ProductImage src={null} alt="" label={name} pendingLabel={pendingLabel}
      sizes="(min-width: 1024px) 52vw, 100vw"
      className="aspect-[4/3] w-full rounded-[var(--radius-plate)] border border-hairline" />;
  }

  return (
    <section className="min-w-0 self-start" aria-label={`${name} — ${labels.label}`}
      aria-roledescription={locale === "ar" ? "عارض صور" : "carousel"}>
      <div
        id={id}
        ref={viewport}
        dir={rtl ? "rtl" : "ltr"}
        tabIndex={0}
        aria-label={labels.label}
        className="gallery-viewport flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[var(--radius-plate)] border border-hairline bg-inset focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-patina"
        onScroll={(event) => {
          const node = event.currentTarget;
          if (node.clientWidth) setActive(Math.min(images.length - 1,
            Math.round(Math.abs(node.scrollLeft) / node.clientWidth)));
        }}
        onKeyDown={(event) => {
          let next: number;
          if (event.key === "ArrowRight") next = active + (rtl ? -1 : 1);
          else if (event.key === "ArrowLeft") next = active + (rtl ? 1 : -1);
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = images.length - 1;
          else return;
          event.preventDefault();
          goTo(next);
        }}
      >
        {images.map((image, index) => (
          <div key={image.src} className="relative h-full w-full shrink-0 snap-start snap-always"
            role="group" aria-roledescription={locale === "ar" ? "شريحة" : "slide"}
            aria-label={position(index)} aria-hidden={index !== active}>
            <Image src={image.src} alt={image.alt} fill
              sizes="(min-width: 1400px) 700px, (min-width: 1024px) 52vw, 100vw"
              priority={index === 0} className="select-none object-contain" draggable={false} />
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <p className="text-sm text-ink-2">{current.caption}</p>
          <p className="num mt-1 text-xs text-ink-3">{position(active)}</p>
        </div>
        {images.length > 1 && <div className="flex shrink-0 gap-2">
          <button type="button" aria-label={labels.previous} aria-controls={id}
            disabled={active === 0} onClick={(event) => goTo(active - 1, event.detail > 0)}
            className="gallery-control"><Previous size={18} aria-hidden="true" /></button>
          <button type="button" aria-label={labels.next} aria-controls={id}
            disabled={active === images.length - 1} onClick={(event) => goTo(active + 1, event.detail > 0)}
            className="gallery-control"><Next size={18} aria-hidden="true" /></button>
        </div>}
      </div>

      {images.length > 1 && <div className="mt-5 flex gap-3 overflow-x-auto pb-1" role="group" aria-label={labels.viewImage}>
        {images.map((image, index) => (
          <button key={image.src} type="button" aria-label={`${labels.viewImage}: ${image.caption}, ${position(index)}`}
            aria-current={index === active ? "true" : undefined} aria-controls={id}
            onClick={(event) => goTo(index, event.detail > 0)}
            className={cn("relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-[var(--radius-tile)] border bg-inset sm:w-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-patina",
              index === active ? "border-patina ring-1 ring-patina" : "border-hairline")}>
            <Image src={image.src} alt="" fill sizes="96px" className="object-contain" />
          </button>
        ))}
      </div>}
      {current.generated && <p className="mt-4 text-xs leading-relaxed text-ink-3">{labels.illustration}</p>}
    </section>
  );
}
