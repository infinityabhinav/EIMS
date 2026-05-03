import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AppShell = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";
  const shellClass = isAdmin ? "admin-shell" : "student-shell";
  const links = user?.role === "admin"
    ? [
        ["/admin/dashboard", "Dashboard"],
        ["/admin/create-exam", "Create Exam"],
        ["/admin/add-questions", "Add Questions"],
        ["/admin/question-papers", "View Papers"],
        ["/admin/students", "Students"],
        ["/admin/integrity", "Integrity"],
        ["/admin/logs", "Logs"]
      ]
    : [
        ["/student/dashboard", "Dashboard"],
        ["/student/exams", "Exams"],
        ["/student/results", "Results"],
        ["/student/integrity", "Integrity Center"]
      ];

  return (
    <div className={`min-h-screen grid grid-cols-1 md:grid-cols-[250px_1fr] ${shellClass}`}>
      <aside className="app-sidebar border-r border-slate-700/70 bg-slate-800 p-4 text-white">
        {!isAdmin ? (
          <div className="mb-5 rounded-2xl border border-white/10 bg-white/8 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-200">Student Portal</p>
            <p className="mt-2 text-lg font-extrabold">EIMS</p>
          </div>
        ) : null}
        <div className="space-y-1.5">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? "bg-teal-400 text-slate-950 shadow-lg shadow-teal-950/20" : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </aside>
      <main>
        <header className="backdrop-blur bg-white/80 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-xs muted capitalize">{String(user?.role || "").replace("_", " ")}</p>
          </div>
          <button className="btn-danger" onClick={logout}>Logout</button>
        </header>
        <section className="container-page">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AppShell;
