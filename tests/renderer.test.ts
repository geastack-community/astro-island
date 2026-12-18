import assert from "node:assert/strict";
import test from "node:test";
import { Component } from "@geajs/core";
import { GEA_CREATE_TEMPLATE } from "@geajs/core/compiler-runtime";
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

test("the renderer recognizes Gea Component subclasses", async () => {
  assert.equal(await renderer.check(Greeting), true);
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

test("the integration registers the native Astro renderer", () => {
  const integration = geaIsland();
  assert.equal(integration.name, "@geastack-community/astro-island");
  assert.ok(integration.hooks["astro:config:setup"]);
});
