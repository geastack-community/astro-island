import { defineConfig } from "astro/config";
import gea from "@geastack-community/astro-island";

export default defineConfig({
  integrations: [gea()],
  output: "static",
});
