import React, { useState, useMemo, useEffect } from "react";
import colleges from "./data/colleges.json";
import Slicer from "./components/Slicer";
import SearchBar from "./components/SearchBar";
import DataTable from "./components/DataTable";
import "./App.css";

/**
 * Column name mapping – adjust these keys to match exact header names in your sheet.
 * The app auto-detects by fuzzy matching so you likely won't need to change these.
 */
const SLICER_FIELDS = [
  { key: "round",        label: "Round",         icon: "🔁" },
  { key: "institute",    label: "Institute",     icon: "🏛️" },
  { key: "program",      label: "Program",       icon: "📚" },
  { key: "seatType",     label: "Seat Type",     icon: "💺" },
  { key: "quota",        label: "Quota",         icon: "🎫" },
  { key: "category",    label: "Category",      icon: "🏷️" },
  { key: "closingRank",  label: "Closing Rank",  icon: "📊" },
];

const THEME_KEY = "college-rank-app-theme";

/** Find best-matching header from sheet for each slicer field */
function detectHeaders(headers, slicerFields) {
  const map = {};
  slicerFields.forEach(({ key, label }) => {
    // Try exact match first (case-insensitive)
    let match = headers.find(
      (h) => h.trim().toLowerCase() === label.toLowerCase()
    );
    // Try contains match
    if (!match) {
      match = headers.find((h) =>
        h.toLowerCase().includes(key.replace(/([A-Z])/g, " $1").trim().toLowerCase())
      );
    }
    // Try partial word match
    if (!match) {
      const words = key.replace(/([A-Z])/g, " $1").trim().toLowerCase().split(" ");
      match = headers.find((h) =>
        words.some((w) => h.toLowerCase().includes(w))
      );
    }
    map[key] = match || null;
  });
  return map;
}

function getUniqueOptions(rows, col) {
  if (!col) return [];
  const vals = new Set();
  rows.forEach((r) => {
    const v = (r[col] ?? "").toString().trim();
    if (v) vals.add(v);
  });
  return Array.from(vals).sort((a, b) => {
    const an = parseFloat(a), bn = parseFloat(b);
    if (!isNaN(an) && !isNaN(bn)) return an - bn;
    return a.localeCompare(b);
  });
}

/** Build a filters object where every field starts fully selected (= show all rows). */
function buildFullSelection(options) {
  const out = {};
  SLICER_FIELDS.forEach(({ key }) => {
    out[key] = new Set(options[key] || []);
  });
  return out;
}

export default function App() {
  // ── Theme ────────────────────────────────────────────
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === "light" || saved === "dark" ? saved : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // localStorage unavailable — theme just won't persist
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  // ── Data ─────────────────────────────────────────────
  // Data is bundled locally — no fetching, no loading/error states needed.
  const rows = colleges;
  const headers = useMemo(
    () => (rows.length ? Object.keys(rows[0]) : []),
    [rows]
  );

  const colMap = useMemo(() => detectHeaders(headers, SLICER_FIELDS), [headers]);

  // Build options per slicer (from unfiltered rows for UX consistency like Google Sheets)
  const options = useMemo(() => {
    const out = {};
    SLICER_FIELDS.forEach(({ key }) => {
      out[key] = getUniqueOptions(rows, colMap[key]);
    });
    return out;
  }, [rows, colMap]);

  // Every filter starts fully selected, i.e. all rows visible by default.
  const [filters, setFilters] = useState(() => buildFullSelection(options));

  // ── Search & approximate closing-rank state ─────────
  const [searchQuery, setSearchQuery] = useState("");
  const [rankQuery, setRankQuery] = useState("");

  // Apply slicer filters
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      return SLICER_FIELDS.every(({ key }) => {
        const col = colMap[key];
        if (!col) return true;
        const sel = filters[key];
        const val = (row[col] ?? "").toString().trim();
        return sel.has(val);
      });
    });
  }, [rows, filters, colMap]);

  // Fields the free-text search box looks across.
  const searchableCols = useMemo(
    () => [colMap.institute, colMap.program, colMap.quota, colMap.category].filter(Boolean),
    [colMap]
  );

  // Free-text search on top of the slicer filters.
  const textFilteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredRows;
    return filteredRows.filter((row) =>
      searchableCols.some((col) => (row[col] ?? "").toString().toLowerCase().includes(q))
    );
  }, [filteredRows, searchQuery, searchableCols]);

  // Approximate closing-rank search: rows nearest the entered rank float to the top.
  const displayRows = useMemo(() => {
    const rankCol = colMap.closingRank;
    const target = parseFloat(rankQuery);
    if (!rankCol || rankQuery === "" || isNaN(target)) return textFilteredRows;
    return textFilteredRows
      .filter((row) => !isNaN(parseFloat(row[rankCol])))
      .slice()
      .sort((a, b) => {
        const da = Math.abs(parseFloat(a[rankCol]) - target);
        const db = Math.abs(parseFloat(b[rankCol]) - target);
        return da - db;
      });
  }, [textFilteredRows, rankQuery, colMap]);

  // Suggestion sources for the search-box autocomplete.
  const suggestionSources = useMemo(
    () => [
      { key: "institute", label: "Institute", icon: "🏛️", values: options.institute },
      { key: "program", label: "Program", icon: "📚", values: options.program },
      { key: "quota", label: "Quota", icon: "🎫", values: options.quota },
      { key: "category", label: "Category", icon: "🏷️", values: options.category },
    ],
    [options]
  );

  function setFilter(key, newSet) {
    setFilters((prev) => ({ ...prev, [key]: newSet }));
  }

  function clearAll() {
    setFilters(buildFullSelection(options));
    setSearchQuery("");
    setRankQuery("");
  }

  const hasActiveFilters =
    SLICER_FIELDS.some(({ key }) => filters[key].size < (options[key] || []).length) ||
    searchQuery.trim() !== "" ||
    rankQuery !== "";

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="brand-icon">🎓</div>
            <div>
              <h1 className="brand-title">College Rank Explorer</h1>
              <p className="brand-sub">WBJEE Counselling</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-num">{displayRows.length.toLocaleString()}</span>
              <span className="stat-label">Records</span>
            </div>
            <div className="stat">
              <span className="stat-num">{options.institute.length}</span>
              <span className="stat-label">Institutes</span>
            </div>
            <div className="stat">
              <span className="stat-num">{options.program.length}</span>
              <span className="stat-label">Programs</span>
            </div>
          </div>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <span className={`theme-toggle-track ${theme}`}>
              <span className="theme-toggle-thumb">
                {theme === "dark" ? "🌙" : "☀️"}
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Slicers + search */}
      <section className="slicers-section">
        <div className="slicers-inner">
          <div className="search-row">
            <SearchBar
              query={searchQuery}
              onQueryChange={setSearchQuery}
              rankQuery={rankQuery}
              onRankChange={setRankQuery}
              suggestionSources={suggestionSources}
            />
          </div>

          <div className="filters-row">
            <div className="slicers-label">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Filters
            </div>
            <div className="slicers-row">
              {SLICER_FIELDS.map(({ key, label, icon }) => (
                <Slicer
                  key={key}
                  label={`${icon} ${label}`}
                  options={options[key]}
                  selected={filters[key]}
                  onChange={(s) => setFilter(key, s)}
                />
              ))}
            </div>
            {hasActiveFilters && (
              <button className="clear-all-btn" onClick={clearAll}>
                ✕ Clear all filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Table */}
      <main className="main-content">
        <DataTable headers={headers} rows={displayRows} />
      </main>

      <footer className="app-footer">
        <p>Built with React · Data bundled locally</p>
      </footer>
    </div>
  );
}
