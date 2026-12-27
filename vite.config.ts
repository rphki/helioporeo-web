import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

/** Folders of the npm packages that end up in the app, read by scripts/licenses.mjs. */
const bundled = new Set<string>();
const recordPackages = (): Plugin => ({
  name: "helioporeo-bundled-packages",
  generateBundle(_options, bundle) {
    if (this.environment.name === "ssr") return; // only used while building
    for (const chunk of Object.values(bundle)) {
      if (chunk.type !== "chunk") continue;
      for (const id of Object.keys(chunk.modules)) {
        const dir = /^\0?(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(id.replaceAll("\\", "/"))?.[1];
        // Helpers that the build tools add to the bundle have ids like "\0vite/preload-helper.js".
        const tool = /^\0(vite|rolldown)\//.exec(id)?.[1];
        if (dir) bundled.add(dir);
        else if (tool) bundled.add(`node_modules/${tool}`);
      }
    }
    mkdirSync(".svelte-kit", { recursive: true });
    writeFileSync(".svelte-kit/bundled-packages.json", JSON.stringify([...bundled].sort()));
  },
});

export default defineConfig({
  // Shown in the About dialog.
  define: { __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync("package.json", "utf8")).version) },
  plugins: [
    recordPackages(),
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({ fallback: "index.html" }),
      // GitHub Pages serves the app below the name of the repository. A custom domain needs BASE_PATH="".
      paths: { base: (process.env.BASE_PATH ?? "/helioporeo-web") as "" | `/${string}` },
      // Registered by src/lib/serviceWorker.ts.
      serviceWorker: { register: false },
    }),
  ],
  server: { port: 8105, strictPort: true, host: "127.0.0.1" },
  preview: { port: 8105, strictPort: true, host: "127.0.0.1" },
});
