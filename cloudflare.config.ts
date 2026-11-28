import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "aws-foundations-academy",
    compatibilityDate: "2026-11-27",
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
