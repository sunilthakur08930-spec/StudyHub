import React, { useEffect, useState } from "react";
import api from "../lib/axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import PomodoroStreakCard from "../components/PomodoroStreakCard";
import StudyChartsCard from "../components/StudyChartsCard";

const SUBJECTS = ["Maths", "Science", "IT"];

function Dashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notesLoading, setNotesLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("studyhub_active_tab") || "tasks"
  );
  useEffect(() => {
    localStorage.setItem("studyhub_active_tab", activeTab);
  }, [activeTab]);
  const [form, setForm] = useState({ title: "", subject: SUBJECTS[0], dueDate: "" });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", subject: SUBJECTS[0], dueDate: "" });
  const [noteForm, setNoteForm] = useState({ title: "", subject: SUBJECTS[0], content: "" });
  const [editNoteId, setEditNoteId] = useState(null);
  const [editNoteForm, setEditNoteForm] = useState({ title: "", subject: SUBJECTS[0], content: "" });
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data.user);
        fetchTasks();
        fetchNotes();
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  function fetchTasks() {
    setLoading(true);
    api
      .get("/tasks")
      .then((res) => {
        setTasks(res.data);
        setLoading(false);
      })
      .catch(() => {
        setTasks([]);
        setLoading(false);
      });
  }

  function fetchNotes() {
    setNotesLoading(true);
    api
      .get("/notes")
      .then((res) => {
        setNotes(res.data);
        setNotesLoading(false);
      })
      .catch(() => {
        setNotes([]);
        setNotesLoading(false);
      });
  }

  function handleLogout() {
    api.post("/auth/logout").then(() => navigate("/login"));
  }

  function handleFormChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleAddTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    api.post("/tasks", form).then((res) => {
      setTasks((currentTasks) => [res.data, ...currentTasks]);
      setForm({ title: "", subject: SUBJECTS[0], dueDate: "" });
    });
  }

  function handleToggleCompleted(task) {
    api.put(`/tasks/${task._id}`, { completed: !task.completed }).then(fetchTasks);
  }

  function handleDeleteTask(id) {
    api.delete(`/tasks/${id}`).then(fetchTasks);
  }

  function handleEditTask(task) {
    setEditId(task._id);
    setEditForm({
      title: task.title,
      subject: task.subject || SUBJECTS[0],
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
  }

  function handleEditFormChange(e) {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  }

  function handleEditSave(e) {
    e.preventDefault();
    api.put(`/tasks/${editId}`, editForm).then(() => {
      setEditId(null);
      fetchTasks();
    });
  }

  function handleEditCancel() {
    setEditId(null);
  }

  function handleNoteFormChange(e) {
    setNoteForm({ ...noteForm, [e.target.name]: e.target.value });
  }

  function handleAddNote(e) {
    e.preventDefault();
    const payload = {
      title: noteForm.title.trim(),
      subject: noteForm.subject,
      content: noteForm.content.trim(),
    };
    if (!payload.title || !payload.content) {
      toast.error("Please enter both title and content");
      return;
    }

    api
      .post("/notes", payload)
      .then((res) => {
        setNotes((currentNotes) => [res.data, ...currentNotes]);
        setNoteForm({ title: "", subject: SUBJECTS[0], content: "" });
        toast.success("Note added");
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Failed to add note");
      });
  }

  function handleTogglePinned(note) {
    api
      .put(`/notes/${note._id}`, { pinned: !note.pinned })
      .then(fetchNotes)
      .catch((error) => {
        toast.error(error.response?.data?.message || "Failed to update pin");
      });
  }

  function handleEditNote(note) {
    setEditNoteId(note._id);
    setEditNoteForm({
      title: note.title,
      subject: note.subject || SUBJECTS[0],
      content: note.content || "",
    });
  }

  function handleEditNoteFormChange(e) {
    setEditNoteForm({ ...editNoteForm, [e.target.name]: e.target.value });
  }

  function handleEditNoteSave(e) {
    e.preventDefault();
    const payload = {
      title: editNoteForm.title.trim(),
      subject: editNoteForm.subject,
      content: editNoteForm.content.trim(),
    };
    if (!payload.title || !payload.content) {
      toast.error("Please enter both title and content");
      return;
    }

    api
      .put(`/notes/${editNoteId}`, payload)
      .then(() => {
        setEditNoteId(null);
        fetchNotes();
        toast.success("Note updated");
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Failed to update note");
      });
  }

  function handleEditNoteCancel() {
    setEditNoteId(null);
  }

  function handleDeleteNote(id) {
    api
      .delete(`/notes/${id}`)
      .then(() => {
        fetchNotes();
        toast.success("Note deleted");
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Failed to delete note");
      });
  }

  return (
    <div className="min-h-screen bg-stone-950 text-white">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 border-b border-stone-800 bg-stone-900/95 backdrop-blur">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl sm:text-2xl font-bold text-amber-500 bg-stone-950 px-2.5 sm:px-3 py-1 rounded shrink-0">
            StudyHub
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {user && (
            <span className="text-xs sm:text-sm font-medium text-amber-500 truncate max-w-[90px] sm:max-w-none">
              {user.name}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="px-3 sm:px-4 py-1.5 rounded bg-amber-500 text-stone-950 text-xs sm:text-sm font-semibold hover:bg-amber-600 transition whitespace-nowrap"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto py-6 sm:py-8 px-3 sm:px-4">
        <div className="sticky top-[65px] z-10 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-1 rounded border border-stone-800 bg-stone-900/95 p-1 backdrop-blur">
          {[
            ["tasks", "Tasks"],
            ["notes", "Notes"],
            ["pomodoro", "Pomodoro"],
            ["analytics", "Analytics"],
          ].map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-2.5 sm:px-4 py-2 rounded text-xs sm:text-sm font-semibold transition whitespace-nowrap ${activeTab === tab
                ? "bg-amber-500 text-stone-950"
                : "text-stone-400 hover:text-amber-500"
                }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === "tasks" ? (
          <>
            <form
              onSubmit={handleAddTask}
              className="mb-8 p-6 rounded bg-stone-900/95 border border-stone-800 shadow"
            >
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <input
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Task Title"
                  className="flex-1 px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                  required
                />
                <select
                  name="subject"
                  value={form.subject}
                  onChange={handleFormChange}
                  className="px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>{subj}</option>
                  ))}
                </select>
                <input
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleFormChange}
                  className="px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition"
                >
                  Add Task
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {loading ? (
                <div className="text-center text-stone-400">Loading...</div>
              ) : tasks.length === 0 ? (
                <div className="text-center text-stone-400">No tasks yet.</div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task._id}
                    className={`flex items-center gap-4 p-4 rounded border border-stone-800 bg-stone-900/95 shadow ${task.completed ? "opacity-60" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleCompleted(task)}
                      className="accent-amber-500 w-5 h-5"
                    />
                    {editId === task._id ? (
                      <form onSubmit={handleEditSave} className="flex-1 flex flex-col md:flex-row gap-2 items-center">
                        <input
                          name="title"
                          value={editForm.title}
                          onChange={handleEditFormChange}
                          className="flex-1 px-2 py-1 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                        <select
                          name="subject"
                          value={editForm.subject}
                          onChange={handleEditFormChange}
                          className="px-2 py-1 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                        >
                          {SUBJECTS.map((subj) => (
                            <option key={subj} value={subj}>{subj}</option>
                          ))}
                        </select>
                        <input
                          name="dueDate"
                          type="date"
                          value={editForm.dueDate}
                          onChange={handleEditFormChange}
                          className="px-2 py-1 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                        />
                        <button type="submit" className="px-3 py-1 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition">Save</button>
                        <button type="button" onClick={handleEditCancel} className="px-3 py-1 rounded bg-stone-950 border border-stone-800 text-stone-400 hover:text-white transition">Cancel</button>
                      </form>
                    ) : (
                      <>
                        <div className="flex-1">
                          <div className={`font-semibold text-lg text-amber-500 ${task.completed ? "line-through" : ""}`}>{task.title}</div>
                          <div className="text-stone-400 text-sm flex gap-2">
                            <span>{task.subject}</span>
                            {task.dueDate && <span>Due: {task.dueDate.slice(0, 10)}</span>}
                          </div>
                        </div>
                        <button onClick={() => handleEditTask(task)} className="px-3 py-1 rounded bg-stone-950 border border-stone-800 text-amber-500 hover:bg-stone-800 hover:text-amber-400 transition">Edit</button>
                        <button onClick={() => handleDeleteTask(task._id)} className="px-3 py-1 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition">Delete</button>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        ) : activeTab === "notes" ? (
          <>
            <form
              onSubmit={handleAddNote}
              className="mb-8 p-6 rounded bg-stone-900/95 border border-stone-800 shadow space-y-4"
            >
              <div className="flex flex-col md:flex-row gap-4">
                <input
                  name="title"
                  value={noteForm.title}
                  onChange={handleNoteFormChange}
                  placeholder="Note Title"
                  className="flex-1 px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                  required
                />
                <select
                  name="subject"
                  value={noteForm.subject}
                  onChange={handleNoteFormChange}
                  className="px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>{subj}</option>
                  ))}
                </select>
              </div>
              <textarea
                name="content"
                value={noteForm.content}
                onChange={handleNoteFormChange}
                placeholder="Note content"
                rows="5"
                required
                className="w-full px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500 resize-y"
              />
              <button type="submit" className="px-4 py-2 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition">Add Note</button>
            </form>

            <div className="space-y-4">
              {notesLoading ? (
                <div className="text-center text-stone-400">Loading...</div>
              ) : notes.length === 0 ? (
                <div className="text-center text-stone-400">No notes yet.</div>
              ) : (
                [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned)).map((note) => (
                  <div key={note._id} className="p-4 rounded border border-stone-800 bg-stone-900/95 shadow">
                    {editNoteId === note._id ? (
                      <form onSubmit={handleEditNoteSave} className="space-y-3">
                        <div className="flex flex-col md:flex-row gap-3">
                          <input
                            name="title"
                            value={editNoteForm.title}
                            onChange={handleEditNoteFormChange}
                            className="flex-1 px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                            required
                          />
                          <select
                            name="subject"
                            value={editNoteForm.subject}
                            onChange={handleEditNoteFormChange}
                            className="px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500"
                          >
                            {SUBJECTS.map((subj) => (
                              <option key={subj} value={subj}>{subj}</option>
                            ))}
                          </select>
                        </div>
                        <textarea
                          name="content"
                          value={editNoteForm.content}
                          onChange={handleEditNoteFormChange}
                          rows="5"
                          required
                          className="w-full px-3 py-2 rounded bg-stone-950 border border-stone-800 text-white focus:outline-none focus:border-amber-500 resize-y"
                        />
                        <div className="flex gap-2">
                          <button type="submit" className="px-3 py-1 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition">Save</button>
                          <button type="button" onClick={handleEditNoteCancel} className="px-3 py-1 rounded bg-stone-950 border border-stone-800 text-stone-400 hover:text-white transition">Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="font-semibold text-lg text-amber-500">{note.title}</div>
                            <div className="text-stone-400 text-sm">{note.subject}</div>
                          </div>
                          {note.pinned && <span className="text-amber-500 text-sm font-semibold">Pinned</span>}
                        </div>
                        {note.content && <p className="mt-3 whitespace-pre-wrap text-stone-200">{note.content}</p>}
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePinned(note)}
                            className="px-3 py-1 rounded bg-stone-950 border border-stone-800 text-amber-500 hover:bg-stone-800 transition"
                          >
                            {note.pinned ? "Unpin" : "Pin"}
                          </button>
                          <button type="button" onClick={() => handleEditNote(note)} className="px-3 py-1 rounded bg-stone-950 border border-stone-800 text-amber-500 hover:bg-stone-800 hover:text-amber-400 transition">Edit</button>
                          <button type="button" onClick={() => handleDeleteNote(note._id)} className="px-3 py-1 rounded bg-amber-500 text-stone-950 font-semibold hover:bg-amber-600 transition">Delete</button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        ) : activeTab === "pomodoro" ? (
          <PomodoroStreakCard />
        ) : (
          <StudyChartsCard notes={notes} subjects={SUBJECTS} tasks={tasks} />
        )}
      </div>
    </div>
  );
}

export default Dashboard;
