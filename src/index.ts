import type { AstroIntegration } from "astro";

/**
 * Adds Gea as a native Astro component renderer.
 *
 * Once configured, Gea components can be imported and used directly in .astro
 * files. Astro's built-in client directives control when they are mounted.
 */
export default function geaIsland(): AstroIntegration {
  return {
    name: "@geastack-community/astro-island",
    hooks: {
      "astro:config:setup": ({ addRenderer }) => {
        addRenderer({
          name: "@geastack-community/astro-island",
          serverEntrypoint: "@geastack-community/astro-island/server",
          clientEntrypoint: "@geastack-community/astro-island/client",
        });
      },
    },
  };
}
