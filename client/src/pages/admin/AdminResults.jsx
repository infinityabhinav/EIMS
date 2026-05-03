import { useEffect, useState } from "react";
import { fetchAllResults } from "../../services/examService";

const AdminResults = () => {
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetchAllResults().then(setResults);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="page-title">Results</h2>
          <p className="mt-1 text-sm text-slate-500">Submitted exam results and hash status.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-600 shadow-sm">
          {results.length} records
        </span>
      </div>

      <div className="grid gap-3">
        {results.map((result) => (
          <div className="card grid gap-3 md:grid-cols-[1fr_auto]" key={result._id}>
            <div>
              <p className="font-bold text-slate-950">{result.studentId?.name} - {result.examId?.title}</p>
              <p className="mt-1 text-sm text-slate-500">{result.studentId?.email || "No email"}</p>
              <p className="mt-3 font-mono text-xs text-slate-500">Hash: {result.currentHash.slice(0, 24)}...</p>
            </div>
            <div className="flex items-start gap-3 md:flex-col md:items-end">
              <p className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">Marks: {result.marks}</p>
              <span className={`status-pill ${result.integrityStatus === "valid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                {result.integrityStatus}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminResults;
