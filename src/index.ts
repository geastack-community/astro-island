import { geaPlugin } from "@geajs/vite-plugin";
import { fileURLToPath } from "node:url";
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
            // Astro 7 may resolve a nested Vite copy whose Plugin type is nominally
            // incompatible with the Vite version used by @geajs/vite-plugin.
            // The plugin API is runtime-compatible; keep this cast at the boundary.
            plugins: [geaPlugin() as never],
            resolve: {
              dedupe: ["@geajs/core", "@geajs/ssr"],
            },
            ssr: {
              noExternal: ["@geajs/core", "@geajs/ssr"],
            },
            // Linked/file: dependencies resolve to the package source directory,
            // which can be outside the consuming Astro app root.
            server: {
              fs: {
                allow: [process.cwd(), fileURLToPath(new URL("..", import.meta.url))],
              },
            },
            // Vite dev uses the development JSX runtime. Explicitly point it at
            // Gea so TSX files never fall back to react/jsx-dev-runtime.
            esbuild: {
              jsx: "automatic",
              jsxImportSource: "@geajs/core",
            },
            // Dependency optimization runs a separate esbuild scan. Configure
            // its JSX runtime too; the top-level esbuild option alone does not
            // affect this scanner, which otherwise assumes React for TSX files.
            optimizeDeps: {
              esbuildOptions: {
                jsx: "automatic",
                jsxImportSource: "@geajs/core",
              },
            },
          },
        });
      },
    },
  };
}
