import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Blog akademii to te same wpisy co na kapusz-tennis.pl: jedno źródło w apps/kapusz-tenis/src/content/blog.
 * Zdjęcia z wpisów dostarcza integracja integrations/blog-assets.mjs. Schemat musi być zgodny ze stroną trenera.
 */
const imageRef = z.object({ src: z.string(), alt: z.string() });

const blog = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "../kapusz-tenis/src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default("Michał Kapusz"),
    image: z.string().optional(),
    featuredImage: z.string().optional(),
    imagePosition: z.string().optional(),
    gallery: z.array(imageRef).optional(),
    sponsors: z.array(imageRef).optional(),
  }),
});

export const collections = { blog };
