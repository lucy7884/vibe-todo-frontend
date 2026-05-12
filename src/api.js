const BASE = import.meta.env.VITE_API_URL;

export const getTodos = () =>
  fetch(`${BASE}/todos`).then(r => r.json());

export const createTodo = (title) =>
  fetch(`${BASE}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  }).then(r => r.json());

export const updateTodo = (id, data) =>
  fetch(`${BASE}/todos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(r => r.json());

export const deleteTodo = (id) =>
  fetch(`${BASE}/todos/${id}`, { method: 'DELETE' }).then(r => r.json());
