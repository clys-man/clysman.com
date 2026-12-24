import { rename, rmdir } from "node:fs/promises";
import type { AstroIntegration } from "astro";
import { defineConfig, envField, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { SITE } from "./src/config";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

/**
 * Astro only emits the root 404 as `404.html`. Hosts look for the nearest
 * `404.html`, so `/en/404/index.html` has to become `/en/404.html`.
 */
const localizedNotFound: AstroIntegration = {
  name: "localized-not-found",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      await rename(
        new URL("en/404/index.html", dir),
        new URL("en/404.html", dir)
      );
      await rmdir(new URL("en/404/", dir));
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  // Keep whitespace between inline elements (the Astro 7 default strips it)
  compressHTML: true,
  integrations: [
    localizedNotFound,
    sitemap({
      filter: page =>
        !page.endsWith("/404/") &&
        (SITE.showArchives || !page.endsWith("/archives")),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkToc,
        [remarkCollapse, { test: "Table of contents" }],
      ],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "catppuccin-latte", dark: "catppuccin-mocha" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  // Downloaded at build time and served from this site
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "IBM Plex Mono",
      cssVariable: "--font-ibm-plex-mono",
      weights: [400, 500, 600, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
});
