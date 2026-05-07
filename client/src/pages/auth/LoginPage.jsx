import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../services/authService";
import AuthLayout from "./AuthLayout";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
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
      const data = await loginUser(form);
      login(data);
      navigate(getHome(data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <AuthLayout mode="login">
      <form className="auth-card w-full max-w-md space-y-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-sm font-bold uppercase text-teal-700">Welcome back</p>
          <h2 className="mt-2 text-3xl font-black text-slate-950">Login to your account</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Continue to your dashboard to manage exams, verify integrity, and review activity.
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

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
            placeholder="Enter your password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <button className="btn-primary w-full py-3" type="submit">
          Login
        </button>

        <p className="text-center text-sm text-slate-600">
          New to IntegrityChain?{" "}
          <Link className="font-black text-brand hover:text-teal-900" to="/register">
            Create account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
