import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllExams, fetchStudentResults } from "../../services/examService";
import { useAuth } from "../../context/AuthContext";

const formatCount = (value) => Number(value || 0).toLocaleString("en-IN");

const getExamState = (exam) => {
  const now = new Date();
  const start = new Date(exam.startTime);
  const end = new Date(exam.endTime);
  if (now < start) return "upcoming";
  if (now > end) return "ended";
  return "live";
};

const StatLink = ({ label, value, to, note, tone = "default" }) => {
  const tones = {
    default: "border-slate-300/70 bg-white/75 hover:border-cyan-400",
    success: "border-emerald-300 bg-emerald-50/80 hover:border-emerald-400",
    warning: "border-amber-300 bg-amber-50/80 hover:border-amber-400",
    info: "border-cyan-300 bg-cyan-50/80 hover:border-cyan-400"
  };

  return (
    <Link to={to} className={`block rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${tones[tone]}`}>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-950">{formatCount(value)}</p>
      <p className="mt-3 text-xs font-medium text-slate-500">{note}</p>
    </Link>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);

  useEffect(() => {
    Promise.all([fetchAllExams(), fetchStudentResults(user.id)]).then(([examList, resultList]) => {
      setExams(examList);
      setResults(resultList);
    });
  }, [user.id]);

  const liveExams = useMemo(() => exams.filter((exam) => getExamState(exam) === "live"), [exams]);
  const upcomingExams = useMemo(() => exams.filter((exam) => getExamState(exam) === "upcoming"), [exams]);
  const endedExams = useMemo(() => exams.filter((exam) => getExamState(exam) === "ended"), [exams]);
  const validResults = useMemo(() => results.filter((result) => result.integrityStatus === "valid"), [results]);
  const nextExam = useMemo(
    () => [...upcomingExams].sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0],
    [upcomingExams]
  );
  const latestRecord = results[0];

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-300/70 bg-white/75 p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">Student Console</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950">Dashboard</h2>
            <p className="mt-2 text-sm text-slate-600">Track exams, submissions, results, and integrity status.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="btn-primary" to="/student/exams">View Exams</Link>
            <Link className="btn-ghost" to="/student/integrity">Integrity Center</Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatLink label="Total Exams" value={exams.length} to="/student/exams" note="View exam list" tone="info" />
        <StatLink label="Live Exams" value={liveExams.length} to="/student/exams" note="Ready to attempt" tone="success" />
        <StatLink label="Upcoming Exams" value={upcomingExams.length} to="/student/exams" note="Scheduled papers" tone="warning" />
        <StatLink label="Closed Exams" value={endedExams.length} to="/student/results" note="Check submitted records" />
      </div>

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold">Exam Timeline</h3>
              <p className="mt-1 text-sm text-slate-500">Live and upcoming exams appear first.</p>
            </div>
            <Link className="text-sm font-semibold text-cyan-700 hover:text-cyan-900" to="/student/exams">Open exams</Link>
          </div>

          <div className="mt-4 grid gap-3">
            {[...liveExams, ...upcomingExams].slice(0, 3).map((exam) => (
              <Link key={exam._id} to={`/student/exam/${exam._id}`} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-cyan-300 hover:bg-white">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{exam.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{new Date(exam.startTime).toLocaleString()}</p>
                  </div>
                  <span className={getExamState(exam) === "live" ? "status-live" : "status-upcoming"}>
                    {getExamState(exam)}
                  </span>
                </div>
              </Link>
            ))}
            {!liveExams.length && !upcomingExams.length ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600">No live or upcoming exams.</div>
            ) : null}
          </div>
        </div>

        <div className="card space-y-4">
          <div>
            <h3 className="font-bold">Integrity Watch</h3>
            <p className="mt-1 text-sm text-slate-500">Result hash-chain status</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/student/results" className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-cyan-300 hover:bg-white">
              <p className="text-sm text-slate-500">Result records</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{formatCount(results.length)}</p>
            </Link>
            <Link to="/student/integrity" className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 hover:border-emerald-300 hover:bg-white">
              <p className="text-sm text-slate-500">Valid status</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{formatCount(validResults.length)}</p>
            </Link>
          </div>
          {latestRecord ? (
            <Link to="/student/integrity" className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-cyan-300 hover:bg-white">
              <p className="text-sm text-slate-500">Latest integrity record</p>
              <p className="mt-1 font-semibold text-slate-950">{latestRecord.examId?.title}</p>
              <p className="mt-1 font-mono text-xs text-slate-500">{String(latestRecord.currentHash || "").slice(0, 24)}...</p>
            </Link>
          ) : nextExam ? (
            <Link to={`/student/exam/${nextExam._id}`} className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-cyan-300 hover:bg-white">
              <p className="text-sm text-slate-500">Next exam</p>
              <p className="mt-1 font-semibold text-slate-950">{nextExam.title}</p>
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;
