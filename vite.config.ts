import { defineConfig, type Plugin } from "vite";
import { resolve } from "path";
import { cpSync } from "fs";
import * as esbuild from "esbuild";

function chromeExtensionPlugin(): Plugin {
  return {
    name: "chrome-extension-build",
    async closeBundle() {
      await esbuild.build({
        entryPoints: ["src/content/index.ts"],
        bundle: true,
        outfile: "dist/content.js",
        format: "iife",
        target: "chrome120",
      });

      await esbuild.build({
        entryPoints: ["src/background/service-worker.ts"],
        bundle: true,
        outfile: "dist/service-worker.js",
        format: "iife",
        target: "chrome120",
      });

      cpSync("manifest.json", "dist/manifest.json");
      cpSync("icons", "dist/icons", { recursive: true });
    },
  };
}

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "src/popup/popup.html"),
        options: resolve(__dirname, "src/options/options.html"),
      },
    },
  },
  plugins: [chromeExtensionPlugin()],
});
