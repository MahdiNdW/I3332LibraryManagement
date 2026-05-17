import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Books from "./pages/Books";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyBorrows from "./pages/MyBorrows";
import Admin from "./pages/Admin";
import BookDetail from "./pages/BookDetail";
import Wishlist from "./pages/Wishlist";
import Stats from "./pages/Stats";
import { useState, useEffect } from "react";
import { booksApi } from "./api/services";
import "./App.css";

const MOCK_BOOKS = [
  {
    id: "1",
    title: "ألف ليلة وليلة",
    author: "مجهول",
    genre: "Arabic Literature",
    isbn: "978-0-14-044289-0",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780140442892-L.jpg",
    description: "مجموعة من الحكايات الشعبية العربية والفارسية والهندية التي تروي قصص شهرزاد.",
  },
  {
    id: "2",
    title: "الأيام",
    author: "طه حسين",
    genre: "Biography",
    isbn: "978-977-419-100-1",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9774191001-L.jpg",
    description: "سيرة ذاتية للأديب المصري طه حسين تصف طفولته وكفاحه رغم فقدان بصره.",
  },
  {
    id: "3",
    title: "عصفور من الشرق",
    author: "توفيق الحكيم",
    genre: "Fiction",
    isbn: "978-977-419-200-8",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9774192008-L.jpg",
    description: "رواية تصف تجربة مصري في باريس وصراعه بين الشرق والغرب.",
  },
  {
    id: "4",
    title: "زقاق المدق",
    author: "نجيب محفوظ",
    genre: "Fiction",
    isbn: "978-977-09-0267-0",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9770902670-L.jpg",
    description: "رواية للأديب نجيب محفوظ تصور حياة سكان أحد أزقة القاهرة القديمة.",
  },
  {
    id: "5",
    title: "موسم الهجرة إلى الشمال",
    author: "الطيب صالح",
    genre: "Fiction",
    isbn: "978-0-14-118141-3",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780141181413-L.jpg",
    description: "رواية سودانية تُعدّ من أهم الروايات العربية في القرن العشرين.",
  },
  {
    id: "6",
    title: "في الشعر الجاهلي",
    author: "طه حسين",
    genre: "Non-Fiction",
    isbn: "978-977-419-400-2",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9774194002-L.jpg",
    description: "دراسة نقدية جريئة حول الشعر العربي في العصر الجاهلي.",
  },
  {
    id: "7",
    title: "مقدمة ابن خلدون",
    author: "ابن خلدون",
    genre: "History",
    isbn: "978-977-419-500-9",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9774195009-L.jpg",
    description: "أشهر كتب التاريخ العربي وعلم الاجتماع البشري.",
  },
  {
    id: "8",
    title: "رجال في الشمس",
    author: "غسان كنفاني",
    genre: "Fiction",
    isbn: "978-977-419-600-6",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9774196006-L.jpg",
    description: "رواية فلسطينية تصور معاناة ثلاثة لاجئين فلسطينيين.",
  },
  {
    id: "9",
    title: "أولاد حارتنا",
    author: "نجيب محفوظ",
    genre: "Arabic Literature",
    isbn: "978-977-09-0100-0",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9770901000-L.jpg",
    description: "رواية رمزية للحائز على جائزة نوبل نجيب محفوظ.",
  },
  {
    id: "10",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    genre: "Fiction",
    isbn: "978-0743273565",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
    description: "A story of the fabulously wealthy Jay Gatsby and his love for Daisy Buchanan.",
  },
  {
    id: "11",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    genre: "History",
    isbn: "978-0062316097",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
    description: "A brief history of humankind from ancient times to the present.",
  },
  {
    id: "12",
    title: "1984",
    author: "George Orwell",
    genre: "Fiction",
    isbn: "978-0451524935",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
    description: "A haunting dystopian novel about totalitarianism and surveillance.",
  },
  {
    id: "13",
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    genre: "Science",
    isbn: "978-0553380163",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
    description: "An exploration of cosmology for the general reader.",
  },
  {
    id: "14",
    title: "The Pragmatic Programmer",
    author: "David Thomas",
    genre: "Technology",
    isbn: "978-0135957059",
    available: true,
    cover: "https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",
    description: "Your journey to mastery in software development.",
  },
];

function NotFound() {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "6rem 2rem",
        color: "var(--text-muted)",
      }}
    >
      <div style={{ fontSize: "4rem" }}>📭</div>
      <h1 style={{ color: "var(--text-primary)", marginTop: "1rem" }}>
        404 — Page not found
      </h1>
      <p>The page you're looking for doesn't exist.</p>
      <a href="/" style={{ color: "var(--accent)" }}>
        Go home
      </a>
    </div>
  );
}

export default function App() {
  const [books, setBooks] = useState(MOCK_BOOKS);

  useEffect(() => {
    booksApi
      .getAll()
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setBooks(data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />

              <Route
                path="/books"
                element={<Books books={books} setBooks={setBooks} />}
              />

              <Route
                path="/books/:id"
                element={<BookDetail books={books} />}
              />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/my-borrows"
                element={
                  <ProtectedRoute>
                    <MyBorrows />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/stats"
                element={
                  <ProtectedRoute>
                    <Stats />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <footer className="app-footer">
            <p>
              © {new Date().getFullYear()} CityLib — Public Library Management
              System
            </p>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}