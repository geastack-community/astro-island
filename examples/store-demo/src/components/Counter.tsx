import { Component } from "@geajs/core";
import counterStore from "../stores/counter";

export default class Counter extends Component {
  template() {
    return (
      <section class="panel">
        <p class="eyebrow">GEA STORE · SHARED STATE</p>
        <h2>Counter</h2>
        <p class="counter-value">{counterStore.count}</p>
        <p class="muted">Doubled value: {counterStore.doubled}</p>
        <div class="actions">
          <button click={() => counterStore.decrement()} aria-label="Decrease counter">−</button>
          <button click={() => counterStore.increment()}>Increase</button>
          <button class="secondary" click={() => counterStore.reset()}>Reset</button>
        </div>
      </section>
    );
  }
}
