/**
 * Runs before every page and prepares Starlight's page data (astro.config.mjs, `routeMiddleware`). It works out which section a page
 * belongs to (a product, the Standard or the Notes) and then:
 *  - shows only that section in the menu. All six products in one menu made a list of more than a hundred links, and a reader is only
 *    ever inside one of them. The product switcher above the menu leads to the others (src/components/Sidebar.astro);
 *  - shows a group with a single page as that page, and a section with a single group as that group's pages, so the menu never says the
 *    same words twice;
 *  - keeps "previous" and "next" inside the section;
 *  - gives the page its lead, the sentence under the title that says what the page is for. It is the page's `description`, or, for
 *    pages generated from another repository, the line for it in src/data/pages.json;
 *  - leaves `route.geo` for the components: the section, the group, and how far down its group the page is (`place`, 0 to 1), which is
 *    where the point stands on the leaning line beside the title.
 */
import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { sections, sectionOf } from "./products.mjs";
import pages from "./data/pages.json";

type Entry = StarlightRouteData["sidebar"][number];
type Link = Extract<Entry, { type: "link" }>;

export interface Geo {
  section?: { id: string; name: string; short: string; path: string; start: string; accent: string };
  /** The label of the menu group the page is in. */
  group?: string;
  /** 0 for the first page of the group, 1 for the last. */
  place: number;
  lead?: string;
}

const flat = (entries: Entry[]): Link[] => entries.flatMap((e) => (e.type === "link" ? [e] : flat(e.entries)));
const LANGUAGE = /^(hi|ml|kn)(\/|$)/;

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const path = route.id.replace(LANGUAGE, "");
  const section = sectionOf(path) as Geo["section"];
  const written = (pages as Record<string, { lead?: string }>)[path]?.lead;
  const description = route.entry.data.description;
  // A description that only repeats the title says nothing under it.
  const lead = written ?? (description && !description.startsWith(route.entry.data.title) ? description : undefined);
  const geo: Geo = { section, place: 0.5, lead };
  route.geo = geo;

  // The same sentence describes the page to search engines and in link previews.
  if (written && !description) {
    for (const tag of route.head) {
      if (tag.attrs?.name === "description" || tag.attrs?.property === "og:description") tag.attrs.content = written;
    }
  }
  if (!section) return;

  const top = route.sidebar[sections.findIndex((s) => s.id === section.id)];
  if (top?.type !== "group") return;
  const only = top.entries.length === 1 && top.entries[0].type === "group" ? top.entries[0] : undefined;
  route.sidebar = only ? only.entries : top.entries.map((e) => (e.type === "group" && e.entries.length === 1 && e.entries[0].type === "link" ? e.entries[0] : e));

  const group = top.entries.find((e) => e.type === "group" && flat(e.entries).some((l) => l.isCurrent));
  if (group?.type === "group") {
    const links = flat(group.entries);
    if (links.length > 1) {
      if (!only) geo.group = group.label;
      geo.place = links.findIndex((l) => l.isCurrent) / (links.length - 1);
    }
  }

  const own = new Set(flat(top.entries).map((l) => l.href));
  const { prev, next } = route.pagination;
  route.pagination = { prev: prev && own.has(prev.href) ? prev : undefined, next: next && own.has(next.href) ? next : undefined };
});
