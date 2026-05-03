import { useEffect, useMemo, useState } from "react";
import SHA256 from "crypto-js/sha256";
import { useAuth } from "../../context/AuthContext";
import { fetchAllExams, fetchQuestionPaperIntegrity, fetchStudentResults } from "../../services/examService";

const formatCount = (value) => Number(value || 0).toLocaleString("en-IN");
const canonicalAnswers = (answers = []) => JSON.stringify([...answers].map((a) => ({ questionId: String(a.questionId), selectedAnswer: String(a.selectedAnswer) })).sort((a, b) => a.questionId.localeCompare(b.questionId)));
const computeHash = (r) => SHA256(`${r.studentId}|${r.examId._id || r.examId}|${r.marks}|${new Date(r.timestamp).toISOString()}|${r.previousHash}|${canonicalAnswers(r.answers)}`).toString();

const IntegrityCheck = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [report, setReport] = useState([]);
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState("");
  const [paperReport, setPaperReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentResults(user.id).then(setItems);
    fetchAllExams().then((list) => {
      setExams(list);
      if (list[0]) setExamId(list[0]._id);
    });
  }, [user.id]);

  const verify = () => setReport(items.map((item) => ({ id: item._id, exam: item.examId?.title, status: item.currentHash === computeHash(item) ? "valid" : "tampered" })));
  const verifyPaper = async () => {
    setError("");
    try {
      const data = await fetchQuestionPaperIntegrity(examId);
      setPaperReport(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load question paper integrity.");
    }
  };

  const verifiedValid = useMemo(() => report.filter((item) => item.status === "valid").length, [report]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-300/70 bg-white/75 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="page-title">Integrity Center</h2>
            <p className="mt-1 text-sm text-slate-500">Check result hashes and question paper status.</p>
          </div>
          <button className="btn-primary" onClick={verify}>Verify Results</button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Result Integrity</h3>
              <p className="mt-1 text-sm text-slate-500">{report.length ? `${formatCount(verifiedValid)} valid records` : "Run verification to check your results."}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {formatCount(items.length)} submitted
            </span>
          </div>
          {report.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">No verification run yet.</div>
          ) : (
            <div className="grid gap-3">
              {report.map((item) => (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm" key={item.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold text-slate-950">{item.exam}</p>
                    <span className={`status-pill ${item.status === "valid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card space-y-3">
          <div>
            <h3 className="font-bold">Question Paper</h3>
            <p className="mt-1 text-sm text-slate-500">Select an exam and check paper integrity.</p>
          </div>
          <select className="input" value={examId} onChange={(e) => setExamId(e.target.value)}>
            {exams.map((exam) => <option key={exam._id} value={exam._id}>{exam.title}</option>)}
          </select>
          <button className="btn-primary w-full" onClick={verifyPaper} disabled={!examId}>Check Paper</button>
          {paperReport ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
              <p>Exam: <span className="font-semibold">{paperReport.examTitle}</span></p>
              <p className="mt-2">Status: <span className={paperReport.status === "valid" ? "text-emerald-700 font-semibold" : "text-rose-700 font-semibold"}>{paperReport.status}</span></p>
              <p className="mt-2">Tampered Blocks: {formatCount(paperReport.tamperedRecords)}</p>
            </div>
          ) : null}
          {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
        </section>
      </div>
    </div>
  );
};

export default IntegrityCheck;
