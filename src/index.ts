import { geaPlugin } from "@geajs/vite-plugin";
import type { AstroIntegration } from "astro";

/**
 * Adds Gea as a native Astro renderer and configures Gea's official JSX
 * compiler in Astro's Vite pipeline.
 *
 * After adding this integration, Gea components can be imported and used
 * directly in .astro files without a second Vite plugin registration.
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
          },
        });
      },
    },
  };
}
