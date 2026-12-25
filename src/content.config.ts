// Registers Starlight's docs collection. Pages live in src/content/docs: the user docs are committed here; guides and
// template pages are generated there by scripts/pull-agents.mjs before every build.
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { z } from "astro/zod";

// A date in front matter ("published: 2026-10-30") reaches here as a Date; the pages want the day as written.
const day = z.union([z.date().transform((d) => d.toISOString().slice(0, 10)), z.string()]).optional();

export const collections = { docs: defineCollection({ loader: docsLoader(), schema: docsSchema({
    extend: z.object({
      // A section's first page: list all its pages under the text (src/components/SectionPages.astro).
      pages: z.boolean().optional(),
      // The rest is used by Notes only (src/content/docs/notes/*.md); the user docs and guides do not set these.
      label: z.enum(["idea", "practical-guide", "experiment", "field-report", "research", "opinion"]).optional(),
      topic: z.enum(["commerce", "community", "public-services", "media", "work"]).optional(),
      author: z.string().optional(),
      published: day,
      updated: day,
      image: z.object({ src: z.string(), alt: z.string(), credit: z.string(), creditUrl: z.string().optional() }).optional(),
      related: z.array(z.string()).optional(),
      sources: z.array(z.object({ title: z.string(), url: z.string() })).optional(),
      corrections: z.array(z.string()).optional(),
      relatedAssessmentIds: z.array(z.string()).optional(),
      ending: z.object({ kind: z.enum(["next", "reproduce", "template", "discovery"]), title: z.string(), text: z.string(), code: z.string().optional(), href: z.string(), linkText: z.string() }).optional(),
      formerPath: z.string().optional(),
    }),
  }) }) };
