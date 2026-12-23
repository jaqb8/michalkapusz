import { getImage } from "astro:assets";

/*
 * Wpisy wskazują zdjęcia ścieżką z public/ strony trenera (np. "/kapusz-cup/kapusz-cup-01.jpeg"). Tu powstają
 * z nich mniejsze warianty WebP przy buildzie. Oryginały pod starymi adresami kopiuje dalej integrations/blog-assets.mjs
 * (udostępnianie, dane strukturalne).
 */
const PUBLIC = "../../../kapusz-tenis/public";
const files = import.meta.glob<ImageMetadata>("../../../kapusz-tenis/public/**/*.{jpg,jpeg,png,webp}", {
  import: "default",
});

export interface BlogImage {
  src: string;
  srcset?: string;
  width?: number;
  height?: number;
}

export async function blogImage(path: string, widths: number[]): Promise<BlogImage> {
  const load = files[`${PUBLIC}${path}`];
  if (!load) return { src: path };
  const source = await load();
  // Bez powiększania ponad oryginał.
  const usable = [...new Set(widths.map((width) => Math.min(width, source.width)))];
  const image = await getImage({ src: source, width: Math.max(...usable), widths: usable, format: "webp" });
  return { src: image.src, srcset: image.srcSet.attribute, width: source.width, height: source.height };
}
