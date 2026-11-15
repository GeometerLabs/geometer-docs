// Astro + Starlight config for docs.geometer.dev. Static output (GitHub Pages), served at the domain root (public/CNAME).
// Pages: the user docs (committed, src/content/docs/<slug>.md), plus guides and template pages generated from the agents repository
// by scripts/pull-agents.mjs. Guides exist in en (root), hi, ml and kn: Starlight's language switch moves between them.
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { readFileSync } from "node:fs";
import { fillPrices, headingIds } from "./src/plugins/geometer-markdown.mjs";

// The user docs' sidebar groups, in reading order (written by scripts/migrate-user-docs.mjs).
const groups = JSON.parse(readFileSync(new URL("./src/sidebar.json", import.meta.url), "utf8"));
const group = (g) => ({ label: g.title, items: g.items.map((slug) => ({ slug })) });
const [partners, ...restGroups] = groups;

export default defineConfig({
  site: "https://docs.geometer.dev",
  trailingSlash: "always",
  markdown: { remarkPlugins: [headingIds, fillPrices] },
  integrations: [
    starlight({
      title: "Geometer docs",
      description: "How to set up, run and check agents with Geometer, and the selling guides for local Operators.",
      logo: { src: "./src/assets/logo.svg", alt: "Geometer" },
      favicon: "/favicon.svg",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        hi: { label: "हिन्दी", lang: "hi" },
        ml: { label: "മലയാളം", lang: "ml" },
        kn: { label: "ಕನ್ನಡ", lang: "kn" },
      },
      customCss: ["./src/styles/geometer.css"],
      components: { SocialIcons: "./src/components/HeaderLinks.astro", PageTitle: "./src/components/PageTitle.astro", MarkdownContent: "./src/components/MarkdownContent.astro" },
      // Light is the default (geometer.dev is light); the header picker still offers dark. Runs before Starlight's own theme script.
      head: [{ tag: "script", content: "try{if(!localStorage.getItem('starlight-theme')){localStorage.setItem('starlight-theme','light');document.documentElement.dataset.theme='light';}}catch(e){}" }],
      sidebar: [
        group(partners),
        { label: "Deploy", items: [{ slug: "deploy/digitalocean" }, { slug: "deploy/aws-lightsail" }, { slug: "deploy/google-cloud" }, { slug: "deploy/hetzner" }, { slug: "deploy/ubuntu-server" }] },
        { label: "Selling guides", translations: { hi: "बेचने की गाइड", ml: "വിൽപ്പന ഗൈഡുകൾ", kn: "ಮಾರಾಟ ಮಾರ್ಗದರ್ಶಿಗಳು" }, items: [{ autogenerate: { directory: "guides" } }] },
        { label: "Agent templates", translations: { hi: "एजेंट टेम्पलेट", ml: "ഏജന്റ് ടെംപ്ലേറ്റുകൾ", kn: "ಏಜೆಂಟ್ ಟೆಂಪ್ಲೇಟ್‌ಗಳು" }, items: [{ autogenerate: { directory: "templates" } }] },
        { label: "Notes", translations: { hi: "नोट्स", ml: "കുറിപ്പുകൾ", kn: "ಟಿಪ್ಪಣಿಗಳು" }, items: [{ autogenerate: { directory: "notes" } }] },
        ...restGroups.map(group),
      ],
    }),
  ],
});
