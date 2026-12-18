import assert from "node:assert/strict";
import test from "node:test";
import { Component } from "@geajs/core";
import { CompiledComponent, CompiledStaticComponent, CompiledStaticElementComponent, GEA_CREATE_TEMPLATE, GEA_STATIC_TEMPLATE } from "@geajs/core/compiler-runtime";
import renderer from "../src/server.js";
import geaIsland from "../src/index.js";

class Greeting extends Component {
  [GEA_CREATE_TEMPLATE](
    _disposer: Parameters<Component[typeof GEA_CREATE_TEMPLATE]>[0],
  ): Node {
    const element = document.createElement("p");
    element.textContent = this.props.message;
    return element;
  }
}

// This is the base emitted by Gea's JSX compiler for many class components.
class CompiledGreeting extends CompiledComponent {
  [GEA_CREATE_TEMPLATE](): Node {
    const element = document.createElement("p");
    element.textContent = "Compiled Gea component";
    return element;
  }
}

class StaticElementGreeting extends CompiledStaticElementComponent {
  [GEA_STATIC_TEMPLATE](): HTMLElement {
    const element = document.createElement("p");
    element.textContent = "Static Gea component";
    return element;
  }
}

test("the renderer recognizes source and compiler-generated Gea component bases", async () => {
  assert.equal(await renderer.check(Greeting), true);
  assert.equal(await renderer.check(CompiledGreeting), true);
  assert.equal(await renderer.check(CompiledStaticComponent), true);
  assert.equal(await renderer.check(StaticElementGreeting), true);
  assert.equal(await renderer.check(class NotAComponent {}), false);
});

test("the renderer applies props and returns server-rendered HTML", async () => {
  const result = await renderer.renderToStaticMarkup(
    Greeting,
    { message: "Hello from Gea" },
    {},
  );

  assert.equal(result.html, "<p>Hello from Gea</p>");
});

test("the renderer renders a compiler-generated Gea component", async () => {
  const result = await renderer.renderToStaticMarkup(CompiledGreeting, {}, {});
  assert.equal(result.html, "<p>Compiled Gea component</p>");
});

test("the integration registers the native Astro renderer", () => {
  const integration = geaIsland();
  assert.equal(integration.name, "@geastack-community/astro-island");
  assert.ok(integration.hooks["astro:config:setup"]);
});
