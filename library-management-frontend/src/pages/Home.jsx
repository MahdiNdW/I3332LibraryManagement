import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const STATS = [
  { label: "Books in Collection", value: "12,400+" },
  { label: "Active Members", value: "3,800+" },
  { label: "Books Borrowed Monthly", value: "950+" },
  { label: "Genres Available", value: "60+" },
];

const FEATURES = [
  { icon: "🔍", title: "Smart Catalog Search", desc: "Find any book instantly by title, author, genre, or ISBN across our entire collection." },
  { icon: "📖", title: "Instant Borrow & Return", desc: "Borrow books online in one click. Track due dates and return status from your dashboard." },
  { icon: "📋", title: "Personal Loan History", desc: "View your complete borrowing history, current loans, and upcoming due dates at a glance." },
  { icon: "🔔", title: "Due Date Reminders", desc: "Never pay a late fee again. Get timely reminders before your books are due." },
];

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">Public City Library</span>
          <h1 className="hero-title">Your City's <br /><span className="hero-highlight">Literary Hub</span></h1>
          <p className="hero-subtitle">Explore thousands of books, borrow instantly, and manage your reading life — all from one place.</p>
          <div className="hero-cta">
            <Link to="/books" className="btn-hero-primary">Browse Collection</Link>
            {!user && <Link to="/register" className="btn-hero-outline">Create Account</Link>}
          </div>
        </div>
        <div className="hero-visual">
          <div className="book-stack">
            {["#4f8ef7","#f7a94f","#4fcf8e","#c97ef7","#f74f6e"].map((c, i) => (
              <div key={i} className="stacked-book" style={{ background: c, transform: `rotate(${(i - 2) * 4}deg) translateY(${i * -6}px)` }} />
            ))}
            <div className="book-glow" />
          </div>
        </div>
      </section>

      <section className="stats-bar">
        {STATS.map((s) => (
          <div key={s.label} className="stat-item">
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      <section className="features">
        <h2 className="section-title">Everything you need</h2>
        <p className="section-subtitle">A modern library experience built for the community</p>
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to start reading?</h2>
        <p>Join thousands of members accessing our collection every day.</p>
        <Link to={user ? "/books" : "/register"} className="btn-hero-primary">
          {user ? "Go to Library" : "Join for Free"}
        </Link>
      </section>
    </div>
  );
}