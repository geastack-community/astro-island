import { GEA_SET_PROPS } from "@geajs/core/compiler-runtime";
import { resetUidCounter } from "@geajs/core/ssr";
import type { NamedSSRLoadedRendererValue } from "astro";
import { parseHTML } from "linkedom";
import { isGeaComponent, type GeaConstructor, type GeaInstance } from "./component.js";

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
  for (const [key, value] of Object.entries(values)) thunks[key] = () => value;

  const setProps = (instance as unknown as Record<PropertyKey, unknown>)[GEA_SET_PROPS];
  if (typeof setProps === "function") {
    (setProps as (this: GeaInstance, value: Record<string, () => unknown>) => void).call(instance, thunks);
  } else if (Object.keys(thunks).length > 0) {
    throw new Error("[astro-island] This Gea component does not expose the Gea props protocol.");
  }
}

let renderQueue: Promise<void> = Promise.resolve();

async function withRenderLock<T>(render: () => T): Promise<T> {
  const previous = renderQueue;
  let release!: () => void;
  renderQueue = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    return render();
  } finally {
    release();
  }
}

async function check(Component: unknown): Promise<boolean> {
  const prototype = typeof Component === "function" ? Component.prototype : undefined;
  const chain: string[] = [];
  for (let current = prototype; current; current = Object.getPrototypeOf(current)) {
    chain.push(current.constructor?.name ?? "<anonymous>");
  }
  const accepted = isGeaComponent(Component);
  if (!accepted) {
    console.info("[astro-island] Rejected renderer candidate", {
      type: typeof Component,
      name: typeof Component === "function" ? Component.name : undefined,
      chain,
      render: typeof prototype?.render,
      dispose: typeof prototype?.dispose,
      createTemplate: typeof prototype?.[Symbol.for("gea.component.createTemplate")],
      setProps: typeof prototype?.[Symbol.for("gea.component.setProps")],
    });
  }
  return accepted;
}

async function renderToStaticMarkup(
  Component: GeaConstructor,
  props: Props,
  slots: Slots,
): Promise<{ html: string; attrs?: Record<string, string> }> {
  if (!isGeaComponent(Component)) {
    throw new TypeError("[astro-island] Expected a Gea component class.");
  }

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
