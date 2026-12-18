# @geastack-community/astro-island

Astro integration and lightweight island runtime for [Gea](https://github.com/dashersw/gea) (GeaJS). It lets an Astro page progressively mount independently bundled Gea components without replacing Astro's page rendering model.

> **Current scope (0.1):** client-mounted islands. The Astro page and surrounding content remain Astro-rendered; registered Gea components mount only inside their island containers. Server-rendered Gea markup and DOM hydration are not yet provided by this package.

## Requirements

- Astro 5 or 6
- `@geajs/core` 1.x
- A Gea-compatible JSX transform/build setup (normally the Gea Vite plugin)

## Install

```sh
npm install @geastack-community/astro-island @geajs/core
```

## Configure Astro

```ts
// astro.config.ts
import { defineConfig } from "astro/config";
import geaIsland from "@geastack-community/astro-island";

export default defineConfig({
  integrations: [geaIsland()],
});
```

## Register a Gea component

Register components from a browser entry point using dynamic imports. The loader is split by Vite, so a component is loaded only when its island is mounted.

```ts
// src/scripts/gea-islands.ts
import { registerGeaIsland } from "@geastack-community/astro-island/client";

registerGeaIsland("counter", () => import("../components/Counter"));
```

Load that entry on the page:

```astro
---
// src/pages/index.astro
import GeaIsland from "@geastack-community/astro-island/component";
---
<html>
  <body>
    <h1>Astro content</h1>
    <GeaIsland name="counter">
      <p>This fallback content is replaced when the Gea component mounts.</p>
    </GeaIsland>
    <script>
      import "../scripts/gea-islands";
    </script>
  </body>
</html>
```

The component module should default-export a Gea component class whose instance exposes `render(element)`:

```tsx
import { Component } from "@geajs/core";

export default class Counter extends Component {
  count = 0;

  template() {
    return (
      <button click={() => this.count++}>
        Count: {this.count}
      </button>
    );
  }
}
```

## Island API

`<GeaIsland name="counter" id="counter" class="widget" data-theme="dark" />`

- `name` selects a component registered with `registerGeaIsland`.
- `class`, `id`, and `data-*` attributes are forwarded to the host element.
- Slot content is rendered by Astro as initial/fallback content and is replaced when Gea mounts.
- The integration mounts islands on initial page load and Astro client-side navigation. Set `geaIsland({ autoMount: false })` to disable automatic mounting and call `mountGeaIslands()` yourself.

## Manual mounting

```ts
import { mountGeaIsland, mountGeaIslands } from "@geastack-community/astro-island/client";

await mountGeaIslands();
const element = document.querySelector('[data-gea-island="counter"]');
if (element) await mountGeaIsland(element);
```

## Design

- Astro owns routing, layouts, content, and the outer document.
- Gea owns the DOM inside each island host after mounting.
- Component modules are lazy-loaded through explicit loaders; no runtime string-to-import guessing.
- The package does not patch Astro's renderer pipeline or require React compatibility.
- Island component instances are mounted once per host element.

## Development

```sh
npm install
npm run check
npm run build
```

## Roadmap

- Server-rendered Gea island output and hydration, backed by the supported Gea SSR APIs.
- Explicit loading/error states and unmount lifecycle.
- Integration tests against real Astro builds (static output and dev server).
- Compatibility matrix for Astro and Gea releases.

## License

MIT
