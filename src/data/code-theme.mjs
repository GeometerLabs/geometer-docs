// The colours inside a code block (astro.config.mjs, expressiveCode). A code block stands on the section's deep field in both themes, as
// on the product sites, so there is one theme: white words, and three pale tones for names, text values and notes. The background here
// is only what the contrast check compares with; the real one is the section's --after (src/styles/geometer.css).
import { ExpressiveCodeTheme } from "@astrojs/starlight/expressive-code";

export default new ExpressiveCodeTheme({
  name: "geometer",
  type: "dark",
  colors: { "editor.background": "#5a3a00", "editor.foreground": "#ffffff" },
  settings: [
    { settings: { foreground: "#ffffff" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#d3d6e6" } },
    { scope: ["string", "punctuation.definition.string", "constant.other.symbol"], settings: { foreground: "#ffe6a6" } },
    { scope: ["constant.numeric", "constant.language", "support.constant"], settings: { foreground: "#ffd9c7" } },
    {
      scope: ["entity.name.tag", "support.type.property-name", "meta.object-literal.key", "keyword", "storage", "entity.name.function", "support.function"],
      settings: { foreground: "#cfe3ff" },
    },
  ],
});
