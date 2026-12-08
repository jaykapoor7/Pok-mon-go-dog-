import { ART, artSet, artSrc, type ArtName } from "./art";

/* One painting. AVIF first (a quarter of the weight, because the paper's
   grain lives in the alpha plane), WebP behind it. The picture is of the
   illustrative ward, so by default it is decoration to a screen reader;
   pass `alt` where the picture is the content.

   `scale` marks it as something the margin's scale bar may measure. */
export function Painting({ name, sizes, alt = "", eager = false, scale = true, className, imgClassName, hero = false }: {
  name: ArtName; sizes: string; alt?: string; eager?: boolean; scale?: boolean; className?: string; imgClassName?: string; hero?: boolean;
}) {
  const a = ART[name];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={artSet(name, "avif")} sizes={sizes} />
      <img
        src={artSrc(name, a.widths[Math.min(1, a.widths.length - 1)], "webp")} srcSet={artSet(name, "webp")} sizes={sizes}
        width={a.w} height={a.h} alt={alt} className={imgClassName} draggable={false}
        loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} fetchPriority={eager ? "high" : undefined}
        data-sy-ppm={scale ? a.s : undefined} data-sy-nw={scale ? a.w : undefined} data-sy-hero={hero ? "" : undefined}
      />
    </picture>
  );
}
