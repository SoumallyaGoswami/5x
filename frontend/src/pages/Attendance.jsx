import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import * as api from '../api/api';
import { useToast } from '../utils/toast';
import AttendanceCard from '../components/Attendance/AttendanceCard';

export default function AttendancePage() {
  const { courses, fetchCourses } = useApp();
  const [attendance, setAttendance] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [held, setHeld] = useState('');
  const [attended, setAttended] = useState('');
  const { addToast } = useToast();

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  useEffect(() => {
    const load = async () => {
      const map = {};
      for (const c of courses) {
        try {
          const { data } = await api.getAttendance(c._id);
          const list = data?.data ?? data ?? [];
          if (Array.isArray(list) && list.length) {
            map[c._id] = list[list.length - 1];
          } else if (list && !Array.isArray(list)) {
            map[c._id] = list;
          }
        } catch { /* ignore */ }
      }
      setAttendance(map);
    };
    load();
  }, [courses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const heldNum = parseInt(held, 10);
    const attendedNum = parseInt(attended, 10);
    if (!selectedCourse || isNaN(heldNum) || isNaN(attendedNum) || attendedNum > heldNum) {
      addToast('Invalid input', 'error');
      return;
    }
    try {
      await api.createAttendance({
        courseId: selectedCourse,
        classesHeld: heldNum,
        classesAttended: attendedNum,
      });
      addToast('Attendance recorded', 'success');
      const { data } = await api.getAttendance(selectedCourse);
      const list = data?.data ?? data ?? [];
      const latest = Array.isArray(list) && list.length ? list[list.length - 1] : null;
      if (latest) setAttendance((prev) => ({ ...prev, [selectedCourse]: latest }));
      setModalOpen(false);
      setHeld('');
      setAttended('');
      setSelectedCourse('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save', 'error');
    }
  };

  const handleUpdate = async (courseId, item, newHeld, newAttended) => {
    try {
      await api.updateAttendance(item._id, { classesHeld: newHeld, classesAttended: newAttended });
      addToast('Attendance updated', 'success');
      setAttendance((prev) => ({ ...prev, [courseId]: { ...item, classesHeld: newHeld, classesAttended: newAttended } }));
    } catch {
      addToast('Failed to update', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Attendance</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Track attendance for each course</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-600"
        >
          Add Attendance
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <AttendanceCard
            key={c._id}
            courseName={c.name}
            attendance={attendance[c._id]}
          />
        ))}
      </div>

      {courses.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-slate-500 dark:border-slate-600 dark:text-slate-400">
          Add courses first to track attendance.
        </p>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">Add Attendance</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-sm text-slate-600 dark:text-slate-400">Course</label>
                <select
                  required
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                >
                  <option value="">Select</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-600 dark:text-slate-400">Classes held</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={held}
                  onChange={(e) => setHeld(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-600 dark:text-slate-400">Classes attended</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={attended}
                  onChange={(e) => setAttended(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                />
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
