import { useEffect, useMemo, useState } from "react";
import { fetchAllExams, fetchQuestionPaperIntegrity, fetchQuestionsByExam } from "../../services/examService";

const ViewQuestionPapers = () => {
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [integrity, setIntegrity] = useState(null);
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAllExams().then((items) => {
      setExams(items);
      if (items[0]) setExamId(items[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!examId) return;
    setQuestions([]);
    setIntegrity(null);
    setUnlocked(false);
    setPassword("");
    setError("");
  }, [examId]);

  const unlockPaper = async () => {
    setError("");
    try {
      const [q, i] = await Promise.all([
        fetchQuestionsByExam(examId, { accessPassword: password }),
        fetchQuestionPaperIntegrity(examId)
      ]);
      setQuestions(q);
      setIntegrity(i);
      setUnlocked(true);
      setPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load question paper");
    }
  };

  const selected = useMemo(() => exams.find((e) => e._id === examId), [exams, examId]);

  return (
    <div className="space-y-4">
      <h2 className="page-title">View Question Paper</h2>
      <div className="card space-y-3">
        <select className="input" value={examId} onChange={(e) => setExamId(e.target.value)}>
          {exams.map((e) => (
            <option key={e._id} value={e._id}>
              {e.title}
            </option>
          ))}
        </select>
        {selected ? (
          <p className="text-sm muted">
            Schedule: {new Date(selected.startTime).toLocaleString()} - {new Date(selected.endTime).toLocaleString()}
          </p>
        ) : null}
        <div className="grid md:grid-cols-[1fr_auto] gap-2">
          <input
            className="input"
            type="password"
            placeholder="Enter your account password to view paper"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary" onClick={unlockPaper} disabled={!examId || !password}>
            Unlock Paper
          </button>
        </div>
        {unlocked && integrity ? (
          <p className={integrity.status === "valid" ? "text-emerald-700 text-sm" : "text-red-600 text-sm"}>
            Integrity: {integrity.status} | Tampered Records: {integrity.tamperedRecords}
          </p>
        ) : null}
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      </div>

      {unlocked && questions.map((q, idx) => (
        <div className="card" key={q._id}>
          <p className="font-semibold">{idx + 1}. {q.question}</p>
          <ul className="mt-2 text-sm space-y-1">
            {q.options.map((opt) => (
              <li key={opt}>- {opt}</li>
            ))}
          </ul>
          {"correctAnswer" in q ? <p className="text-sm mt-2">Correct Answer: <span className="font-medium">{q.correctAnswer}</span></p> : null}
        </div>
      ))}
    </div>
  );
};

export default ViewQuestionPapers;
