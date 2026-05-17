import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/books";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("All fields are required."); return; }
    const result = await login(form);
    if (result.success) navigate(from, { replace: true });
    else setError(result.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">📚</span>
          <h1>Welcome back</h1>
          <p>Sign in to your CityLib account</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="pass-wrap">
              <input id="password" name="password" type={showPass ? "text" : "password"} value={form.password} onChange={handle} placeholder="Your password" autoComplete="current-password" />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>{showPass ? "Hide" : "Show"}</button>
            </div>
          </div>
          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></p>
      </div>
      <div className="auth-sidebar">
        <blockquote>"A reader lives a thousand lives before he dies."</blockquote>
        <cite>— George R.R. Martin</cite>
      </div>
    </div>
  );
}