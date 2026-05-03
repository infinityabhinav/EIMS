import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { fetchStudentResults } from "../../services/examService";

const formatCount = (value) => Number(value || 0).toLocaleString("en-IN");

const StudentResults = () => {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const location = useLocation();

  useEffect(() => {
    fetchStudentResults(user.id).then(setResults);
  }, [user.id]);

  const validCount = useMemo(() => results.filter((result) => result.integrityStatus === "valid").length, [results]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="page-title">My Results</h2>
          <p className="mt-1 text-sm text-slate-500">Submitted exams and integrity status.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-600 shadow-sm">
          {formatCount(validCount)} valid / {formatCount(results.length)} total
        </span>
      </div>

      {location.state?.message ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          {location.state.message}
        </div>
      ) : null}

      <div className="grid gap-3">
        {results.map((result) => (
          <div className="card grid gap-3 md:grid-cols-[1fr_auto]" key={result._id}>
            <div>
              <p className="font-bold text-slate-950">{result.examId?.title}</p>
              <p className="mt-1 text-sm text-slate-500">{new Date(result.timestamp).toLocaleString()}</p>
              <p className="mt-3 font-mono text-xs text-slate-500">Hash: {String(result.currentHash || "").slice(0, 24)}...</p>
            </div>
            <div className="flex items-start gap-3 md:flex-col md:items-end">
              <p className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">Marks: {formatCount(result.marks)}</p>
              <span className={`status-pill ${result.integrityStatus === "valid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                {result.integrityStatus}
              </span>
            </div>
          </div>
        ))}
        {!results.length ? <div className="card text-sm text-slate-600">No submitted results yet.</div> : null}
      </div>
    </div>
  );
};

export default StudentResults;
