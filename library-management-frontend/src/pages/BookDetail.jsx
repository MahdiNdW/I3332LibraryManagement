import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
function getDueDate() { const d = new Date(); d.setDate(d.getDate() + BORROW_DAYS); return d.toISOString().split("T")[0]; }
function getToday() { return new Date().toISOString().split("T")[0]; }
function getActiveBorrowCount() {
  return JSON.parse(localStorage.getItem("myBorrows") || "[]").filter(b => !b.returned).length;
}

export default function BookDetail({ books }) {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const book = books?.find(b => b.id === id || b._id === id);
  const [borrowed, setBorrowed] = useState(false);
  const [dueDate, setDueDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState([]);
  const [isFav, setIsFav] = useState(false);

  const genreColor = book ? (GENRE_COLORS[book.genre] || GENRE_COLORS.Default) : "#888";

  useEffect(() => {
    if (!book) return;
    const saved = JSON.parse(localStorage.getItem(`reviews_${id}`) || "[]");
    setReviews(saved);
    const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    setIsFav(favs.some(f => f.id === id || f._id === id));
  }, [id, book]);

  if (!book) return (
    <div className="empty-state" style={{ marginTop: "4rem" }}>
      <span>📭</span><h3>Book not found</h3>
      <button onClick={() => navigate("/books")}>Back to Catalog</button>
    </div>
  );

  const limitReached = getActiveBorrowCount() >= MAX_BORROWS;

  const handleBorrow = async () => {
    if (!user) { setMsg({ type: "error", text: "Please sign in to borrow." }); return; }
    if (limitReached) { setMsg({ type: "error", text: "You have reached the 3 book limit." }); return; }
    setLoading(true);
    const due = getDueDate();
    try { await borrowApi.borrowBook(book._id || book.id); } catch {}
    finally {
      setBorrowed(true); setDueDate(due);
      setMsg({ type: "success", text: "Borrowed successfully! Return by " + due });
      const existing = JSON.parse(localStorage.getItem("myBorrows") || "[]");
      localStorage.setItem("myBorrows", JSON.stringify([{
        id: `b-${Date.now()}`, bookId: id,
        bookTitle: book.title, bookAuthor: book.author,
        bookCover: book.cover || null,
        borrowedAt: getToday(), dueDate: due, returned: false, overdue: false,
      }, ...existing]));
      setLoading(false);
    }
  };

  const handleFav = () => {
    const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    if (isFav) {
      localStorage.setItem("favorites", JSON.stringify(favs.filter(f => f.id !== id)));
      setIsFav(false);
    } else {
      localStorage.setItem("favorites", JSON.stringify([...favs, book]));
      setIsFav(true);
    }
  };

  const handleReview = () => {
    if (!user) { setMsg({ type: "error", text: "Sign in to leave a review." }); return; }
    if (!rating) { setMsg({ type: "error", text: "Please select a star rating." }); return; }
    if (!reviewText.trim()) { setMsg({ type: "error", text: "Please write a review." }); return; }
    const newReview = {
      id: Date.now(), user: user.name, rating,
      text: reviewText.trim(),
      date: new Date().toLocaleDateString(),
    };
    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem(`reviews_${id}`, JSON.stringify(updated));
    setRating(0); setReviewText("");
    setMsg({ type: "success", text: "Review submitted!" });
    setTimeout(() => setMsg(null), 3000);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="detail-page">
      <button className="detail-back" onClick={() => navigate("/books")}>← Back to Catalog</button>

      <div className="detail-hero">
        <div className="detail-cover" style={{ background: `linear-gradient(135deg, ${genreColor}22, ${genreColor}44)` }}>
          {book.cover && !imgError ? (
            <img src={book.cover} alt={book.title} onError={() => setImgError(true)} className="detail-cover-img" />
          ) : (
            <div className="detail-cover-letter" style={{ color: genreColor }}>{book.title?.charAt(0)}</div>
          )}
        </div>

        <div className="detail-info">
          <span className="book-genre" style={{ color: genreColor, borderColor: `${genreColor}55` }}>{book.genre}</span>
          <h1 className="detail-title">{book.title}</h1>
          <p className="detail-author">by {book.author}</p>

          {avgRating && (
            <div className="detail-avg-rating">
              {"★".repeat(Math.round(avgRating))}{"☆".repeat(5 - Math.round(avgRating))}
              <span>{avgRating} / 5 ({reviews.length} review{reviews.length !== 1 ? "s" : ""})</span>
            </div>
          )}

          <p className="detail-desc">{book.description}</p>
          <p className="detail-isbn">ISBN: {book.isbn || "—"}</p>

          <div className="detail-actions">
            <button
              className="btn-borrow"
              style={{ maxWidth: 220 }}
              onClick={handleBorrow}
              disabled={!book.available || borrowed || loading || limitReached}
            >
              {loading ? "Borrowing…" : borrowed ? "✓ Borrowed" : !book.available ? "Unavailable" : limitReached ? "Limit reached (3/3)" : "Borrow Book"}
            </button>

            <button className={`btn-fav ${isFav ? "active" : ""}`} onClick={handleFav} title={isFav ? "Remove from wishlist" : "Add to wishlist"}>
              {isFav ? "❤️" : "🤍"} {isFav ? "Wishlisted" : "Add to Wishlist"}
            </button>
          </div>

          {borrowed && dueDate && (
            <div className="book-due-notice" style={{ marginTop: "1rem" }}>
              📅 Return by <strong>{dueDate}</strong> <span className="due-days">({BORROW_DAYS} days)</span>
            </div>
          )}
          {msg && <p className={`card-msg ${msg.type}`} style={{ marginTop: "1rem" }}>{msg.text}</p>}
        </div>
      </div>

      {/* REVIEWS */}
      <div className="detail-reviews">
        <h2>Reviews {reviews.length > 0 && <span className="tab-count">{reviews.length}</span>}</h2>

        {user && (
          <div className="review-form">
            <p className="review-form-label">Leave a review</p>
            <div className="star-picker">
              {[1,2,3,4,5].map(s => (
                <button
                  key={s}
                  className={`star-btn ${s <= (hoverRating || rating) ? "lit" : ""}`}
                  onClick={() => setRating(s)}
                  onMouseEnter={() => setHoverRating(s)}
                  onMouseLeave={() => setHoverRating(0)}
                >★</button>
              ))}
              {rating > 0 && <span className="star-label">{["","Poor","Fair","Good","Great","Excellent"][rating]}</span>}
            </div>
            <textarea
              className="review-textarea"
              placeholder="Share your thoughts about this book…"
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              rows={3}
            />
            <button className="btn-auth-submit" style={{ maxWidth: 160 }} onClick={handleReview}>
              Submit Review
            </button>
          </div>
        )}

        {reviews.length === 0 ? (
          <p className="no-reviews">No reviews yet. Be the first to review this book!</p>
        ) : (
          <div className="reviews-list">
            {reviews.map(r => (
              <div key={r.id} className="review-item">
                <div className="review-header">
                  <div className="review-avatar">{r.user?.charAt(0).toUpperCase()}</div>
                  <div>
                    <p className="review-user">{r.user}</p>
                    <p className="review-date">{r.date}</p>
                  </div>
                  <div className="review-stars">
                    {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                  </div>
                </div>
                <p className="review-text">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}