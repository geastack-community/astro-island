import { Component } from "@geajs/core";
import todoStore from "../stores/todos";

export default class TodoList extends Component {
  template() {
    return (
      <section class="panel">
        <p class="eyebrow">GEA STORE · COLLECTION STATE</p>
        <h2>Todo list</h2>
        <p class="muted">{todoStore.remainingCount} remaining</p>
        <form
          class="todo-form"
          submit={(event: SubmitEvent) => {
            event.preventDefault();
            todoStore.add();
          }}
        >
          <input
            type="text"
            value={todoStore.draft}
            placeholder="Add a task..."
            aria-label="New task"
            input={(event: Event) => {
              todoStore.draft = (event.currentTarget as HTMLInputElement).value;
            }}
          />
          <button type="submit">Add task</button>
        </form>
        <ul class="todo-list">
          {todoStore.todos.map((todo) => (
            <li key={todo.id} class={todo.done ? "todo done" : "todo"}>
              <button
                class="toggle"
                click={() => todoStore.toggle(todo.id)}
                aria-label={todo.done ? "Mark as active" : "Mark as complete"}
              >
                {todo.done ? "✓" : "○"}
              </button>
              <span>{todo.title}</span>
              <button
                class="remove"
                click={() => todoStore.remove(todo.id)}
                aria-label="Remove task"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }
}
