// Registers Starlight's docs collection. Pages live in src/content/docs: the user docs are committed here; guides and
// template pages are generated there by scripts/pull-agents.mjs before every build.
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = { docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }) };
