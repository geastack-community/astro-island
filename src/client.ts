import { GEA_SET_PROPS } from "@geajs/core/compiler-runtime";
import { hydrate } from "@geajs/ssr/client";
import { isGeaComponent, type GeaConstructor, type GeaInstance } from "./component.js";

type Props = Record<string, unknown>;
type Slots = Record<string, string>;

function createSlotNode(html: string): Node {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
}

function createPropsThunks(props: Props, slots: Slots): Record<string, () => unknown> {
  const values: Props = { ...props };
  delete values.children;
  if (slots.default !== undefined) values.children = createSlotNode(slots.default);

  const thunks: Record<string, () => unknown> = {};
  for (const [key, value] of Object.entries(values)) thunks[key] = () => value;
  return thunks;
}

export default (element: HTMLElement) =>
  async (
    Component: GeaConstructor,
    props: Props,
    slots: Slots,
  ): Promise<void> => {
    if (!isGeaComponent(Component)) {
      throw new TypeError("[astro-island] Expected a Gea component class.");
    }

    const thunks = createPropsThunks(props ?? {}, slots ?? {});
    let instance: GeaInstance | undefined;

    const AstroGeaComponent = class extends Component {
      constructor(...args: any[]) {
        super(...args);
        instance = this as GeaInstance;
        const setProps = (this as unknown as Record<PropertyKey, unknown>)[GEA_SET_PROPS];
        if (typeof setProps === "function") {
          (setProps as (value: Record<string, () => unknown>) => void).call(this, thunks);
        } else if (Object.keys(thunks).length > 0) {
          throw new Error("[astro-island] This Gea component does not expose the Gea props protocol.");
        }
      }
    };

    try {
      hydrate(AstroGeaComponent as unknown as Parameters<typeof hydrate>[0], element);
    } catch (error) {
      instance?.dispose();
      throw error;
    }

    element.addEventListener("astro:unmount", () => instance?.dispose(), { once: true });
  };
