// The sections of docs.geometer.dev: the six products, read from src/products.json, then the two parts that belong to all of them (the
// Standard and the Notes). One entry in the JSON file, plus a folder src/content/docs/<path>/, adds a product everywhere: the home
// page's tiles, the product switcher and the menu (astro.config.mjs) are all built from these lists.
// Used from the Astro config (Node) and from the pages, so it holds no Astro imports and no file reads.
import list from "./products.json" with { type: "json" }; // a JSON import, so it also bundles into the pages
import words from "./data/pages.json" with { type: "json" }; // the generated pages, in the order in which a reader wants them

export const products = list.products;

/** The parts that are not a product. They wear the main site's violet. */
export const shared = [
  {
    id: "standard",
    name: "Geometer Open Standard",
    short: "Standard",
    path: "standard",
    start: "/standard/",
    accent: "violet",
    tagline: "The open format for writing down what AI may do, and for checking what it did.",
    groups: [{ label: "Start here", items: ["standard", "standard/charter", "standard/charter-translation"] }],
  },
  {
    id: "notes",
    name: "Notes",
    short: "Notes",
    path: "notes",
    start: "/notes/",
    accent: "violet",
    tagline: "Short pieces on how to check what AI does.",
    translations: { hi: "नोट्स", ml: "കുറിപ്പുകൾ", kn: "ಟಿಪ್ಪಣಿಗಳು" },
    groups: [{ label: "Notes", autogenerate: "notes" }],
  },
];

/** Every section, in the order of the menu's top-level groups. src/route.ts finds a page's section by this order. */
export const sections = [...products, ...shared];

/** The pages of a folder that src/data/pages.json lists, the folder's own page first. Starlight would name the groups after the folders
 *  ("bill-vault", "ask-card") and sort them by those names. `exists` leaves out a page that the build did not write. */
const listed = (folder, exists) => Object.keys(words).filter((k) => (k === folder || k.startsWith(`${folder}/`)) && exists(k));
const toGroup = (exists) => (g) => {
  const slugs = g.autogenerate ? listed(g.autogenerate, exists) : g.items;
  return {
    label: g.label,
    ...(g.translations ? { translations: g.translations } : {}),
    collapsed: Boolean(g.collapsed),
    items: slugs.length ? slugs.map((slug) => ({ slug })) : [{ autogenerate: { directory: g.autogenerate } }],
  };
};

/** Starlight's sidebar: one top-level group for each section. A page shows only its own section's group (src/route.ts). */
export const sidebar = (exists = () => true) =>
  sections.map((s) => ({ label: s.short, ...(s.translations ? { translations: s.translations } : {}), items: s.groups.map(toGroup(exists)) }));

/** The section a page belongs to, from its path without the language ("agents/guides/fees" is Agents); undefined on the home page. */
export const sectionOf = (path) => sections.find((s) => path === s.path || path.startsWith(`${s.path}/`));
