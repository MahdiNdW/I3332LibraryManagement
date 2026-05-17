import { useState, useEffect } from "react";
import { borrowApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function MyBorrows() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(null);
  const [tab, setTab] = useState("active");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await borrowApi.myBorrows();
        setBorrows(data);
      } catch {
        // Fall back to localStorage
        const saved = JSON.parse(localStorage.getItem("myBorrows") || "[]");
        // Mark overdue
        const today = new Date();
        const updated = saved.map(b => ({
          ...b,
          overdue: !b.returned && new Date(b.dueDate) < today,
        }));
        setBorrows(updated);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleReturn = async (borrowId) => {
    setReturning(borrowId);
    try {
      await borrowApi.returnBook(borrowId);
    } catch {
      // mock mode
    } finally {
      const today = new Date().toISOString().split("T")[0];
      setBorrows(prev => prev.map(b =>
        b.id === borrowId ? { ...b, returned: true, returnedAt: today } : b
      ));
      // Update localStorage too
      const saved = JSON.parse(localStorage.getItem("myBorrows") || "[]");
      const updated = saved.map(b =>
        b.id === borrowId ? { ...b, returned: true, returnedAt: today } : b
      );
      localStorage.setItem("myBorrows", JSON.stringify(updated));
      setReturning(null);
    }
  };

  const daysUntilDue = (dueDate) => {
    const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const active = borrows.filter(b => !b.returned);
  const history = borrows.filter(b => b.returned);
  const overdue = active.filter(b => b.overdue);
  const displayed = tab === "active" ? active : history;

  return (
    <div className="borrows-page">
      <div className="borrows-header">
        <div>
          <h1>My Loans</h1>
          <p>Manage your borrowed books{user?.name ? `, ${user.name.split(" ")[0]}` : ""}</p>
        </div>
        <div className="borrow-stats">
          <div className="bstat">
            <span className="bstat-num">{active.length}</span>
            <span className="bstat-label">Active</span>
          </div>
          <div className="bstat overdue">
            <span className="bstat-num">{overdue.length}</span>
            <span className="bstat-label">Overdue</span>
          </div>
          <div className="bstat">
            <span className="bstat-num">{history.length}</span>
            <span className="bstat-label">Returned</span>
          </div>
        </div>
      </div>

      {overdue.length > 0 && (
        <div className="overdue-banner">
          ⚠️ You have {overdue.length} overdue book{overdue.length > 1 ? "s" : ""}. Please return them as soon as possible.
        </div>
      )}

      <div className="borrow-tabs">
        <button
          className={`borrow-tab ${tab === "active" ? "active" : ""}`}
          onClick={() => setTab("active")}
        >
          Active Loans <span className="tab-count">{active.length}</span>
        </button>
        <button
          className={`borrow-tab ${tab === "history" ? "active" : ""}`}
          onClick={() => setTab("history")}
        >
          History <span className="tab-count">{history.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="loading-grid">
          {[...Array(3)].map((_, i) => <div key={i} className="book-skeleton" />)}
        </div>
      ) : displayed.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <h3>{tab === "active" ? "No active loans" : "No borrowing history"}</h3>
          <p>
            {tab === "active"
              ? "Visit the catalog to borrow your first book."
              : "Books you return will appear here."}
          </p>
          {tab === "active" && (
            <Link to="/books" style={{ marginTop: "1rem", display: "inline-block" }}>
              <button>Browse Books</button>
            </Link>
          )}
        </div>
      ) : (
        <div className="borrow-list">
          {displayed.map(b => {
            const days = !b.returned ? daysUntilDue(b.dueDate) : null;
            const isOverdue = !b.returned && days !== null && days < 0;

            return (
              <div key={b.id} className={`borrow-item ${isOverdue ? "overdue" : ""}`}>
                <div className="borrow-book-info">
                  <div className="borrow-book-icon">📖</div>
                  <div>
                    <h3>{b.bookTitle}</h3>
                    <p className="borrow-author">by {b.bookAuthor}</p>
                  </div>
                </div>

                <div className="borrow-dates">
                  <span>Borrowed: <strong>{b.borrowedAt}</strong></span>
                  {b.returned ? (
                    <span>Returned: <strong>{b.returnedAt}</strong></span>
                  ) : (
                    <>
                      <span className={isOverdue ? "text-overdue" : days <= 3 ? "text-warning" : ""}>
                        Return by: <strong>{b.dueDate}</strong>
                      </span>
                      <span className={`due-countdown ${isOverdue ? "text-overdue" : days <= 3 ? "text-warning" : "text-ok"}`}>
                        {isOverdue
                          ? `⚠️ ${Math.abs(days)} day${Math.abs(days) !== 1 ? "s" : ""} overdue`
                          : days === 0
                          ? "⏰ Due today!"
                          : `✅ ${days} day${days !== 1 ? "s" : ""} remaining`}
                      </span>
                    </>
                  )}
                </div>

                <div className="borrow-action">
                  {b.returned ? (
                    <span className="badge-returned">✓ Returned</span>
                  ) : (
                    <button
                      className="btn-return"
                      onClick={() => handleReturn(b.id)}
                      disabled={returning === b.id}
                    >
                      {returning === b.id ? "Returning…" : "Return Book"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}