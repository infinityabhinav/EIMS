import { useEffect, useState } from "react";
import { fetchAllExams, fetchQuestionPaperIntegrity } from "../../services/examService";

const QuestionPaperIntegrity = () => {
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState("");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAllExams().then((items) => {
      setExams(items);
      if (items[0]) setExamId(items[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!examId) return;
    setError("");
    fetchQuestionPaperIntegrity(examId)
      .then(setReport)
      .catch((err) => setError(err.response?.data?.message || "Could not fetch question paper integrity"));
  }, [examId]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Question Paper Integrity</h2>
      <div className="card space-y-3 max-w-2xl">
        <select className="input" value={examId} onChange={(e) => setExamId(e.target.value)}>
          {exams.map((e) => (
            <option key={e._id} value={e._id}>
              {e.title}
            </option>
          ))}
        </select>
        {report ? (
          <div className="text-sm space-y-1">
            <p>Exam: <span className="font-medium">{report.examTitle}</span></p>
            <p>Status: <span className={report.status === "valid" ? "text-emerald-700 font-semibold" : "text-red-600 font-semibold"}>{report.status}</span></p>
            <p>Total Question Blocks: {report.totalRecords}</p>
            <p>Tampered Blocks: {report.tamperedRecords}</p>
          </div>
        ) : null}
        {error ? <p className="text-red-600 text-sm">{error}</p> : null}
      </div>
    </div>
  );
};

export default QuestionPaperIntegrity;
