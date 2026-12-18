import { Store } from "@geajs/core";

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

class TodoStore extends Store {
  draft = "";
  nextId = 3;
  todos: Todo[] = [
    { id: 1, title: "Explore Gea Stores", done: true },
    { id: 2, title: "Update state from the browser", done: false },
  ];

  get remainingCount() {
    return this.todos.filter((todo) => !todo.done).length;
  }

  add() {
    const title = this.draft.trim();
    if (!title) return;

    this.todos.push({ id: this.nextId++, title, done: false });
    this.draft = "";
  }

  toggle(id: number) {
    const todo = this.todos.find((item) => item.id === id);
    if (todo) todo.done = !todo.done;
  }

  remove(id: number) {
    const index = this.todos.findIndex((item) => item.id === id);
    if (index !== -1) this.todos.splice(index, 1);
  }
}

const todoStore = new TodoStore();
export default todoStore;
