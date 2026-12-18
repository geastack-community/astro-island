import type { AstroIntegration } from "astro";
export type { GeaComponentConstructor, GeaComponentLoader } from "./client.js";

export interface GeaIslandIntegrationOptions {
  /** Automatically mount registered islands after the document becomes interactive. */
  autoMount?: boolean;
}

/**
 * Astro integration for Gea island components.
 *
 * Register client components in an Astro page with registerGeaIsland(), then
 * render the matching <GeaIsland> component from this package.
 */
export default function geaIsland(options: GeaIslandIntegrationOptions = {}): AstroIntegration {
  const autoMount = options.autoMount ?? true;
  return {
    name: "@geastack-community/astro-island",
    hooks: {
      "astro:config:setup": ({ injectScript }) => {
        if (autoMount) injectScript("page", 'import { mountGeaIslands } from "@geastack-community/astro-island/client"; document.addEventListener("astro:page-load", () => mountGeaIslands()); if (document.readyState !== "loading") mountGeaIslands(); else document.addEventListener("DOMContentLoaded", () => mountGeaIslands(), { once: true });');
      },
    },
  };
}

export { default as GeaIsland } from "./GeaIsland.astro";
