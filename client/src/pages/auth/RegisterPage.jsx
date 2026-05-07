import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { registerUser } from "../../services/authService";
import AuthLayout from "./AuthLayout";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const getHome = (role) => {
    if (role === "admin") return "/admin/dashboard";
    return "/student/dashboard";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await registerUser(form);
      login(data);
      navigate(getHome(data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <AuthLayout mode="register">
      <form className="auth-card w-full max-w-md space-y-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-sm font-bold uppercase text-teal-700">Start protected</p>
          <h2 className="mt-2 text-3xl font-black text-slate-950">Create your account</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Join as a student or admin and keep every exam workflow accountable from day one.
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Full name</span>
          <input
            className="input mt-2"
            placeholder="Your name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Email address</span>
          <input
            className="input mt-2"
            type="email"
            placeholder="you@example.com"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Password</span>
          <input
            className="input mt-2"
            type="password"
            placeholder="Create a password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Account type</span>
          <select
            className="input mt-2"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <button className="btn-primary w-full py-3" type="submit">
          Create account
        </button>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="font-black text-brand hover:text-teal-900" to="/login">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
