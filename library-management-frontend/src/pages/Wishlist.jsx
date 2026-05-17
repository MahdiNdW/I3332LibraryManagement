import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const GENRE_COLORS = {
  Fiction: "#4f8ef7", "Non-Fiction": "#f7a94f", Science: "#4fcf8e",
  History: "#c97ef7", Technology: "#4fc6f7", Mystery: "#f74f6e",
  Romance: "#f74fb8", Biography: "#7ef7a9", "Arabic Literature": "#f7c44f",
  Default: "#888",
};

export default function Wishlist() {
  const [favs, setFavs] = useState([]);

  useEffect(() => {
    setFavs(JSON.parse(localStorage.getItem("favorites") || "[]"));
  }, []);

  const remove = (id) => {
    const updated = favs.filter(b => b.id !== id && b._id !== id);
    setFavs(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  return (
    <div className="books-page">
      <div className="books-header">
        <h1>❤️ My Wishlist</h1>
        <p>{favs.length} saved book{favs.length !== 1 ? "s" : ""}</p>
      </div>

      {favs.length === 0 ? (
        <div className="empty-state">
          <span>🤍</span>
          <h3>Your wishlist is empty</h3>
          <p>Click the heart on any book to save it here.</p>
          <Link to="/books"><button style={{ marginTop: "1rem" }}>Browse Books</button></Link>
        </div>
      ) : (
        <div className="books-grid">
          {favs.map(book => {
            const genreColor = GENRE_COLORS[book.genre] || GENRE_COLORS.Default;
            return (
              <div key={book.id || book._id} className="book-card">
                <div className="book-cover" style={{ padding: 0, overflow: "hidden", height: "200px", background: `linear-gradient(135deg, ${genreColor}22, ${genreColor}44)` }}>
                  {book.cover ? (
                    <img src={book.cover} alt={book.title} className="book-cover-img" />
                  ) : (
                    <div className="book-cover-fallback" style={{ color: genreColor }}>{book.title?.charAt(0)}</div>
                  )}
                </div>
                <div className="book-info">
                  <span className="book-genre" style={{ color: genreColor, borderColor: `${genreColor}55` }}>{book.genre}</span>
                  <h3 className="book-title">{book.title}</h3>
                  <p className="book-author">by {book.author}</p>
                  {book.description && <p className="book-desc">{book.description}</p>}
                </div>
                <div className="book-actions" style={{ display: "flex", gap: "8px" }}>
                  <Link to={`/books/${book.id || book._id}`} style={{ flex: 1 }}>
                    <button className="btn-borrow" style={{ width: "100%" }}>View Book</button>
                  </Link>
                  <button className="btn-return" onClick={() => remove(book.id || book._id)} title="Remove from wishlist">🗑️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}