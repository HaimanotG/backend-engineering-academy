import path from "node:path";
import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";

const prettyCodeOptions = {
  theme: { light: "min-light", dark: "vesper" },
  keepBackground: false,
  bypassInlineCode: true,
  defaultLang: "text",
  onVisitLine(node: { children: unknown[] }) {
    if (node.children.length === 0) {
      node.children.push({ type: "text", value: " " });
    }
  },
  onVisitHighlightedLine(node: { properties: { className?: string[] } }) {
    node.properties.className = [...(node.properties.className ?? []), "highlighted"];
  },
  onVisitHighlightedWord(node: { properties: { className?: string[] } }) {
    node.properties.className = [...(node.properties.className ?? []), "highlighted-word"];
  },
};

const base = process.env.VITE_BASE ?? "/";

/**
 * GitHub Pages serves `404.html` for unknown paths. This page records the
 * requested route and bounces back to the app root, where index.html restores
 * the URL before React mounts. That keeps deep links working on a static host.
 */
function spaFallback404(): Plugin {
  return {
    name: "spa-fallback-404",
    apply: "build",
    generateBundle() {
      const basePath = base.endsWith("/") ? base : `${base}/`;
      const baseDir = basePath.replace(/\/$/, "");
      this.emitFile({
        type: "asset",
        fileName: "404.html",
        source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Backend Engineering Academy</title>
    <script>
      (function () {
        var base = ${JSON.stringify(basePath)};
        var baseDir = ${JSON.stringify(baseDir)};
        var path = window.location.pathname;
        var route = path.indexOf(baseDir) === 0 ? path.slice(baseDir.length) || "/" : path;
        try {
          sessionStorage.setItem(
            "bea:redirect",
            route + window.location.search + window.location.hash,
          );
        } catch (error) {}
        window.location.replace(base + window.location.search + window.location.hash);
      })();
    </script>
  </head>
  <body></body>
</html>
`,
      });
    },
  };
}

export default defineConfig({
  base,
  plugins: [
    mdx({
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: "wrap",
            properties: { className: ["heading-anchor"] },
          },
        ],
        [rehypePrettyCode, prettyCodeOptions],
      ],
    }),
    react(),
    tailwindcss(),
    spaFallback404(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    restoreMocks: true,
  },
});
