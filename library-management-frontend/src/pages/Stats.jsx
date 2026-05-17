import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Stats() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    setBorrows(JSON.parse(localStorage.getItem("myBorrows") || "[]"));
    setProgress(JSON.parse(localStorage.getItem("readingProgress") || "{}"));
  }, []);

  const returned = borrows.filter(b => b.returned);
  const active = borrows.filter(b => !b.returned);
  const overdue = active.filter(b => new Date(b.dueDate) < new Date());

  const genreCounts = borrows.reduce((acc, b) => {
    const genre = b.bookGenre || "Unknown";
    acc[genre] = (acc[genre] || 0) + 1;
    return acc;
  }, {});
  const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0];

  const monthCounts = borrows.reduce((acc, b) => {
    const month = b.borrowedAt?.slice(0, 7) || "Unknown";
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const months = Object.entries(monthCounts).sort().slice(-6);
  const maxMonth = Math.max(...months.map(m => m[1]), 1);

  return (
    <div className="books-page">
      <div className="books-header">
        <h1>📊 My Reading Stats</h1>
        <p>Your personal library journey, {user?.name?.split(" ")[0]}</p>
      </div>

      <div className="stats-cards">
        {[
          { icon: "📚", label: "Total Borrowed", value: borrows.length, color: "#4f8ef7" },
          { icon: "✅", label: "Books Returned", value: returned.length, color: "#4fcf8e" },
          { icon: "📖", label: "Currently Reading", value: active.length, color: "#f7a94f" },
          { icon: "⚠️", label: "Overdue", value: overdue.length, color: "#f74f6e" },
        ].map(s => (
          <div key={s.label} className="admin-stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <span className="admin-stat-icon">{s.icon}</span>
            <span className="admin-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="admin-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {topGenre && (
        <div className="stats-highlight">
          <span>🏆</span>
          <div>
            <p>Favourite genre</p>
            <strong>{topGenre[0]}</strong>
            <span> — {topGenre[1]} book{topGenre[1] !== 1 ? "s" : ""} borrowed</span>
          </div>
        </div>
      )}

      {months.length > 0 && (
        <div className="stats-section">
          <h2>Books borrowed per month</h2>
          <div className="month-chart">
            {months.map(([month, count]) => (
              <div key={month} className="month-bar-wrap">
                <div className="month-bar-track">
                  <div className="month-bar-fill" style={{ height: `${(count / maxMonth) * 100}%` }} />
                </div>
                <span className="month-label">{count}</span>
                <span className="month-name">{month.slice(5)}/{month.slice(2, 4)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {borrows.length === 0 && (
        <div className="empty-state">
          <span>📈</span>
          <h3>No reading data yet</h3>
          <p>Borrow your first book to start tracking your stats.</p>
          <Link to="/books"><button style={{ marginTop: "1rem" }}>Browse Books</button></Link>
        </div>
      )}
    </div>
  );
}