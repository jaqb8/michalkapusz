import type { APIRoute } from "astro";
import { getPosts } from "../lib/posts";

/*
 * Tylko strony, dla których akademia jest oryginałem. Wpisy bloga mają canonical na kapusz-tennis.pl,
 * więc są w tamtejszej mapie, a nie w tej.
 */
export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const pages = [
    { path: "/" },
    { path: "/cennik/" },
    { path: "/blog/", lastmod: posts[0]?.data.date.toISOString().slice(0, 10) },
    { path: "/polityka-prywatnosci/" },
  ];
  const urls = pages
    .map(({ path, lastmod }) => {
      const date = lastmod ? `<lastmod>${lastmod}</lastmod>` : "";
      return `  <url><loc>${new URL(path, site).href}</loc>${date}</url>`;
    })
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
