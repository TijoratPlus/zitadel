import { Inter } from "next/font/google";

// Same family as tajerp_ui, split in two so a page preloads only what nearly every page needs:
// - core (latin + cyrillic): preloaded, covers en, ru and uz (Latin with ‘), digits and punctuation;
// - extended (latin-ext + cyrillic-ext): not preloaded. cyrillic-ext carries the Tajik letters
//   (ҳ, ҷ, қ, ғ, ӯ, ӣ), so the browser fetches it only on a page that shows them.
// Before the split every page preloaded all four subsets, about 110 KB more on a slow connection.
const interCore = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--tj-font-core",
  // no fallback face here: a letter outside core must fall through to the extended Inter, not Arial
  adjustFontFallback: false,
});

const interExtended = Inter({
  subsets: ["latin-ext", "cyrillic-ext"],
  display: "swap",
  variable: "--tj-font-extended",
  preload: false,
});

/** On <html>: defines both families; tijorat.scss sets font-family from them (.tj-font). */
export const INTER_CLASS = `${interCore.variable} ${interExtended.variable} tj-font`;
