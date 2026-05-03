import { useEffect, useState } from "react";
import { fetchLogs } from "../../services/examService";

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs().then(setLogs);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="page-title">Activity Logs</h2>
          <p className="mt-1 text-sm text-slate-500">Recent admin and student activity.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-600 shadow-sm">
          {logs.length} entries
        </span>
      </div>

      <div className="card overflow-auto p-0">
        <table className="table-modern">
          <thead>
            <tr><th>Time</th><th>User</th><th>Action</th><th>Status</th><th>IP</th></tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id}>
                <td className="whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                <td>{log.userId?.email || "anonymous"}</td>
                <td>{log.action}</td>
                <td>
                  <span className={`status-pill ${log.status === "success" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                    {log.status}
                  </span>
                </td>
                <td className="font-mono text-xs">{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityLogs;
