import { useState, useEffect, useCallback } from "react";
import BookCard from "../components/BookCard";
import SearchBar from "../components/SearchBar";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const GENRES = [
  "All",
  "Fiction",
  "Non-Fiction",
  "Science",
  "History",
  "Technology",
  "Mystery",
  "Romance",
  "Biography",
  "Arabic Literature",
];

const MAX_BORROWS = 3;

function getDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split("T")[0];
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function getActiveBorrowCount() {
  return JSON.parse(localStorage.getItem("myBorrows") || "[]").filter(
    (b) => !b.returned
  ).length;
}

export default function Books({ books = [], setBooks }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [filtered, setFiltered] = useState([]);
  const [genre, setGenre] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [query, setQuery] = useState("");
  const [activeCount, setActiveCount] = useState(getActiveBorrowCount());

  const applyFilters = useCallback((allBooks, q, g, a) => {
    let result = [...allBooks];

    if (q) {
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q.toLowerCase()) ||
          b.author.toLowerCase().includes(q.toLowerCase()) ||
          (b.isbn || "").includes(q)
      );
    }

    if (g !== "All") {
      result = result.filter((b) => b.genre === g);
    }

    if (a === "Available") {
      result = result.filter((b) => b.available);
    }

    if (a === "Checked Out") {
      result = result.filter((b) => !b.available);
    }

    setFiltered(result);
  }, []);

  useEffect(() => {
    setFiltered(books);
  }, [books]);

  useEffect(() => {
    applyFilters(books, query, genre, availability);
  }, [query, genre, availability, books, applyFilters]);

  const handleBorrow = (id) => {
    const today = getToday();
    const dueDate = getDueDate();

    if (setBooks) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === id || b._id === id
            ? { ...b, available: false, borrowedAt: today, dueDate }
            : b
        )
      );
    }

    const book = books.find((b) => b.id === id || b._id === id);

    if (book) {
      const existing = JSON.parse(localStorage.getItem("myBorrows") || "[]");

      localStorage.setItem(
        "myBorrows",
        JSON.stringify([
          {
            id: `b-${Date.now()}`,
            bookId: id,
            bookTitle: book.title,
            bookAuthor: book.author,
            bookCover: book.cover || null,
            bookGenre: book.genre || null,
            borrowedAt: today,
            dueDate,
            returned: false,
            overdue: false,
          },
          ...existing,
        ])
      );

      setActiveCount((prev) => prev + 1);
    }
  };

  const limitReached = activeCount >= MAX_BORROWS;

  return (
    <div className="books-page">
      <div className="books-header">
        <h1>Book Catalog</h1>
        <p>
          {filtered.length} book{filtered.length !== 1 ? "s" : ""} found
        </p>
      </div>

      {user && (
        <div className={`borrow-limit-bar ${limitReached ? "limit-full" : ""}`}>
          <div className="limit-left">
            <span className="limit-icon">{limitReached ? "🔒" : "📚"}</span>
            <span>
              {limitReached
                ? "You've reached the maximum of 3 books. Return a book to borrow another."
                : `You have borrowed ${activeCount} of ${MAX_BORROWS} allowed books.`}
            </span>
          </div>

          <div className="limit-dots">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`limit-dot ${i <= activeCount ? "filled" : ""} ${
                  limitReached ? "full" : ""
                }`}
              />
            ))}
          </div>

          {limitReached && (
            <Link to="/my-borrows" className="limit-link">
              Go to My Loans →
            </Link>
          )}
        </div>
      )}

      <div className="books-controls">
        <SearchBar onSearch={setQuery} />

        <div className="filter-row">
          <div className="filter-group">
            <label>Genre</label>
            <select value={genre} onChange={(e) => setGenre(e.target.value)}>
              {GENRES.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Availability</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option>All</option>
              <option>Available</option>
              <option>Checked Out</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <h3>No books found</h3>
          <p>Try adjusting your search or filters</p>
          <button
            onClick={() => {
              setQuery("");
              setGenre("All");
              setAvailability("All");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="books-grid">
          {filtered.map((book) => {
            const bookId = book.id || book._id;

            return (
              <div
                key={bookId}
                onClick={() => navigate(`/books/${bookId}`)}
                style={{ cursor: "pointer" }}
              >
                <BookCard
                  book={book}
                  onBorrow={(id, e) => {
                    e?.stopPropagation();
                    handleBorrow(id);
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}