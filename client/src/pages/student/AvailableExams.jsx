import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllExams } from "../../services/examService";

const getExamState = (exam) => {
  const now = new Date();
  const start = new Date(exam.startTime);
  const end = new Date(exam.endTime);
  if (now < start) return "upcoming";
  if (now > end) return "ended";
  return "live";
};

const AvailableExams = () => {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    fetchAllExams().then(setExams);
  }, []);

  const orderedExams = useMemo(() => {
    const weight = { live: 0, upcoming: 1, ended: 2 };
    return [...exams].sort((a, b) => weight[getExamState(a)] - weight[getExamState(b)] || new Date(a.startTime) - new Date(b.startTime));
  }, [exams]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="page-title">Available Exams</h2>
          <p className="mt-1 text-sm text-slate-500">Live exams are shown first.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-600 shadow-sm">{exams.length} exams</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {orderedExams.map((exam) => {
          const state = getExamState(exam);
          return (
            <div className="card" key={exam._id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-950">{exam.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{exam.description || "No description added."}</p>
                </div>
                {state === "live" && <span className="status-live">Live</span>}
                {state === "upcoming" && <span className="status-upcoming">Upcoming</span>}
                {state === "ended" && <span className="status-ended">Ended</span>}
              </div>
              <div className="mt-4 grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm">
                <p><span className="text-slate-500">Duration:</span> {exam.duration} minutes</p>
                <p><span className="text-slate-500">Start:</span> {new Date(exam.startTime).toLocaleString()}</p>
                <p><span className="text-slate-500">End:</span> {new Date(exam.endTime).toLocaleString()}</p>
              </div>
              {state === "ended" ? (
                <button className="btn-ghost mt-4 cursor-not-allowed opacity-70" disabled>Exam Closed</button>
              ) : (
                <Link className="btn-primary mt-4 inline-block" to={`/student/exam/${exam._id}`}>
                  {state === "live" ? "Take Exam" : "Open Details"}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AvailableExams;
