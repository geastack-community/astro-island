import { Component as GeaComponent } from "@geajs/core";
import {
  CompiledComponent,
  CompiledLeanReactiveComponent,
  CompiledReactiveComponent,
  CompiledStaticComponent,
  CompiledStaticElementComponent,
  CompiledTinyReactiveComponent,
  GEA_SET_PROPS,
} from "@geajs/core/compiler-runtime";

export interface GeaInstance {
  render(parent: Node, index?: number): void;
  dispose(): void;
  [GEA_SET_PROPS]?: (thunks: Record<string, () => unknown>) => void;
}

export type GeaConstructor = new (...args: any[]) => GeaInstance;

type GeaBaseConstructor = abstract new (...args: any[]) => object;

// The official Vite compiler rewrites user classes to one of these optimized
// runtime bases. Recognize the full compiler output, not only source Component.
const GEA_COMPONENT_BASES: GeaBaseConstructor[] = [
  GeaComponent,
  CompiledComponent,
  CompiledLeanReactiveComponent,
  CompiledReactiveComponent,
  CompiledStaticComponent,
  CompiledStaticElementComponent,
  CompiledTinyReactiveComponent,
];

export function isGeaComponent(value: unknown): value is GeaConstructor {
  if (typeof value !== "function" || !value.prototype) return false;
  const candidate = value as GeaConstructor;
  return GEA_COMPONENT_BASES.some(
    (Base) => candidate === Base || candidate.prototype instanceof Base,
  );
}
