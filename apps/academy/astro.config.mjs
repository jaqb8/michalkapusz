// @ts-check
import { defineConfig, envField } from "astro/config";
import netlify from "@astrojs/netlify";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import blogAssets from "./integrations/blog-assets.mjs";

export default defineConfig({
  // Domena akademii; na Netlify można ją nadpisać zmienną SITE_URL.
  site: process.env.SITE_URL ?? "https://akademia.kapusz-tennis.pl",
  trailingSlash: "ignore",
  // Strony są statyczne; tylko /api/booking działa na żądanie (funkcja Netlify).
  output: "static",
  // Obrazy optymalizowane przy buildzie (sharp), bez Netlify Image CDN: działa tak samo lokalnie i na produkcji.
  // Bez emulacji Edge Functions w dev: projekt ich nie ma, a emulator nie działa z aktualnym Deno (--allow-scripts).
  adapter: netlify({
    imageCDN: false,
    devFeatures: { environmentVariables: false, images: true, edgeFunctions: false },
  }),
  // Blog: wpisy MDX współdzielone ze stroną trenera (src/content.config.ts), zdjęcia z jej public/.
  integrations: [react(), mdx(), blogAssets()],
  // Skrypty komponentów zawsze jako osobne pliki, nigdy inline: CSP przepuszcza je przez 'self', więc działają także
  // wtedy, gdy Netlify poda nagłówek z hashami z innego buildu (tak przestało się otwierać okno trenera).
  vite: {
    build: { assetsInlineLimit: (file) => (/\.m?js$/.test(file) ? false : undefined) },
  },
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      BOOKING_FROM: envField.string({
        context: "server",
        access: "secret",
        default: "Kapusz Tennis Academy <zapisy@kapusz-tennis.pl>",
      }),
      BOOKING_TO: envField.string({ context: "server", access: "secret", default: "kapusztenis@gmail.com" }),
    },
  },
});
