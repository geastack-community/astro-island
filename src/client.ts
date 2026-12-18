import { Component as GeaComponent } from "@geajs/core";
import { GEA_SET_PROPS } from "@geajs/core/compiler-runtime";

type GeaConstructor = typeof GeaComponent & {
  new (): InstanceType<typeof GeaComponent>;
};
type Props = Record<string, unknown>;
type Slots = Record<string, string>;

function createSlotNode(html: string): Node {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
}

function applyProps(
  instance: InstanceType<typeof GeaComponent>,
  props: Props,
  slots: Slots,
): void {
  const values: Props = { ...props };
  delete values.children;
  if (slots.default !== undefined) values.children = createSlotNode(slots.default);

  const thunks: Record<string, () => unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    thunks[key] = () => value;
  }

  const setProps = (instance as unknown as Record<PropertyKey, unknown>)[GEA_SET_PROPS];
  if (typeof setProps === "function") {
    (setProps as (this: InstanceType<typeof GeaComponent>, value: Record<string, () => unknown>) => void).call(instance, thunks);
  } else if (Object.keys(thunks).length > 0) {
    throw new Error("[astro-island] This Gea component does not expose the Gea props protocol.");
  }
}

/** Astro invokes this hydrator according to client:load/idle/visible/media/only. */
export default (element: HTMLElement) =>
  async (
    Component: GeaConstructor,
    props: Props,
    slots: Slots,
  ): Promise<void> => {
    if (typeof Component !== "function" || !(Component === GeaComponent || Component.prototype instanceof GeaComponent)) {
      throw new TypeError("[astro-island] Expected a Gea Component subclass.");
    }

    const instance = new Component();
    try {
      applyProps(instance, props ?? {}, slots ?? {});
      // Gea's current runtime performs a deterministic client render rather
      // than adopting the SSR DOM tree. Keep SSR HTML visible until this point.
      element.replaceChildren();
      instance.render(element);
    } catch (error) {
      instance.dispose();
      throw error;
    }

    element.addEventListener(
      "astro:unmount",
      () => {
        instance.dispose();
      },
      { once: true },
    );
  };
