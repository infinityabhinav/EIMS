import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAdminDashboard, verifyIntegrity } from "../../services/examService";

const formatCount = (value) => Number(value || 0).toLocaleString("en-IN");

const StatLink = ({ label, value, to, tone = "default" }) => {
  const tones = {
    default: "border-slate-300/70 bg-white/70 hover:border-teal-400/70",
    danger: "border-rose-300/60 bg-rose-50/80 hover:border-rose-400/70",
    success: "border-emerald-300/60 bg-emerald-50/80 hover:border-emerald-400/70"
  };

  return (
    <Link
      to={to}
      className={`group block rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${tones[tone] || tones.default}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{formatCount(value)}</p>
        </div>
        <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition group-hover:bg-teal-100 group-hover:text-teal-800">
          View
        </span>
      </div>
    </Link>
  );
};

const StatusTile = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-300/70 bg-white/55 p-4">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-2 text-2xl font-bold text-slate-950">{formatCount(value)}</p>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [integrity, setIntegrity] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setError("");
      try {
        const [verification, dashboard] = await Promise.all([
          verifyIntegrity(),
          fetchAdminDashboard()
        ]);
        setIntegrity(verification);
        setStats(dashboard);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard.");
        try {
          setStats(await fetchAdminDashboard());
        } catch {
          setStats(null);
        }
      }
    };

    load();
  }, []);

  const resultTampered = integrity?.tamperedRecords ?? stats?.resultTampered ?? 0;
  const questionTampered = integrity?.questionIntegrity?.tamperedRecords ?? stats?.questionTampered ?? 0;
  const totalTampered = Number(resultTampered || 0) + Number(questionTampered || 0);
  const latestTampering = useMemo(() => {
    const resultItems = (integrity?.tamperedDetails || []).map((item) => ({
      type: "Result",
      title: item.examTitle,
      detail: item.studentName,
      count: 1,
      at: item.timestamp
    }));
    const paperItems = (integrity?.questionIntegrity?.tamperedPapers || []).map((paper) => ({
      type: "Question Paper",
      title: paper.title,
      detail: `${formatCount(paper.tamperedQuestions)} tampered question(s)`,
      count: paper.tamperedQuestions,
      at: paper.latestTamperedAt
    }));

    return [...resultItems, ...paperItems].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0))[0];
  }, [integrity]);

  if (!stats) return <div className="card">Loading...</div>;

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-300/70 bg-white/70 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Admin Console</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950">Dashboard</h2>
            <p className="mt-2 text-sm text-slate-600">Manage exams, student access, paper workflow, and integrity alerts.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="btn-primary" to="/admin/create-exam">Create Exam</Link>
            <Link className="btn-ghost" to="/admin/integrity">Integrity Monitor</Link>
          </div>
        </div>
      </div>

      {error ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{error}</p> : null}

      {totalTampered > 0 ? (
        <div className="rounded-2xl border border-rose-300/70 bg-rose-50/90 p-4 text-sm text-rose-800 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">
                Integrity warning found
                <span className="ml-2 font-normal">
                  Results: {formatCount(resultTampered)} tampered | Questions: {formatCount(questionTampered)} tampered
                </span>
              </p>
              {latestTampering ? (
                <p className="mt-2 text-xs text-rose-700">
                  Latest: {latestTampering.type} - {latestTampering.title} ({latestTampering.detail})
                </p>
              ) : null}
            </div>
            <Link className="btn-ghost bg-white" to="/admin/integrity">Review</Link>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatLink label="Students" value={stats.totalStudents} to="/admin/students" />
        <StatLink label="Exams" value={stats.totalExams} to="/admin/question-papers" />
        <StatLink label="Published" value={stats.publishedExams} to="/admin/question-papers" tone="success" />
        <StatLink label="Alerts" value={totalTampered} to="/admin/integrity" tone={totalTampered ? "danger" : "success"} />
      </div>

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Exam Status</h3>
              <p className="mt-1 text-sm text-slate-500">Current schedule distribution.</p>
            </div>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-900" to="/admin/question-papers">Open papers</Link>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <StatusTile label="Live" value={stats.liveExams} />
            <StatusTile label="Upcoming" value={stats.upcomingExams} />
            <StatusTile label="Ended" value={stats.endedExams} />
          </div>
        </div>

        <div className="card space-y-3">
          <h3 className="font-bold">Paper Workflow</h3>
          <Link className="block rounded-xl border border-slate-300 bg-white/55 px-4 py-3 text-sm font-medium hover:border-teal-400" to="/admin/add-questions">
            Add Questions
          </Link>
          <Link className="block rounded-xl border border-slate-300 bg-white/55 px-4 py-3 text-sm font-medium hover:border-teal-400" to="/admin/question-papers">
            View Papers
          </Link>
          <Link className="block rounded-xl border border-slate-300 bg-white/55 px-4 py-3 text-sm font-medium hover:border-teal-400" to="/admin/logs">
            Audit Logs
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
