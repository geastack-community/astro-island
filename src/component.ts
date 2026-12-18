export interface GeaInstance {
  render(parent: Node, index?: number): void;
  dispose(): void;
  [key: symbol]: unknown;
}

export type GeaConstructor = new (...args: any[]) => GeaInstance;

const GEA_CREATE_TEMPLATE = Symbol.for("gea.component.createTemplate");
const GEA_SET_PROPS = Symbol.for("gea.component.setProps");

function hasStaticTemplateBase(prototype: object): boolean {
  for (let current: object | null = prototype; current; current = Object.getPrototypeOf(current)) {
    const descriptor = Object.getOwnPropertyDescriptor(current, "el");
    const hasTemplateMethod = Object.getOwnPropertySymbols(current).some(
      (symbol) => typeof (current as Record<PropertyKey, unknown>)[symbol] === "function",
    );

    // Gea's static compiler bases use a private symbol for their template
    // method (not Symbol.for), and expose the same render/dispose/el lifecycle.
    if (
      typeof (current as Record<string, unknown>).render === "function" &&
      typeof (current as Record<string, unknown>).dispose === "function" &&
      typeof (current as Record<string, unknown>).created === "function" &&
      typeof descriptor?.get === "function" &&
      hasTemplateMethod
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Gea's compiler rewrites source components to optimized runtime classes.
 * Runtime constructor identity and static-template symbol identity can differ
 * across linked packages and production minification, so use Gea's stable
 * dynamic protocol or the static runtime's structural lifecycle contract.
 */
export function isGeaComponent(value: unknown): value is GeaConstructor {
  if (typeof value !== "function" || !value.prototype) return false;

  const prototype = value.prototype as Record<PropertyKey, unknown>;
  if (typeof prototype.render !== "function" || typeof prototype.dispose !== "function") {
    return false;
  }

  const hasDynamicProtocol =
    typeof prototype[GEA_CREATE_TEMPLATE] === "function" &&
    typeof prototype[GEA_SET_PROPS] === "function";

  return hasDynamicProtocol || hasStaticTemplateBase(prototype);
}
