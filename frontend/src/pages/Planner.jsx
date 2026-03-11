import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import * as api from '../api/api';
import { useToast } from '../utils/toast';
import PlannerTimeline from '../components/Planner/PlannerTimeline';

export default function PlannerPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', startTime: '09:00', endTime: '10:00' });
  const { addToast } = useToast();

  const loadPlanner = () => {
    api.getPlanner()
      .then(({ data }) => setItems(data?.data ?? data ?? []))
      .catch(() => addToast('Failed to load planner', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(loadPlanner, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createPlannerItem({
        title: form.title.trim(),
        startTime: form.startTime,
        endTime: form.endTime,
        date: new Date().toISOString().slice(0, 10),
      });
      addToast('Scheduled task added', 'success');
      loadPlanner();
      setForm({ title: '', startTime: '09:00', endTime: '10:00' });
      setModalOpen(false);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add', 'error');
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.deletePlannerItem(item._id);
      addToast('Removed', 'success');
      loadPlanner();
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Day Planner</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Plan your daily schedule</p>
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

      {loading ? (
        <div className="h-12 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
      ) : (
        <PlannerTimeline items={items} onDelete={handleDelete} />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">Add Scheduled Task</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Task title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-slate-500">Start</label>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-slate-500">End</label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  />
                </div>
              </div>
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
