// Builds the standalone Atlas (one IIFE + CSS) from the house's own components.
//   npx vite build --config standalone/vite.config.mjs
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export default defineConfig({
  root: resolve(root, "standalone"),
  configFile: false,
  resolve: { alias: { "@": resolve(root, "src") } },
  oxc: { jsx: { runtime: "automatic" } },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: resolve(root, "standalone/dist"),
    emptyOutDir: true,
    minify: true,
    lib: {
      entry: resolve(root, "standalone/entry.tsx"),
      formats: ["iife"],
      name: "LunarAtlas",
      fileName: () => "atlas.js",
      cssFileName: "atlas",
    },
  },
});
