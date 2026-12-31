import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import Vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite-plus";

const robustaDir = path.resolve(import.meta.dirname, "../robusta");
const robustaPlayground = path.join(robustaDir, "napi/playground");

// CI writes the commit that it built the binding from.
const COMMIT_FILE = path.join(robustaPlayground, "git-commit");
const robustaCommit = existsSync(COMMIT_FILE)
  ? readFileSync(COMMIT_FILE, "utf8").trim()
  : undefined;

// https://vitejs.dev/config/
export default defineConfig({
  lint: {
    plugins: ["typescript", "unicorn", "oxc", "import", "jsdoc", "promise", "node"],
    jsPlugins: [
      {
        name: "vue-js",
        specifier: "eslint-plugin-vue",
      },
    ],
    rules: {
      "import/default": "off", // No default export found in imported module "monaco-editor/language/json/json.worker?worker"
      "vue-js/no-ref-as-operand": "error",
      "vue-js/no-dupe-keys": "error",
      "vue-js/no-reserved-keys": "error",
    },
  },
  staged: {
    "*": "vp fmt --no-error-on-unmatched-pattern",
    "*.{js,jsx,tsx,ts,mts,vue}": "vp lint --fix",
  },
  fmt: {},
  resolve: {
    alias: {
      "~": path.resolve(import.meta.dirname, "./src"),
      "@robusta": robustaDir,
    },
  },
  define: {
    "import.meta.env.ROBUSTA_COMMIT": JSON.stringify(robustaCommit),
  },
  build: {
    target: "esnext",
    // Monaco (4.1MB) is large but unavoidable
    chunkSizeWarningLimit: 4500,
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        // Disable live bindings for smaller bundle (externals don't change)
        externalLiveBindings: false,
        codeSplitting: {
          groups: [
            // Monaco Editor - all ESM modules (except workers which are handled separately)
            {
              name: "monaco-vendor",
              test: /monaco-editor\/esm/,
              priority: 10,
            },
            // Shiki syntax highlighter
            {
              name: "shiki-vendor",
              test: /node_modules\/@shikijs|node_modules\/shiki/,
              priority: 10,
            },
            // Vue ecosystem
            {
              name: "vue-vendor",
              test: /node_modules\/(vue|@vue|@vueuse)/,
              priority: 5,
            },
            // UI libraries
            {
              name: "ui-vendor",
              test: /node_modules\/(radix-vue|class-variance-authority|clsx|tailwind-merge)/,
              priority: 5,
            },
          ],
        },
      },
    },
  },
  server: {
    // These two cross origin headers are used to fix the following error:
    // TypeError: Failed to execute 'decode' on 'TextDecoder': The provided ArrayBufferView value must not be shared.
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
    fs: {
      allow: [import.meta.dirname, robustaPlayground],
    },
  },
  plugins: [Vue(), tailwindcss()],
});
