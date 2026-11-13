// Registers Starlight's docs collection. Pages live in src/content/docs: the user docs are committed here; guides and
// template pages are generated there by scripts/pull-agents.mjs before every build.
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { z } from "astro/zod";

export const collections = { docs: defineCollection({ loader: docsLoader(), schema: docsSchema({
    // Extra front matter used by Notes (src/content/docs/notes/*.md); the user docs and guides do not set these.
    extend: z.object({
      label: z.enum(["idea", "practical-guide", "experiment", "field-report", "research", "opinion"]).optional(),
      topic: z.enum(["commerce", "community", "public-services", "media", "work"]).optional(),
      author: z.string().optional(),
      published: z.coerce.string().optional(),
      updated: z.coerce.string().optional(),
      image: z.object({ src: z.string(), alt: z.string(), credit: z.string(), creditUrl: z.string().optional() }).optional(),
      related: z.array(z.string()).optional(),
      sources: z.array(z.object({ title: z.string(), url: z.string() })).optional(),
      corrections: z.array(z.string()).optional(),
      relatedAssessmentIds: z.array(z.string()).optional(),
      ending: z.object({ kind: z.enum(["next", "reproduce", "template", "discovery"]), title: z.string(), text: z.string(), code: z.string().optional(), href: z.string(), linkText: z.string() }).optional(),
      formerPath: z.string().optional(),
    }),
  }) }) };
