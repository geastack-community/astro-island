# @geastack-community/astro-island

Native [Astro](https://astro.build/) renderer for [Gea](https://github.com/dashersw/gea) (GeaJS).

The integration lets Astro recognize Gea components directly. There is no component registry, string-based component lookup, custom island wrapper, or manual mount API.

## Requirements

- Astro 5 or 6
- `@geajs/core` 1.5.0 or newer
- A Gea-compatible JSX compiler/transform for Gea `.tsx` components

## Install

```sh
npm install @geastack-community/astro-island @geajs/core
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
- Client directives control when the component is instantiated in the browser.
- Gea currently re-renders the component into the island root on the client rather than reconciling/adopting the server DOM. This is the hydration behavior provided by Gea's current runtime.
- Astro's `astro:unmount` event disposes the Gea component and its reactive subscriptions.
- The default Astro slot is passed to the component as `props.children`.

## Development

```sh
npm install
npm run check
npm run build
```

## Compatibility notes

The renderer targets the public Gea component and compiler-runtime APIs. Server rendering uses LinkeDOM, matching the DOM-backed rendering model currently used by Gea SSR. Render passes are serialized because Gea's current SSR implementation relies on process-wide DOM globals.

## License

MIT
