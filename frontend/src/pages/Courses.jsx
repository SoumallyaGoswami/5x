import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import * as api from '../api/api';
import { useToast } from '../utils/toast';
import CourseCard from '../components/Course/CourseCard';
import TopicList from '../components/Course/TopicList';
import StudyPlanView from '../components/Planner/StudyPlanView';
import Loading from '../components/Layout/Loading';

function CourseList() {
  const { courses, fetchCourses, loading } = useApp();
  const [progressMap, setProgressMap] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', deadline: '' });
  const { addToast } = useToast();

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  useEffect(() => {
    const load = async () => {
      const map = {};
      await Promise.all(
        courses.map(async (c) => {
          try {
            const { data } = await api.getTopics(c._id);
            const list = data?.data ?? data ?? [];
            const done = list.filter((t) => t.completed).length;
            map[c._id] = list.length ? Math.round((done / list.length) * 100) : 0;
          } catch { map[c._id] = 0; }
        })
      );
      setProgressMap(map);
    };
    load();
  }, [courses]);

  const resetForm = () => {
    setForm({ name: '', description: '', deadline: '' });
    setEditing(null);
    setModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.updateCourse(editing._id, form);
        addToast('Course updated', 'success');
      } else {
        await api.createCourse(form);
        addToast('Course created', 'success');
      }
      fetchCourses();
      resetForm();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save', 'error');
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.deleteCourse(course._id);
      addToast('Course deleted', 'success');
      fetchCourses();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  if (loading && courses.length === 0) {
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Courses</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Manage your courses and track syllabus</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-600"
        >
          <Plus className="h-5 w-5" />
          Add Course
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            progress={progressMap[c._id] ?? 0}
            onEdit={(course) => {
              setEditing(course);
              setForm({
                name: course.name,
                description: course.description || '',
                deadline: course.deadline ? course.deadline.slice(0, 10) : '',
              });
              setModalOpen(true);
            }}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">{editing ? 'Edit Course' : 'Add Course'}</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Course name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Description"
                rows={2}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
                >
                  {editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topicModal, setTopicModal] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [studyPlanLoading, setStudyPlanLoading] = useState(false);
  const [studyPlan, setStudyPlan] = useState(null);
  const [deadline, setDeadline] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    if (!id) return;
    Promise.all([api.getCourse(id), api.getTopics(id)])
      .then(([courseRes, topicsRes]) => {
        setCourse(courseRes.data?.data ?? courseRes.data);
        setTopics(topicsRes.data?.data ?? topicsRes.data ?? []);
      })
      .catch(() => addToast('Failed to load course', 'error'))
      .finally(() => setLoading(false));
  }, [id, addToast]);

  const addTopic = async (e) => {
    e.preventDefault();
    if (!topicName.trim()) return;
    try {
      const { data } = await api.createTopic({ courseId: id, name: topicName.trim() });
      setTopics((prev) => [...prev, data?.data ?? data]);
      setTopicName('');
      setTopicModal(false);
      addToast('Topic added', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add topic', 'error');
    }
  };

  const toggleTopic = async (topic) => {
    try {
      const { data } = await api.updateTopic(topic._id, { completed: !topic.completed });
      const updated = data?.data ?? data;
      setTopics((prev) => prev.map((t) => (t._id === topic._id ? updated : t)));
    } catch {
      addToast('Failed to update topic', 'error');
    }
  };

  const deleteTopic = async (topic) => {
    if (!window.confirm('Delete this topic?')) return;
    try {
      await api.deleteTopic(topic._id);
      setTopics((prev) => prev.filter((t) => t._id !== topic._id));
      addToast('Topic deleted', 'success');
    } catch {
      addToast('Failed to delete topic', 'error');
    }
  };

  const generateStudyPlan = async () => {
    if (!deadline) {
      addToast('Enter a deadline first', 'error');
      return;
    }
    setStudyPlanLoading(true);
    try {
      const { data } = await api.generateStudyPlan({ courseId: id, deadline });
      setStudyPlan(data?.plan ?? data?.data ?? data);
      addToast('Study plan generated', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate plan', 'error');
    } finally {
      setStudyPlanLoading(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  const completed = topics.filter((t) => t.completed).length;
  const progress = topics.length ? Math.round((completed / topics.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{course.name}</h1>
        {course.description && (
          <p className="mt-1 text-slate-500 dark:text-slate-400">{course.description}</p>
        )}
      </div>

      <TopicList topics={topics} onToggle={toggleTopic} onDelete={deleteTopic} />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTopicModal(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-primary-500 bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-100 dark:border-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
        >
          <Plus className="h-5 w-5" />
          Add Topic
        </button>
      </div>

      {/* AI Study Plan */}
      <div className="space-y-3">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100">AI Study Plan</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={generateStudyPlan}
            disabled={studyPlanLoading}
            className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50"
          >
            Generate Plan
          </button>
        </div>
        <StudyPlanView
          plan={studyPlan}
          loading={studyPlanLoading}
          onCopy={(text) => navigator.clipboard.writeText(text)}
        />
      </div>

      {topicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">Add Topic</h2>
            <form onSubmit={addTopic} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="Topic name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setTopicModal(false); setTopicName(''); }}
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

export default function CoursesPage() {
  const { id } = useParams();
  if (id) return <CourseDetail />;
  return <CourseList />;
}
