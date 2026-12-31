import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "robusta-playground",
    compatibilityDate: "2026-09-08",
  },
});
