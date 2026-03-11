import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ListTodo, ClipboardCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import * as api from '../api/api';
import Loading from '../components/Layout/Loading';

export default function Dashboard() {
  const { courses, tasks, fetchCourses, fetchTasks, loading } = useApp();
  const [stats, setStats] = useState({
    topicsCompleted: 0,
    totalTopics: 0,
    attendanceAvg: 0,
  });
  const [studyPlanPreview, setStudyPlanPreview] = useState(null);
  const [plannerItems, setPlannerItems] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchTasks();
  }, [fetchCourses, fetchTasks]);

  useEffect(() => {
    let topicsTotal = 0;
    let topicsDone = 0;
    const loadTopics = async () => {
      for (const c of courses) {
        try {
          const { data } = await api.getTopics(c._id);
          const list = data?.data ?? data ?? [];
          topicsTotal += list.length;
          topicsDone += list.filter((t) => t.completed).length;
        } catch {
          // ignore
        }
      }
      setStats((s) => ({ ...s, topicsCompleted: topicsDone, totalTopics: topicsTotal }));
    };
    loadTopics();
  }, [courses]);

  useEffect(() => {
    api.getPlanner()
      .then(({ data }) => setPlannerItems(data?.data ?? data ?? []))
      .catch(() => {});
  }, []);

  const todayTasks = tasks.filter((t) => {
    if (t.completed) return false;
    if (!t.dueDate) return true;
    const d = new Date(t.dueDate);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  });
  const pendingCount = tasks.filter((t) => !t.completed).length;

  const courseProgress = courses.map((c) => {
    const total = stats.totalTopics || 1;
    const completed = stats.topicsCompleted;
    const pct = c._id ? 0 : Math.round((completed / total) * 100);
    return { ...c, progress: total ? Math.round((stats.topicsCompleted / stats.totalTopics) * 100) : 0 };
  });

  if (loading && courses.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Overview of your learning journey
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-100 p-2 dark:bg-primary-900/30">
              <BookOpen className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {stats.topicsCompleted}/{stats.totalTopics}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Topics completed</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2 dark:bg-amber-900/30">
              <ListTodo className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{pendingCount}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Pending tasks</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
              <ClipboardCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {courses.length}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Courses</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {stats.totalTopics ? Math.round((stats.topicsCompleted / stats.totalTopics) * 100) : 0}%
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Overall progress</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Course progress */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Course Progress</h2>
          {courses.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No courses yet. <Link to="/courses" className="text-primary-600 hover:underline dark:text-primary-400">Add one</Link>.
            </p>
          ) : (
            <div className="space-y-3">
              {courses.slice(0, 5).map((c) => (
                <div key={c._id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {stats.totalTopics ? Math.round((stats.topicsCompleted / stats.totalTopics) * 100) : 0}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{
                        width: `${stats.totalTopics ? (stats.topicsCompleted / stats.totalTopics) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's tasks */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Today&apos;s Tasks</h2>
          {todayTasks.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No tasks due today.</p>
          ) : (
            <ul className="space-y-2">
              {todayTasks.slice(0, 5).map((t) => (
                <li key={t._id} className="flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full bg-primary-500" />
                  <span className="text-slate-700 dark:text-slate-300">{t.title}</span>
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/tasks"
            className="mt-3 inline-block text-sm text-primary-600 hover:underline dark:text-primary-400"
          >
            View all tasks →
          </Link>
        </div>
      </div>

      {/* AI Study Plan Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
          <Sparkles className="h-5 w-5 text-primary-500" />
          AI Study Plan
        </h2>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Generate a personalized study plan based on your courses and deadline.
        </p>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
        >
          Go to Courses
        </Link>
      </div>
    </div>
  );
}
