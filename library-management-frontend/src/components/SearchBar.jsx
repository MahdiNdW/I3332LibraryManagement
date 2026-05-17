import { useState } from "react";

export default function SearchBar({ onSearch, placeholder = "Search by title, author, or ISBN…" }) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => { e.preventDefault(); onSearch(query.trim()); };
  const handleClear = () => { setQuery(""); onSearch(""); };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrap">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text" className="search-input" value={query}
          onChange={(e) => setQuery(e.target.value)} placeholder={placeholder}
        />
        {query && <button type="button" className="search-clear" onClick={handleClear}>✕</button>}
      </div>
      <button type="submit" className="search-submit">Search</button>
    </form>
  );
}