import { Store } from "@geajs/core";

class CounterStore extends Store {
  count = 0;

  get doubled() {
    return this.count * 2;
  }

  increment() {
    this.count += 1;
  }

  decrement() {
    this.count -= 1;
  }

  reset() {
    this.count = 0;
  }
}

const counterStore = new CounterStore();
export default counterStore;
