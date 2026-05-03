import { useState } from "react";
import { createExam } from "../../services/examService";

const CreateExam = () => {
  const [form, setForm] = useState({ title: "", description: "", duration: 60, startTime: "", endTime: "", isPublished: true });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");
    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setError("End time must be after start time.");
      return;
    }
    try {
      await createExam(form);
      setMsg("Exam created successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create exam");
    }
  };

  return (
    <form className="card space-y-3 max-w-2xl" onSubmit={submit}>
      <h2 className="page-title">Create Exam</h2>
      <p className="text-sm muted">Set schedule carefully. Ended exams cannot be edited or accessed for question paper management.</p>
      {msg && <p className="text-emerald-700 text-sm">{msg}</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <input className="input" placeholder="Title" required onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <textarea className="input" placeholder="Description" onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <input className="input" type="number" min="1" placeholder="Duration (min)" onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
      <input className="input" type="datetime-local" required onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
      <input className="input" type="datetime-local" required onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> Publish immediately</label>
      <button className="btn-primary" type="submit">Create</button>
    </form>
  );
};

export default CreateExam;
