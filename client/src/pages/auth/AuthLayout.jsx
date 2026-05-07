import { Link } from "react-router-dom";

const highlights = [
  { label: "Tamper-aware papers", value: "Hash verified" },
  { label: "Role-based access", value: "Admin + student" },
  { label: "Exam activity trail", value: "Auditable logs" }
];

const AuthLayout = ({ children, mode }) => {
  const isLogin = mode === "login";

  return (
    <main className="auth-page min-h-screen px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-7xl flex-col">
        <nav className="flex items-center justify-between gap-4 rounded-lg border border-white/70 bg-white/75 px-4 py-3 shadow-sm backdrop-blur md:px-5">
          <Link to="/login" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-950 text-sm font-black text-white shadow-lg shadow-slate-950/15">
              IC
            </span>
            <span>
              <span className="block text-base font-black leading-tight">IntegrityChain</span>
              <span className="block text-xs font-semibold text-slate-500">Exam Integrity Management</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1">
            <Link
              to="/login"
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                isLogin ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                !isLogin ? "bg-slate-950 text-white shadow-sm" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Register
            </Link>
          </div>
        </nav>

        <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-10">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-bold text-teal-800">
              Secure exam workflows from paper creation to results
            </div>
            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-normal text-slate-950 sm:text-5xl lg:text-6xl">
              IntegrityChain
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              A modern exam integrity platform for creating exams, protecting question papers,
              monitoring student activity, verifying content hashes, and keeping every important
              academic action traceable.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {highlights.map((item) => (
                <div key={item.label} className="rounded-lg border border-white/80 bg-white/70 p-4 shadow-sm backdrop-blur">
                  <p className="text-xs font-bold uppercase text-slate-500">{item.label}</p>
                  <p className="mt-2 text-base font-black text-slate-950">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-slate-950 p-4 shadow-2xl shadow-slate-950/20">
              <div className="grid gap-3 sm:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-lg bg-white/10 p-4 text-white">
                  <p className="text-sm font-bold text-teal-200">Live integrity status</p>
                  <p className="mt-4 text-4xl font-black">98.7%</p>
                  <p className="mt-2 text-sm text-slate-300">Question-paper match confidence</p>
                </div>
                <div className="space-y-3 rounded-lg bg-white p-4">
                  {["Exam created", "Hash sealed", "Student verified"].map((event, index) => (
                    <div key={event} className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-100 text-sm font-black text-teal-800">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-950">{event}</p>
                        <div className="mt-1 h-2 rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-teal-500" style={{ width: `${88 - index * 14}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="w-full justify-self-center lg:justify-self-end">{children}</div>
        </section>
      </div>
    </main>
  );
};

export default AuthLayout;
