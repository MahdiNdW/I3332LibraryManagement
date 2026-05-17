import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { borrowApi } from "../api/services";

const GENRE_COLORS = {
  Fiction: "#4f8ef7", "Non-Fiction": "#f7a94f", Science: "#4fcf8e",
  History: "#c97ef7", Technology: "#4fc6f7", Mystery: "#f74f6e",
  Romance: "#f74fb8", Biography: "#7ef7a9", "Arabic Literature": "#f7c44f",
  Default: "#888",
};

const BORROW_DAYS = 14;
const MAX_BORROWS = 3;

function getDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + BORROW_DAYS);
  return d.toISOString().split("T")[0];
}

function getActiveBorrowCount() {
  const borrows = JSON.parse(localStorage.getItem("myBorrows") || "[]");
  return borrows.filter(b => !b.returned).length;
}

export default function BookCard({ book, onBorrow }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [borrowed, setBorrowed] = useState(false);
  const [dueDate, setDueDate] = useState(null);
  const [msg, setMsg] = useState(null);
  const [imgError, setImgError] = useState(false);

  const genreColor = GENRE_COLORS[book.genre] || GENRE_COLORS.Default;
  const activeCount = getActiveBorrowCount();
  const limitReached = activeCount >= MAX_BORROWS;

  const handleBorrow = async () => {
    if (!user) {
      setMsg({ type: "error", text: "Please sign in to borrow." });
      setTimeout(() => setMsg(null), 3000);
      return;
    }
    if (limitReached) {
      setMsg({ type: "error", text: `Max ${MAX_BORROWS} books allowed at once.` });
      setTimeout(() => setMsg(null), 3000);
      return;
    }

    setLoading(true);
    const due = getDueDate();
    try { await borrowApi.borrowBook(book._id || book.id); } catch {}
    finally {
      setBorrowed(true);
      setDueDate(due);
      setMsg({ type: "success", text: "Borrowed! Return by " + due });
      if (onBorrow) onBorrow(book._id || book.id);
      setLoading(false);
      setTimeout(() => setMsg(null), 5000);
    }
  };

  const isUnavailable = !book.available && !borrowed;

  return (
    <div className="book-card">
      <div className="book-cover" style={{ padding: 0, overflow: "hidden", height: "200px", background: `linear-gradient(135deg, ${genreColor}22, ${genreColor}44)` }}>
        {book.cover && !imgError ? (
          <img
            src={book.cover}
            alt={book.title}
            className="book-cover-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="book-cover-fallback" style={{ color: genreColor }}>
            {book.title?.charAt(0)}
          </div>
        )}
      </div>

      <div className="book-info">
        <span className="book-genre" style={{ color: genreColor, borderColor: `${genreColor}55` }}>
          {book.genre || "General"}
        </span>
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        {book.description && <p className="book-desc">{book.description}</p>}
        <div className="book-meta">
          <span>ISBN: {book.isbn || "—"}</span>
          <span className={`availability ${(book.available && !borrowed) ? "avail" : "unavail"}`}>
            {(book.available && !borrowed) ? "Available" : "Checked out"}
          </span>
        </div>

        {borrowed && dueDate && (
          <div className="book-due-notice">
            📅 Return by <strong>{dueDate}</strong>
            <span className="due-days">({BORROW_DAYS} days)</span>
          </div>
        )}
      </div>

      <div className="book-actions">
        {msg && <p className={`card-msg ${msg.type}`}>{msg.text}</p>}

        <button
          className="btn-borrow"
          onClick={handleBorrow}
          disabled={isUnavailable || borrowed || loading}
        >
          {loading
            ? "Borrowing…"
            : borrowed
            ? "✓ Borrowed"
            : !book.available
            ? "Unavailable"
            : limitReached
            ? "Limit reached (3/3)"
            : "Borrow Book"}
        </button>
      </div>
    </div>
  );
}