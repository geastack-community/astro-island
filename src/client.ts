export type GeaComponentConstructor = new (...args: never[]) => { render(target: Element): unknown };
export type GeaComponentLoader = () => Promise<{ default: GeaComponentConstructor }>;

const registry = new Map<string, GeaComponentLoader>();
const mounted = new WeakMap<Element, { instance: InstanceType<GeaComponentConstructor> }>();
const pending = new WeakMap<Element, Promise<void>>();

/** Register a lazily-loaded Gea component for use by <GeaIsland>. */
export function registerGeaIsland(name: string, loader: GeaComponentLoader): void {
  if (!name.trim()) throw new TypeError("Gea island name must not be empty");
  if (registry.has(name)) throw new Error(`Gea island "${name}" is already registered`);
  registry.set(name, loader);
}

/** Mount one island element. Safe to call repeatedly for the same element. */
export function mountGeaIsland(element: Element): Promise<void> {
  if (mounted.has(element)) return Promise.resolve();
  const existing = pending.get(element);
  if (existing) return existing;

  const task = (async () => {
    const name = element.getAttribute("data-gea-island");
    if (!name) throw new Error("Missing data-gea-island attribute");
    const loader = registry.get(name);
    if (!loader) throw new Error(`No Gea island registered as "${name}"`);

    const { default: Component } = await loader();
    if (mounted.has(element) || !element.isConnected) return;
    const instance = new Component();
    instance.render(element);
    mounted.set(element, { instance });
  })();
  pending.set(element, task);
  return task.finally(() => pending.delete(element));
}

/** Mount all currently registered island elements within a root. */
export async function mountGeaIslands(root: ParentNode = document): Promise<void> {
  const elements = root.querySelectorAll("[data-gea-island]");
  await Promise.all(Array.from(elements, (element) => mountGeaIsland(element)));
}
