import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import * as api from '../api/api';
import { useToast } from '../utils/toast';
import NotesEditor from '../components/Notes/NotesEditor';

export default function NotesPage() {
  const { courses, fetchCourses } = useApp();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topics, setTopics] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [noteModal, setNoteModal] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const { addToast } = useToast();

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  useEffect(() => {
    if (!selectedCourse) {
      setTopics([]);
      return;
    }
    api.getTopics(selectedCourse)
      .then(({ data }) => setTopics(data?.data ?? data ?? []))
      .catch(() => setTopics([]));
    setSelectedTopic(null);
  }, [selectedCourse]);

  useEffect(() => {
    if (!selectedTopic) {
      setNotes([]);
      setSelectedNote(null);
      return;
    }
    setLoading(true);
    api.getNotes(selectedTopic)
      .then(({ data }) => setNotes(data?.data ?? data ?? []))
      .catch(() => setNotes([]))
      .finally(() => setLoading(false));
  }, [selectedTopic]);

  const handleSummarize = async (content) => {
    if (!content?.trim()) return;
    setSummaryLoading(true);
    setSummary(null);
    try {
      const { data } = await api.summarizeNotes({ content });
      setSummary(data?.summary ?? data?.data ?? data);
      addToast('Notes summarized', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to summarize', 'error');
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleSaveNote = async (payload) => {
    if (!selectedTopic) return;
    try {
      if (selectedNote) {
        await api.updateNote(selectedNote._id, payload);
        addToast('Note updated', 'success');
        setNotes((prev) =>
          prev.map((n) => (n._id === selectedNote._id ? { ...n, ...payload } : n))
        );
      } else {
        const { data } = await api.createNote({ topicId: selectedTopic, title: payload.title, content: payload.content });
        const created = data?.data ?? data;
        setNotes((prev) => [...prev, created]);
        setSelectedNote(created);
        addToast('Note created', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save', 'error');
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !selectedTopic) return;
    try {
      const { data } = await api.createNote({ topicId: selectedTopic, title: newNoteTitle.trim(), content: '' });
      const created = data?.data ?? data;
      setNotes((prev) => [...prev, created]);
      setSelectedNote(created);
      setNewNoteTitle('');
      setNoteModal(false);
      addToast('Note created', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create', 'error');
    }
  };

  const handleDeleteNote = async () => {
    if (!selectedNote || !window.confirm('Delete this note?')) return;
    try {
      await api.deleteNote(selectedNote._id);
      setNotes((prev) => prev.filter((n) => n._id !== selectedNote._id));
      setSelectedNote(null);
      addToast('Note deleted', 'success');
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  const copySummary = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      addToast('Copied to clipboard', 'success');
    }
  };

  const course = courses.find((c) => c._id === selectedCourse);
  const topic = topics.find((t) => t._id === selectedTopic);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Notes</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Write and organize study notes by topic</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_240px_1fr]">
        {/* Course selector */}
        <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <h3 className="border-b border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300">
            Course
          </h3>
          <select
            value={selectedCourse ?? ''}
            onChange={(e) => setSelectedCourse(e.target.value || null)}
            className="w-full border-0 bg-transparent p-3 text-sm text-slate-900 outline-none dark:text-slate-100"
          >
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Topic selector */}
        <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <h3 className="border-b border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300">
            Topic
          </h3>
          <div className="max-h-[200px] overflow-y-auto">
            {!selectedCourse ? (
              <p className="p-3 text-sm text-slate-500">Select a course first</p>
            ) : topics.length === 0 ? (
              <p className="p-3 text-sm text-slate-500">No topics</p>
            ) : (
              topics.map((t) => (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => setSelectedTopic(t._id)}
                  className={`block w-full px-3 py-2 text-left text-sm ${
                    selectedTopic === t._id
                      ? 'bg-primary-100 font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.name}
                </button>
              ))
            )}
          </div>
          {selectedTopic && (
            <button
              type="button"
              onClick={() => setNoteModal(true)}
              className="w-full border-t border-slate-200 px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 dark:border-slate-700 dark:text-primary-400 dark:hover:bg-primary-900/20"
            >
              + New note
            </button>
          )}
        </div>

        {/* Notes list & editor */}
        <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          {!selectedTopic ? (
            <div className="flex flex-1 items-center justify-center p-12 text-slate-500 dark:text-slate-400">
              Select a topic to view and edit notes
            </div>
          ) : loading ? (
            <div className="flex flex-1 items-center justify-center p-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
            </div>
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto border-b border-slate-200 p-2 dark:border-slate-700">
                {notes.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => { setSelectedNote(n); setSummary(null); }}
                    className={`shrink-0 rounded-lg px-3 py-2 text-sm ${
                      selectedNote?._id === n._id
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {n.title || 'Untitled'}
                  </button>
                ))}
              </div>
              <div className="flex-1 p-4">
                {selectedNote ? (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleDeleteNote}
                        className="text-sm text-red-600 hover:underline dark:text-red-400"
                      >
                        Delete note
                      </button>
                    </div>
                    <NotesEditor
                      note={selectedNote}
                      onSave={handleSaveNote}
                      onSummarize={handleSummarize}
                      summarization={{
                        loading: summaryLoading,
                        summary,
                        onCopy: copySummary,
                      }}
                    />
                  </div>
                ) : notes.length === 0 ? (
                  <p className="text-center text-slate-500 dark:text-slate-400">No notes yet. Create one.</p>
                ) : (
                  <p className="text-center text-slate-500 dark:text-slate-400">Select a note to edit</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {noteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800">
            <h2 className="text-lg font-semibold">New Note</h2>
            <form onSubmit={handleCreateNote} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="Note title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setNoteModal(false); setNewNoteTitle(''); }}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
