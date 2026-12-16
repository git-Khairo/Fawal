import type { ProductGalleryImage } from "./schema";

type Text = { ar: string; en: string };
const text = (en: string, ar: string): Text => ({ en, ar });

const OVERVIEW = text("Product overview", "نظرة عامة");
const DETAIL = text("Material and construction", "الخامة والتكوين");
const ANOTHER = text("Another view", "منظور آخر");

/** The first slide. Original catalogue photographs are not marked as generated. */
function cover(asset: string, alt: Text, generated = false): ProductGalleryImage {
  return { asset, alt, caption: OVERVIEW, generated };
}

/** Any further slide. Every one of these so far is an AI illustration. */
function slide(asset: string, caption: Text, alt: Text): ProductGalleryImage {
  return { asset, alt, caption, generated: true };
}

const detail = (slug: string, alt: Text) => slide(`${slug}-detail`, DETAIL, alt);
const alternate = (slug: string, alt: Text) => slide(`${slug}-alternate`, ANOTHER, alt);

/**
 * Ordered image sets, keyed by product slug. The first slide is also the cover
 * in the product grid and the inquiry list.
 *
 * A slide may name a file that does not exist yet: it is skipped on the page
 * until the file is dropped into public/products. `npm run manifest` lists which
 * ones are still missing.
 */
export const productGalleries: Record<string, ProductGalleryImage[]> = {
  "tying-wire": [
    cover("tying-wire", text("Coils of tying wire", "لفائف سلك التربيط")),
    detail("tying-wire", text("Close view of dark annealed tying wire", "تفاصيل سلك التربيط الأسود الملدن")),
    alternate("tying-wire", text("Tying wire securing intersecting reinforcing bars", "سلك تربيط يثبت تقاطع قضبان التسليح")),
  ],
  "coated-wire": [
    cover("coated-wire", text("Spool of coated wire", "بكرة سلك مغلف")),
    slide("coated-wire-overview", text("On the spool", "على البكرة"),
      text("Spool of polymer-coated wire", "بكرة سلك بطبقة تغليف بوليمرية")),
    detail("coated-wire", text("Cut end showing the steel core and protective polymer coat", "طرف مقطوع يظهر القلب الفولاذي وطبقة التغليف")),
    alternate("coated-wire", text("Coated wire formed into loose loops", "سلك مغلف مشكل في حلقات حرة")),
  ],
  "barbed-wire": [
    cover("barbed-wire", text("Coil of twisted barbed wire", "لفة سلك شائك مجدول")),
    detail("barbed-wire", text("Twisted strands and regularly spaced wire barbs", "جدائل السلك والأشواك المتباعدة بانتظام")),
    alternate("barbed-wire", text("Barbed wire coil viewed from above", "لفة سلك شائك من الأعلى")),
  ],
  "spiral-wire": [
    cover("spiral-wire", text("Continuous spiral binding wire", "سلك تجليد حلزوني متصل")),
    detail("spiral-wire", text("Detail of a continuous single-wire binding spiral", "تفاصيل حلزون تجليد متصل من سلك واحد")),
    alternate("spiral-wire", text("Spiral wire binding a plain notebook", "سلك حلزوني يجمع صفحات دفتر بسيط")),
  ],
  "loop-wire": [
    cover("loop-wire", text("Single loop binding wire", "سلك تجليد بحلقات مفردة")),
    detail("loop-wire", text("Close view of single wire loops for notebook binding", "تفاصيل حلقات سلك مفردة لتجليد الدفاتر")),
    alternate("loop-wire", text("Notebook with single-wire loop binding", "دفتر بتجليد من حلقات سلك مفردة")),
  ],
  "double-loop-wire": [
    // The original photograph showed baling ties rather than twin-loop binding,
    // so the generated illustration is the cover here.
    cover("double-loop-wire-overview", text("Twin-loop notebook binding elements", "عناصر تجليد دفاتر بحلقات مزدوجة"), true),
    detail("double-loop-wire", text("Paired wire loops along a notebook spine", "حلقات سلك مزدوجة على كعب دفتر")),
    alternate("double-loop-wire", text("Twin-loop bound notebook opened flat", "دفتر بتجليد مزدوج الحلقة مفتوح بشكل مستوٍ")),
  ],
  "garden-mesh": [
    cover("garden-mesh", text("Roll of chain-link fencing mesh", "لفة شبك تسييج مجدول")),
    slide("garden-mesh-overview", text("Roll and unrolled length", "لفة وجزء مفرود"),
      text("Roll of diamond-weave chain-link fencing", "لفة شبك تسييج مجدول بفتحات معينية")),
    detail("garden-mesh", text("Interwoven zigzag wires forming chain-link diamonds", "أسلاك متعرجة متشابكة تشكل فتحات معينية")),
    alternate("garden-mesh", text("Chain-link fencing panel on a simple frame", "لوح شبك تسييج مجدول على إطار بسيط")),
  ],
  "square-mesh": [
    cover("square-mesh", text("Square aperture protective mesh", "شبك حماية بفتحات مربعة")),
    detail("square-mesh", text("Square welded mesh intersections", "تقاطعات شبك مربع ملحوم")),
    alternate("square-mesh", text("Square protective mesh sheets stacked on a work surface", "ألواح شبك حماية مربع على سطح عمل")),
  ],
  "metal-bar": [
    cover("metal-bar", text("Bundle of solid round metal bars", "حزمة قضبان معدنية دائرية مصمتة")),
    detail("metal-bar", text("Solid round steel bar ends and surface detail", "نهايات قضبان دائرية مصمتة وتفاصيل سطحها")),
    alternate("metal-bar", text("Solid square and round steel bars", "قضبان فولاذية مربعة ودائرية مصمتة")),
  ],
  "metal-pipe": [
    cover("metal-pipe", text("Bundle of hollow round metal pipes", "حزمة أنابيب معدنية دائرية مجوفة")),
    detail("metal-pipe", text("Hollow pipe ends showing wall thickness", "نهايات أنابيب مجوفة تظهر سماكة الجدار")),
    alternate("metal-pipe", text("Round, square and rectangular hollow metal sections", "مقاطع معدنية مجوفة دائرية ومربعة ومستطيلة")),
  ],
  "expanded-metal": [
    cover("expanded-metal", text("Expanded metal with diamond apertures", "شبك معدني ممدد بفتحات معينية")),
    detail("expanded-metal", text("Integral bonds and strands in slit-and-stretched metal sheet", "عقد وأضلاع متصلة في صفيحة معدنية مشقوقة وممددة")),
    alternate("expanded-metal", text("Raised and flattened expanded-metal sheets", "ألواح شبك ممدد عادي ومسطح")),
  ],
};
