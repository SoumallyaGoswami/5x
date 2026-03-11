import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import * as api from '../api/api';
import { useToast } from '../utils/toast';
import TaskList from '../components/Tasks/TaskList';
import Loading from '../components/Layout/Loading';

export default function TasksPage() {
  const { tasks, fetchTasks, loading } = useApp();
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', dueDate: '' });
  const { addToast } = useToast();

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await api.createTask({ title: form.title.trim(), dueDate: form.dueDate || undefined });
      addToast('Task added', 'success');
      fetchTasks();
      setForm({ title: '', dueDate: '' });
      setModalOpen(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add task', 'error');
    }
  };

  const handleToggle = async (task) => {
    try {
      await api.updateTask(task._id, { completed: !task.completed });
      fetchTasks();
    } catch {
      addToast('Failed to update task', 'error');
    }
  };

  const handleDelete = async (task) => {
    try {
      await api.deleteTask(task._id);
      addToast('Task deleted', 'success');
      fetchTasks();
    } catch {
      addToast('Failed to delete task', 'error');
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">To Do List</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Manage your study tasks</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-600"
        >
          <Plus className="h-5 w-5" />
          Add Task
        </button>
      </div>

      <div className="flex gap-2">
        {['all', 'pending', 'completed'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              filter === f
                ? 'bg-primary-500 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <TaskList tasks={tasks} onToggle={handleToggle} onDelete={handleDelete} filter={filter} />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">Add Task</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Task title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-600 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
