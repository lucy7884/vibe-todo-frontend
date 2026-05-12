import { useState, useEffect } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo } from './api';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => setError('서버에 연결할 수 없습니다.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    const title = input.trim();
    if (!title) return;
    const todo = await createTodo(title);
    setTodos(prev => [todo, ...prev]);
    setInput('');
  }

  async function handleToggle(todo) {
    const updated = await updateTodo(todo._id, { done: !todo.done });
    setTodos(prev => prev.map(t => t._id === updated._id ? updated : t));
  }

  async function handleDelete(id) {
    await deleteTodo(id);
    setTodos(prev => prev.filter(t => t._id !== id));
  }

  async function handleEditSave(id) {
    const title = editValue.trim();
    if (!title) return;
    const updated = await updateTodo(id, { title });
    setTodos(prev => prev.map(t => t._id === updated._id ? updated : t));
    setEditId(null);
  }

  const done = todos.filter(t => t.done).length;
  const total = todos.length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  return (
    <div className="app">
      <div className="bg-decoration" />

      <div className="card">
        <header className="header">
          <div className="header-title">
            <span className="header-emoji">✅</span>
            <div>
              <h1>My Todo</h1>
              <p className="header-sub">오늘도 하나씩 해치워봐요</p>
            </div>
          </div>
          <div className="stat-badge">
            <span className="stat-done">{done}</span>
            <span className="stat-sep">/</span>
            <span className="stat-total">{total}</span>
          </div>
        </header>

        {total > 0 && (
          <div className="progress-wrap">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="progress-label">{progress}% 완료</span>
          </div>
        )}

        <form className="form" onSubmit={handleAdd}>
          <input
            className="form-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="새 할일을 입력하세요..."
          />
          <button className="btn-add" type="submit">
            <span>+</span> 추가
          </button>
        </form>

        <div className="filter-tabs">
          {[['all', '전체'], ['active', '진행 중'], ['done', '완료']].map(([key, label]) => (
            <button
              key={key}
              className={`filter-tab${filter === key ? ' active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
              <span className="filter-count">
                {key === 'all' ? total : key === 'active' ? total - done : done}
              </span>
            </button>
          ))}
        </div>

        {loading && (
          <div className="status-box">
            <div className="spinner" />
            <p>불러오는 중...</p>
          </div>
        )}
        {error && <p className="status error">⚠️ {error}</p>}

        <ul className="todo-list">
          {filtered.map(todo => (
            <li key={todo._id} className={`todo-item${todo.done ? ' done' : ''}`}>
              <button
                className={`check-btn${todo.done ? ' checked' : ''}`}
                onClick={() => handleToggle(todo)}
                title={todo.done ? '되돌리기' : '완료'}
              >
                {todo.done ? '✓' : ''}
              </button>

              {editId === todo._id ? (
                <input
                  className="edit-input"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleEditSave(todo._id);
                    if (e.key === 'Escape') setEditId(null);
                  }}
                  autoFocus
                />
              ) : (
                <span
                  className="todo-title"
                  onDoubleClick={() => { setEditId(todo._id); setEditValue(todo.title); }}
                >
                  {todo.title}
                </span>
              )}

              <div className="actions">
                {editId === todo._id ? (
                  <>
                    <button className="btn-save" onClick={() => handleEditSave(todo._id)}>저장</button>
                    <button className="btn-cancel" onClick={() => setEditId(null)}>취소</button>
                  </>
                ) : (
                  <button
                    className="btn-edit"
                    onClick={() => { setEditId(todo._id); setEditValue(todo.title); }}
                    title="수정"
                  >
                    ✏️
                  </button>
                )}
                <button className="btn-delete" onClick={() => handleDelete(todo._id)} title="삭제">🗑️</button>
              </div>
            </li>
          ))}
        </ul>

        {!loading && !error && filtered.length === 0 && (
          <div className="empty">
            <p className="empty-emoji">{filter === 'done' ? '🎉' : '📝'}</p>
            <p>{filter === 'done' ? '완료한 항목이 없어요' : '할일이 없어요. 추가해보세요!'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
