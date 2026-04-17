'use client';

import { useState, useEffect } from 'react';
import { Todo, FilterType } from '@/types';
import TodoInput from '@/components/TodoInput';
import TodoItem from '@/components/TodoItem';
import TodoFilter from '@/components/TodoFilter';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('todos');
      if (stored) {
        const parsed = JSON.parse(stored) as Todo[];
        setTodos(parsed);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (hydrated) {
      localStorage.setItem('todos', JSON.stringify(todos));
    }
  }, [todos, hydrated]);

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const editTodo = (id: string, newText: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: newText } : t))
    );
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const counts = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">
          <span className="text-blue-600">✓</span> Todo App
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Stay organized and get things done
        </p>
      </div>

      <div className="space-y-6">
        <TodoInput onAdd={addTodo} />

        {todos.length > 0 && (
          <TodoFilter filter={filter} onFilterChange={setFilter} counts={counts} />
        )}

        {filteredTodos.length > 0 ? (
          <ul className="space-y-2">
            {filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border-2 border-dashed border-gray-200 py-12 text-center">
            <div className="text-4xl">📝</div>
            <p className="mt-2 text-sm text-gray-500">
              {todos.length === 0
                ? 'No todos yet. Add one above!'
                : 'No todos match the current filter.'}
            </p>
          </div>
        )}

        {counts.completed > 0 && (
          <div className="flex justify-end">
            <button
              onClick={clearCompleted}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50"
            >
              Clear completed ({counts.completed})
            </button>
          </div>
        )}
      </div>

      <footer className="mt-12 text-center text-xs text-gray-400">
        <p>Double-click a todo to edit it</p>
      </footer>
    </div>
  );
}
