import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchExamById, fetchQuestionsByExam, submitExam } from "../../services/examService";

const TakeExam = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [status, setStatus] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setLoadError("");
    Promise.all([fetchExamById(id), fetchQuestionsByExam(id)])
      .then(([e, q]) => {
        setExam(e);
        setQuestions(q);
        setSecondsLeft(Number(e.duration) * 60);
      })
      .catch((err) => {
        setLoadError(err.response?.data?.message || "Unable to load exam.");
      });
  }, [id]);

  useEffect(() => {
    if (!secondsLeft || status === "submitting") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  });

  const formatted = useMemo(() => `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`,[secondsLeft]);

  const handleSubmit = async (auto = false) => {
    if (status === "submitting") return;
    setStatus("submitting");
    try {
      await submitExam({ examId: id, answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer })) });
      navigate("/student/results", { replace: true, state: { message: auto ? "Auto-submitted on timeout" : "Exam submitted" } });
    } catch (err) {
      setStatus(err.response?.data?.message || "Submission failed");
    }
  };

  if (loadError) {
    return (
      <div className="card">
        <h3 className="font-semibold text-red-600">Exam Access Blocked</h3>
        <p className="text-sm mt-2">{loadError}</p>
      </div>
    );
  }
  if (!exam || !questions.length) return <div className="card">Loading exam...</div>;
  const q = questions[activeIndex];

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">Active Exam</p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">{exam.title}</h2>
          <p className="mt-1 text-sm text-slate-500">{exam.description}</p>
        </div>
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">Time Left</p>
          <p className="text-xl font-extrabold text-cyan-900">{formatted}</p>
        </div>
      </div>
      {status && status !== "submitting" && <div className="card text-red-600">{status}</div>}
      <div className="grid gap-4 xl:grid-cols-[220px_1fr]">
        <aside className="card">
          <p className="text-sm font-semibold text-slate-950">Questions</p>
          <div className="mt-3 grid grid-cols-5 gap-2 xl:grid-cols-4">
            {questions.map((item, index) => (
              <button
                key={item._id}
                className={`h-10 rounded-xl border text-sm font-semibold transition ${
                  activeIndex === index
                    ? "border-cyan-500 bg-cyan-100 text-cyan-800"
                    : answers[item._id]
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-cyan-300"
                }`}
                onClick={() => setActiveIndex(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </aside>

        <div className="card">
        <p className="text-sm mb-2 text-slate-500">Question {activeIndex + 1} / {questions.length}</p>
        <h3 className="font-semibold mb-4 text-slate-950">{q.question}</h3>
        <div className="space-y-2">
          {q.options.map((option) => (
            <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
              answers[q._id] === option ? "border-cyan-400 bg-cyan-50" : "border-slate-200 bg-slate-50/70 hover:border-cyan-300 hover:bg-white"
            }`}>
              <input type="radio" name={q._id} checked={answers[q._id] === option} onChange={() => setAnswers({ ...answers, [q._id]: option })} />
              <span>{option}</span>
            </label>
          ))}
        </div>
        </div>
      </div>
      <div className="flex justify-between">
        <div className="space-x-2">
          <button className="btn" disabled={activeIndex === 0} onClick={() => setActiveIndex((v) => v - 1)}>Previous</button>
          <button className="btn" disabled={activeIndex === questions.length - 1} onClick={() => setActiveIndex((v) => v + 1)}>Next</button>
        </div>
        <button className="btn-primary" onClick={() => handleSubmit(false)}>Submit Exam</button>
      </div>
    </div>
  );
};

export default TakeExam;
