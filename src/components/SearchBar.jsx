import React, { useState, useRef, useEffect, useMemo } from "react";

/**
 * Combined search box:
 *  - Free-text search across Institute / Program / Category / Quota, with a
 *    live autocomplete dropdown the student can pick from.
 *  - An "approximate closing rank" number input — colleges/seats whose
 *    Closing Rank is nearest to the entered rank are surfaced first.
 *
 * Props:
 *   query        – current free-text search string
 *   onQueryChange
 *   rankQuery    – current approx.-rank string (kept as string for the input)
 *   onRankChange
 *   suggestionSources – [{ key, label, icon, values: string[] }]
 */
export default function SearchBar({
  query,
  onQueryChange,
  rankQuery,
  onRankChange,
  suggestionSources,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out = [];
    const seen = new Set();
    for (const src of suggestionSources) {
      for (const val of src.values) {
        if (out.length >= 8) break;
        if (!val.toLowerCase().includes(q)) continue;
        const dedupeKey = `${src.key}:${val}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        out.push({ ...src, value: val });
      }
      if (out.length >= 8) break;
    }
    return out;
  }, [query, suggestionSources]);

  function pickSuggestion(value) {
    onQueryChange(value);
    setOpen(false);
  }

  return (
    <div className="search-bar" ref={ref}>
      <div className="search-field">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 15 15" fill="none">
          <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 10L13 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Search college, branch, category or quota…"
          value={query}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              onQueryChange("");
              setOpen(false);
            }}
            aria-label="Clear search"
          >
            ×
          </button>
        )}

        {open && suggestions.length > 0 && (
          <ul className="search-suggestions" role="listbox">
            {suggestions.map((s, i) => (
              <li
                key={`${s.key}-${s.value}-${i}`}
                className="search-suggestion-item"
                role="option"
                onClick={() => pickSuggestion(s.value)}
              >
                <span className="suggestion-icon">{s.icon}</span>
                <span className="suggestion-value">{s.value}</span>
                <span className="suggestion-field">{s.label}</span>
              </li>
            ))}
          </ul>
        )}
        {open && query.trim() && suggestions.length === 0 && (
          <ul className="search-suggestions">
            <li className="search-suggestion-empty">No matches — showing text search results below</li>
          </ul>
        )}
      </div>

      <div className="rank-field">
        <svg className="rank-icon" width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M2 12h11M4 12V6M7.5 12V3M11 12V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <input
          className="rank-input"
          type="number"
          inputMode="numeric"
          placeholder="Approx. closing rank…"
          value={rankQuery}
          onChange={(e) => onRankChange(e.target.value)}
          min="0"
        />
        {rankQuery !== "" && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onRankChange("")}
            aria-label="Clear rank search"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
