# @geastack-community/astro-island

Native [Astro](https://astro.build/) renderer for [Gea](https://github.com/dashersw/gea) (GeaJS).

The integration lets Astro recognize Gea components directly. There is no component registry, string-based component lookup, custom island wrapper, or manual mount API.

## Requirements

- Astro 5 or 6
- `@geajs/core` 1.5.0 or newer
- `@geajs/ssr` 1.0.4 or newer
- A Gea-compatible JSX compiler/transform for Gea `.tsx` components. The compiler is provided by `@geajs/vite-plugin`.

## Install

```sh
npm install @geastack-community/astro-island @geajs/core @geajs/ssr
```

## Configure

```ts
// astro.config.ts
import { defineConfig } from "astro/config";
import gea from "@geastack-community/astro-island";

export default defineConfig({
  integrations: [gea()],
});
```

## Use Gea components directly

Import a Gea component in an Astro page and use Astro's built-in client directives:

```astro
---
import Counter from "../components/Counter";
import SearchBox from "../components/SearchBox";
---

<Counter client:load />
<SearchBox client:visible />
```

The supported directives are Astro's native `client:load`, `client:idle`, `client:visible`, `client:media`, and `client:only`. Components without a client directive are rendered on the server and remain static HTML.

A component is an ordinary Gea component:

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

## Rendering and lifecycle

- Astro owns routing, layouts, content, and page navigation.
- Gea components are detected by their inheritance from `@geajs/core`'s `Component`.
- Gea's server renderer produces the initial HTML.
- Client directives control when the component is hydrated in the browser.
- Client hydration delegates to the public `@geajs/ssr/client` entrypoint, including Gea's UID reset and client rendering lifecycle. Gea 1.0.x currently clears and re-renders the island rather than adopting existing SSR nodes.
- Astro's `astro:unmount` event disposes the Gea component and its reactive subscriptions.
- The default Astro slot is passed to the component as `props.children`.

## Development

```sh
npm install
npm run check
npm run build
```

## Compatibility notes

The renderer targets public Gea component, compiler-runtime, and SSR client APIs. `@geajs/ssr` 1.0.4 does not currently export its component-level `renderToString()` helper from the package entrypoints, so this integration currently performs the equivalent component render with LinkeDOM on the server. It resets Gea's public SSR UID counter before each render and serializes render passes because Gea's SSR implementation relies on process-wide DOM globals.

### JSX compiler compatibility

`@geajs/vite-plugin` 1.5.0 currently declares Vite `^8.0.0` as its peer dependency. Astro 5 uses Vite 6 and Astro 6 uses Vite 7, so this integration does not silently install or inject that plugin: doing so would create an unsupported Vite combination. Until the Gea compiler plugin publishes a Vite-compatible release for Astro's supported Vite versions, configure a compatible Gea transform in the Astro project's Vite pipeline yourself. The CI matrix checks the renderer against both Astro 5 and Astro 6; it does not claim the Gea JSX compiler is bundled.

## License

MIT
