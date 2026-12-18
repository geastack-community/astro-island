import { geaPlugin } from "@geajs/vite-plugin";
import type { AstroIntegration } from "astro";

/**
 * Adds Gea as a native Astro renderer and configures Gea's official JSX
 * compiler in Astro's Vite pipeline.
 *
 * Gea's compiler-generated classes and the renderer must share one runtime
 * module instance. Dedupe and bundle the core/SSR packages to avoid separate
 * copies when this integration is installed from a linked workspace package.
 */
export default function geaIsland(): AstroIntegration {
  return {
    name: "@geastack-community/astro-island",
    hooks: {
      "astro:config:setup": ({ addRenderer, updateConfig }) => {
        addRenderer({
          name: "@geastack-community/astro-island",
          serverEntrypoint: "@geastack-community/astro-island/server",
          clientEntrypoint: "@geastack-community/astro-island/client",
        });

        updateConfig({
          vite: {
            plugins: [geaPlugin()],
            resolve: {
              dedupe: ["@geajs/core", "@geajs/ssr"],
            },
            ssr: {
              noExternal: ["@geajs/core", "@geajs/ssr"],
            },
          },
        });
      },
    },
  };
}
