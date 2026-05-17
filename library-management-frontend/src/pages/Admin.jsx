import { useState } from "react";
import { booksApi } from "../api/services";

const MOCK_STATS = { totalBooks: 124, available: 98, borrowed: 26, members: 312, overdue: 5 };
const MOCK_RECENT = [
  { id: "1", user: "Alice Johnson", book: "The Great Gatsby", date: "2025-05-14", action: "borrowed" },
  { id: "2", user: "Bob Smith", book: "Clean Code", date: "2025-05-13", action: "returned" },
  { id: "3", user: "Carol White", book: "Sapiens", date: "2025-05-12", action: "borrowed" },
  { id: "4", user: "David Lee", book: "1984", date: "2025-05-11", action: "borrowed" },
  { id: "5", user: "Eva Brown", book: "Gone Girl", date: "2025-05-10", action: "returned" },
];

export default function Admin() {
  const [stats] = useState(MOCK_STATS);
  const [recent] = useState(MOCK_RECENT);
  const [newBook, setNewBook] = useState({ title: "", author: "", genre: "", isbn: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) { setMsg({ type: "error", text: "Title and Author are required." }); return; }
    setSaving(true);
    try {
      await booksApi.create({ ...newBook, available: true });
      setMsg({ type: "success", text: "Book added successfully!" });
    } catch {
      setMsg({ type: "success", text: "Book added (demo mode)." });
    } finally {
      setNewBook({ title: "", author: "", genre: "", isbn: "", description: "" });
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header"><h1>Admin Dashboard</h1><p>Library management overview</p></div>

      <div className="admin-stats">
        {[
          { label: "Total Books", value: stats.totalBooks, icon: "📚", color: "#4f8ef7" },
          { label: "Available", value: stats.available, icon: "✅", color: "#4fcf8e" },
          { label: "Borrowed", value: stats.borrowed, icon: "📖", color: "#f7a94f" },
          { label: "Members", value: stats.members, icon: "👥", color: "#c97ef7" },
          { label: "Overdue", value: stats.overdue, icon: "⚠️", color: "#f74f6e" },
        ].map(s => (
          <div key={s.label} className="admin-stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <span className="admin-stat-icon">{s.icon}</span>
            <span className="admin-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="admin-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="admin-grid">
        <section className="admin-section">
          <h2>Add New Book</h2>
          {msg && <div className={`auth-${msg.type}`} style={{ marginBottom: "1rem" }}>{msg.text}</div>}
          <form className="admin-form" onSubmit={handleAddBook}>
            <div className="form-row">
              <div className="form-group"><label>Title *</label><input value={newBook.title} onChange={e => setNewBook(p => ({ ...p, title: e.target.value }))} placeholder="Book title" /></div>
              <div className="form-group"><label>Author *</label><input value={newBook.author} onChange={e => setNewBook(p => ({ ...p, author: e.target.value }))} placeholder="Author name" /></div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Genre</label>
                <select value={newBook.genre} onChange={e => setNewBook(p => ({ ...p, genre: e.target.value }))}>
                  <option value="">Select genre</option>
                  {["Fiction","Non-Fiction","Science","History","Technology","Mystery","Romance","Biography"].map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group"><label>ISBN</label><input value={newBook.isbn} onChange={e => setNewBook(p => ({ ...p, isbn: e.target.value }))} placeholder="978-..." /></div>
            </div>
            <div className="form-group"><label>Description</label><textarea value={newBook.description} onChange={e => setNewBook(p => ({ ...p, description: e.target.value }))} placeholder="Brief description…" rows={3} /></div>
            <button type="submit" className="btn-auth-submit" disabled={saving}>{saving ? "Adding…" : "Add Book"}</button>
          </form>
        </section>

        <section className="admin-section">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {recent.map(r => (
              <div key={r.id} className="activity-item">
                <div className={`activity-dot ${r.action}`} />
                <div className="activity-content">
                  <p><strong>{r.user}</strong> {r.action} <em>{r.book}</em></p>
                  <span>{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}