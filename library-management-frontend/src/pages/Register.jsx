import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.name || !form.email || !form.password || !form.confirm) return "All fields are required.";
    if (form.password.length < 8) return "Password must be at least 8 characters.";
    if (form.password !== form.confirm) return "Passwords do not match.";
    if (!/\S+@\S+\.\S+/.test(form.email)) return "Enter a valid email address.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    const result = await register({ name: form.name, email: form.email, password: form.password });
    if (result.success) navigate("/books");
    else setError(result.message);
  };

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthLabel = ["", "Weak", "Fair", "Strong"];
  const strengthColor = ["", "#f74f6e", "#f7a94f", "#4fcf8e"];

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">📚</span>
          <h1>Create account</h1>
          <p>Join the CityLib community today</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" value={form.name} onChange={handle} placeholder="Jane Doe" autoComplete="name" />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="pass-wrap">
              <input id="password" name="password" type={showPass ? "text" : "password"} value={form.password} onChange={handle} placeholder="Min. 8 characters" autoComplete="new-password" />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>{showPass ? "Hide" : "Show"}</button>
            </div>
            {form.password && (
              <div className="strength-bar">
                <div className="strength-track">
                  {[1,2,3].map(i => <div key={i} className="strength-segment" style={{ background: i <= strength ? strengthColor[strength] : "#2a2a3a" }} />)}
                </div>
                <span style={{ color: strengthColor[strength], fontSize: "12px" }}>{strengthLabel[strength]}</span>
              </div>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" name="confirm" type={showPass ? "text" : "password"} value={form.confirm} onChange={handle} placeholder="Repeat password" autoComplete="new-password" />
          </div>
          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
      <div className="auth-sidebar">
        <blockquote>"Not all those who wander are lost."</blockquote>
        <cite>— J.R.R. Tolkien</cite>
      </div>
    </div>
  );
}