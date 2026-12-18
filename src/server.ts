import { Component as GeaComponent } from "@geajs/core";
import { GEA_SET_PROPS } from "@geajs/core/compiler-runtime";
import { resetUidCounter } from "@geajs/core/ssr";
import type { NamedSSRLoadedRendererValue } from "astro";
import { parseHTML } from "linkedom";

type GeaConstructor = typeof GeaComponent & {
  new (): InstanceType<typeof GeaComponent>;
};
type GeaInstance = InstanceType<typeof GeaComponent>;
type Props = Record<string, unknown>;
type Slots = Record<string, string>;

function installDom(): () => void {
  const { window, document } = parseHTML("<!doctype html><html><body></body></html>");
  const target = globalThis as unknown as Record<string, unknown>;
  const previous: Record<string, unknown> = {};
  for (const key of ["window", "document", "HTMLElement", "Element", "Node", "DocumentFragment", "Event", "CustomEvent"]) {
    previous[key] = target[key];
  }
  const constructors = window as unknown as Record<string, unknown>;
  Object.assign(target, {
    window,
    document,
    HTMLElement: constructors.HTMLElement,
    Element: constructors.Element,
    Node: constructors.Node,
    DocumentFragment: constructors.DocumentFragment,
    Event: constructors.Event,
    CustomEvent: constructors.CustomEvent,
  });
  return () => Object.assign(target, previous);
}

// Gea's compiler emits template construction that reads the DOM at module
// evaluation time. Install a DOM before Astro imports application components.
installDom();

function createSlotNode(html: string): Node {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
}

function applyProps(instance: GeaInstance, props: Props, slots: Slots): void {
  const values: Props = { ...props };
  delete values.children;
  if (slots.default !== undefined) values.children = createSlotNode(slots.default);

  const thunks: Record<string, () => unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    thunks[key] = () => value;
  }

  const setProps = (instance as unknown as Record<PropertyKey, unknown>)[GEA_SET_PROPS];
  if (typeof setProps === "function") {
    (setProps as (this: GeaInstance, value: Record<string, () => unknown>) => void).call(instance, thunks);
  } else if (Object.keys(thunks).length > 0) {
    throw new Error("[astro-island] This Gea component does not expose the Gea props protocol.");
  }
}

// Gea's current SSR implementation uses process-wide DOM globals. Serialize
// render passes so concurrent Astro requests cannot swap those globals midway
// through another component render.
let renderQueue: Promise<void> = Promise.resolve();

async function withRenderLock<T>(render: () => T): Promise<T> {
  const previous = renderQueue;
  let release!: () => void;
  renderQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return render();
  } finally {
    release();
  }
}

async function check(Component: unknown): Promise<boolean> {
  if (typeof Component !== "function" || !Component.prototype) return false;
  return Component === GeaComponent || Component.prototype instanceof GeaComponent;
}

async function renderToStaticMarkup(
  Component: GeaConstructor,
  props: Props,
  slots: Slots,
): Promise<{ html: string; attrs?: Record<string, string> }> {
  return withRenderLock(() => {
    resetUidCounter(0);
    const restoreDom = installDom();
    const container = document.createElement("div");
    let instance: GeaInstance | undefined;
    try {
      instance = new Component();
      applyProps(instance, props ?? {}, slots ?? {});
      instance.render(container);
      return { html: container.innerHTML };
    } finally {
      instance?.dispose();
      restoreDom();
    }
  });
}

const renderer: NamedSSRLoadedRendererValue = {
  name: "@geastack-community/astro-island",
  check,
  renderToStaticMarkup,
  supportsAstroStaticSlot: true,
};

export default renderer;
