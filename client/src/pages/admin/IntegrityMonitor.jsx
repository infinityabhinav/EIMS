import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllResults, verifyIntegrity } from "../../services/examService";

const formatCount = (value) => Number(value || 0).toLocaleString("en-IN");

const StatusBadge = ({ count }) => {
  const hasIssue = Number(count || 0) > 0;
  return (
    <span className={`status-pill ${hasIssue ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
      {hasIssue ? "Warning" : "Valid"}
    </span>
  );
};

const SummaryCard = ({ title, total, valid, tampered }) => {
  const hasIssue = Number(tampered || 0) > 0;

  return (
    <div className={`rounded-2xl border bg-white/70 p-5 shadow-sm ${hasIssue ? "border-rose-300" : "border-emerald-300"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-slate-950">{title}</p>
          <p className="mt-1 text-sm text-slate-600">{hasIssue ? "Tampered records found" : "No tampering detected"}</p>
        </div>
        <StatusBadge count={tampered} />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-white/80 p-3 text-center">
          <p className="text-xl font-bold">{formatCount(total)}</p>
          <p className="text-xs text-slate-500">Total</p>
        </div>
        <div className="rounded-xl bg-white/80 p-3 text-center">
          <p className="text-xl font-bold text-emerald-700">{formatCount(valid)}</p>
          <p className="text-xs text-slate-500">Valid</p>
        </div>
        <div className="rounded-xl bg-white/80 p-3 text-center">
          <p className={`text-xl font-bold ${hasIssue ? "text-rose-700" : "text-slate-700"}`}>{formatCount(tampered)}</p>
          <p className="text-xs text-slate-500">Tampered</p>
        </div>
      </div>
    </div>
  );
};

const IntegrityMonitor = () => {
  const [report, setReport] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    run();
  }, []);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const [data, resultList] = await Promise.all([verifyIntegrity(), fetchAllResults()]);
      setReport(data);
      setResults(resultList);
    } catch (err) {
      setError(err.response?.data?.message || "Network Error: backend is not reachable.");
    } finally {
      setLoading(false);
    }
  };

  const tamperedPapers = useMemo(() => report?.questionIntegrity?.tamperedPapers || [], [report]);
  const tamperedResults = useMemo(
    () => [...(report?.tamperedDetails || [])].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)),
    [report]
  );
  const resultTampered = report?.tamperedRecords ?? 0;
  const questionTampered = report?.questionIntegrity?.tamperedRecords ?? 0;
  const hasAnyIssue = Number(resultTampered) + Number(questionTampered) > 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Integrity Monitor</h2>
            <p className="mt-1 text-sm text-slate-500">Verify result records and question paper records.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={run} disabled={loading}>
              {loading ? "Verifying..." : "Run Verification"}
            </button>
            <Link className="btn-ghost" to="/admin/question-papers">View Papers</Link>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <div className={`rounded-2xl border bg-white/70 p-4 shadow-sm ${hasAnyIssue ? "border-rose-300" : "border-emerald-300"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-950">
              {hasAnyIssue ? "Integrity warning found" : "All checked records are valid"}
            </p>
            <p className={`mt-1 text-sm ${hasAnyIssue ? "text-rose-700" : "text-emerald-700"}`}>
              Results: {formatCount(resultTampered)} tampered | Questions: {formatCount(questionTampered)} tampered
            </p>
          </div>
          <StatusBadge count={hasAnyIssue ? 1 : 0} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SummaryCard
          title="Result Integrity"
          total={report?.totalRecords ?? 0}
          valid={report?.validRecords ?? 0}
          tampered={resultTampered}
        />
        <SummaryCard
          title="Question Paper Integrity"
          total={report?.questionIntegrity?.totalRecords ?? 0}
          valid={report?.questionIntegrity?.validRecords ?? 0}
          tampered={questionTampered}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Tampered Results</h3>
              <p className="mt-1 text-sm text-slate-500">Student and paper names for failed result verification.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {formatCount(tamperedResults.length)} result(s)
            </span>
          </div>

          {tamperedResults.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">
              No tampered result records detected.
            </div>
          ) : (
            <div className="grid gap-3">
              {tamperedResults.map((item) => (
                <div
                  key={item.resultId}
                  className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm md:grid-cols-[1fr_auto]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-950">{item.studentName}</p>
                      <span className="status-pill bg-rose-100 text-rose-700">Tampered</span>
                    </div>
                    <p className="mt-1 text-slate-600">{item.examTitle}</p>
                    {item.studentEmail ? <p className="mt-1 text-xs text-slate-500">{item.studentEmail}</p> : null}
                  </div>
                  <div className="text-left md:text-right">
                    <p className="font-semibold text-rose-700">Marks: {formatCount(item.marks)}</p>
                    <p className="mt-1 font-mono text-xs text-slate-500">{String(item.currentHash || "").slice(0, 16)}...</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Tampered Question Papers</h3>
              <p className="mt-1 text-sm text-slate-500">Latest paper tampering appears first.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {formatCount(tamperedPapers.length)} paper(s)
            </span>
          </div>
          {tamperedPapers.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">No tampered papers detected.</p>
          ) : (
            <div className="space-y-3">
              {tamperedPapers.map((paper) => (
                <Link
                  key={paper.examId}
                  to="/admin/question-papers"
                  className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm hover:border-teal-300 hover:bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-semibold text-slate-950">{paper.title}</span>
                      <span className="block text-rose-700">{formatCount(paper.tamperedQuestions)} tampered question(s)</span>
                    </div>
                    <span className="status-pill bg-rose-100 text-rose-700">Tampered</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">Result Records</h3>
            <p className="mt-1 text-sm text-slate-500">All submitted results with integrity state.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {formatCount(results.length)} records
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {results.map((result) => (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm" key={result._id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-950">{result.studentId?.name}</p>
                  <p className="mt-1 text-slate-500">{result.examId?.title}</p>
                </div>
                <span className={`status-pill ${result.integrityStatus === "valid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                  {result.integrityStatus}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">Marks: {formatCount(result.marks)}</p>
                <p className="font-mono text-xs text-slate-500">{String(result.currentHash || "").slice(0, 18)}...</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default IntegrityMonitor;
