export interface GeaInstance {
  render(parent: Node, index?: number): void;
  dispose(): void;
  [key: symbol]: unknown;
}

export type GeaConstructor = new (...args: any[]) => GeaInstance;

const GEA_CREATE_TEMPLATE = Symbol.for("gea.component.createTemplate");
const GEA_SET_PROPS = Symbol.for("gea.component.setProps");

const STATIC_COMPONENT_BASE_NAMES = new Set([
  "CompiledStaticComponent",
  "CompiledStaticElementComponent",
]);

function hasRuntimeBase(prototype: object): boolean {
  for (let current: object | null = prototype; current; current = Object.getPrototypeOf(current)) {
    const constructor = Object.prototype.hasOwnProperty.call(current, "constructor")
      ? (current as { constructor?: { name?: string } }).constructor
      : undefined;
    if (constructor?.name && STATIC_COMPONENT_BASE_NAMES.has(constructor.name)) return true;
  }
  return false;
}

/**
 * Gea's compiler rewrites source components to optimized runtime classes.
 * The runtime can be duplicated in linked Astro workspaces, so constructor
 * identity is not a reliable brand. Gea's dynamic component protocols use
 * Symbol.for keys; static-only bases are identified by their public base name.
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

  return hasDynamicProtocol || hasRuntimeBase(prototype);
}
