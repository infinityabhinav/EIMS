import { useEffect, useState } from "react";
import { addQuestion, fetchAllExams } from "../../services/examService";

const isEditableExam = (exam) => new Date() < new Date(exam.startTime);

const AddQuestions = () => {
  const [exams, setExams] = useState([]);
  const [editableExams, setEditableExams] = useState([]);
  const emptyForm = { examId: "", question: "", options: ["", "", "", ""], correctAnswer: "", encrypt: false };
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAllExams().then((list) => {
      setExams(list);
      const editable = list.filter(isEditableExam);
      setEditableExams(editable);
      if (editable[0]) setForm((f) => ({ ...f, examId: editable[0]._id }));
    });
  }, []);

  const setOption = (i, value) => {
    const next = [...form.options];
    next[i] = value;
    setForm({ ...form, options: next });
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await addQuestion({ ...form, options: form.options.filter(Boolean) });
      setMsg("Question added");
      setForm((prev) => ({
        ...emptyForm,
        examId: prev.examId
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add question");
    }
  };

  return (
    <form className="card space-y-3 max-w-3xl" onSubmit={submit}>
      <h2 className="page-title">Add Questions</h2>
      <p className="text-sm muted">Questions can only be modified before exam start time.</p>
      {msg && <p className="text-emerald-700 text-sm">{msg}</p>}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {editableExams.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-800 p-3 text-sm">
          No editable exams found. Exams that have started or ended are locked.
        </div>
      ) : (
        <select className="input" value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })}>
          {editableExams.map((e) => (
            <option key={e._id} value={e._id}>
              {e.title} ({new Date(e.startTime).toLocaleString()})
            </option>
          ))}
        </select>
      )}
      <textarea className="input" placeholder="Question" required onChange={(e) => setForm({ ...form, question: e.target.value })} />
      {form.options.map((opt, i) => <input key={i} className="input" placeholder={`Option ${i + 1}`} value={opt} onChange={(e) => setOption(i, e.target.value)} />)}
      <input className="input" placeholder="Correct answer (exact text)" required onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.encrypt} onChange={(e) => setForm({ ...form, encrypt: e.target.checked })} /> Encrypt payload</label>
      <button className="btn-primary" type="submit" disabled={!editableExams.length}>Add Question</button>
      <div className="text-xs muted">
        Locked exams:
        {" "}
        {exams.filter((e) => !isEditableExam(e)).length}
      </div>
    </form>
  );
};

export default AddQuestions;
