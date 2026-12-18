# @geastack-community/astro-island

Native [Astro 7](https://astro.build/) renderer and compiler integration for [Gea](https://github.com/dashersw/gea).

Gea components are ordinary imports in Astro files. The integration registers the native Astro renderer **and** configures Gea's official Vite compiler automatically. There is no component registry, custom island wrapper, manual mount API, or Gea-core fork.

## Requirements

- Astro 7 (Vite 8)
- `@geajs/core` 1.5.0 or newer
- `@geajs/ssr` 1.0.4 or newer

Astro 7 is intentional: Gea's current `@geajs/vite-plugin` 1.5.x requires Vite 8. The integration does not modify or patch Gea core.

## Install

```sh
npm install @geastack-community/astro-island @geajs/core @geajs/ssr astro
```

## Configure

Add the integration once:

```ts
// astro.config.ts
import { defineConfig } from "astro/config";
import gea from "@geastack-community/astro-island";

export default defineConfig({
  integrations: [gea()],
});
```

This automatically registers the Gea renderer and adds `geaPlugin()` from `@geajs/vite-plugin` to Astro's Vite pipeline.

## Use components directly

```astro
---
import Counter from "../components/Counter";
---

<Counter client:load />
```

Astro's native `client:load`, `client:idle`, `client:visible`, `client:media`, and `client:only` directives control when an interactive Gea component is loaded. Without a client directive, the component is rendered as static HTML.

## Use Gea Stores

Stores are normal Gea stores. Import a singleton into any component and mutate it directly; Gea's proxy-based reactivity updates the component.

```ts
// stores/counter.ts
import { Store } from "@geajs/core";

class CounterStore extends Store {
  count = 0;

  increment() {
    this.count++;
  }
}

export default new CounterStore();
```

```tsx
// components/Counter.tsx
import { Component } from "@geajs/core";
import counter from "../stores/counter";

export default class Counter extends Component {
  template() {
    return (
      <button click={() => counter.increment()}>
        Count: {counter.count}
      </button>
    );
  }
}
```

Use it from Astro exactly like any other component:

```astro
---
import Counter from "../components/Counter";
---

<Counter client:load />
```

## Run the interactive demo

The repository includes a working Astro application with a counter Store and a todo Store. You can increment/decrement/reset the shared counter, add tasks, toggle completion, and remove tasks in the browser.

From the repository root:

```sh
npm install
npm run demo:dev
```

Then open the local URL printed by Astro. To verify a production build:

```sh
npm run demo:build
```

The same demo is built in CI, so the integration is checked against an actual Astro app rather than only isolated renderer unit tests.

## Rendering and lifecycle

- Astro owns routing, layouts, content, and page navigation.
- Gea components are detected through their `Component` base class.
- The server renderer uses LinkeDOM because `@geajs/ssr` 1.0.4 does not publicly export its component-level `renderToString()` helper.
- Server render passes are serialized because Gea's current SSR path uses process-wide DOM globals.
- Client hydration delegates to the public `@geajs/ssr/client` entrypoint. In Gea 1.0.x, this clears and re-renders the island rather than adopting existing SSR nodes.
- Astro's `astro:unmount` event disposes the Gea component.
- The default Astro slot is passed as `props.children`.

## License

MIT
