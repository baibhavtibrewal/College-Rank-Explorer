import React, { useState, useRef, useEffect } from "react";

/**
 * A Google-Sheets-style multi-select slicer dropdown.
 * Props:
 *   label       – display label (e.g. "Institute")
 *   options     – sorted unique string values
 *   selected    – Set of currently selected values (fully-populated Set = "all shown")
 *   onChange    – (newSet) => void
 */
export default function Slicer({ label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(search.toLowerCase())
  );

  const totalCount = options.length;
  const selectedCount = selected.size;
  const isFilterActive = selectedCount < totalCount;

  function toggle(value) {
    const next = new Set(selected);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    onChange(next);
  }

  // Select every available option in this filter.
  function selectAll() {
    onChange(new Set(options));
  }

  // Remove every selected option from this filter.
  function deselectAll() {
    onChange(new Set());
  }

  function isChecked(value) {
    return selected.has(value);
  }

  return (
    <div className="slicer" ref={ref}>
      <button
        className={`slicer-btn ${isFilterActive ? "active" : ""}`}
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="slicer-label">{label}</span>
        {isFilterActive && (
          <span className="slicer-badge">{selectedCount}</span>
        )}
        <svg
          className={`slicer-chevron ${open ? "up" : ""}`}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
        >
          <path
            d="M2.5 5L7 9.5L11.5 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="slicer-dropdown" role="listbox" aria-multiselectable="true">
          <div className="slicer-search-wrap">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4" stroke="#888" strokeWidth="1.5" />
              <path d="M9.5 9.5L12 12" stroke="#888" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              className="slicer-search"
              placeholder={`Search ${label}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            {search && (
              <button className="slicer-clear-search" onClick={() => setSearch("")}>
                ×
              </button>
            )}
          </div>

          <div className="slicer-actions">
            <button className="slicer-action-btn" onClick={selectAll}>
              Select All
            </button>
            <button className="slicer-action-btn" onClick={deselectAll}>
              Deselect All
            </button>
          </div>

          <ul className="slicer-list">
            {filtered.length === 0 && (
              <li className="slicer-empty">No results</li>
            )}
            {filtered.map((opt) => {
              const checked = isChecked(opt);
              return (
                <li
                  key={opt}
                  className={`slicer-item ${checked ? "checked" : ""}`}
                  onClick={() => toggle(opt)}
                  role="option"
                  aria-selected={checked}
                >
                  <span className={`slicer-checkbox ${checked ? "checked" : ""}`}>
                    {checked && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path
                          d="M1.5 5L4 7.5L8.5 2.5"
                          stroke="white"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="slicer-option-text">{opt || "(blank)"}</span>
                </li>
              );
            })}
          </ul>

          <div className="slicer-footer">
            <span className="slicer-footer-count">
              {selectedCount} of {totalCount} selected
            </span>
            <button
              className="slicer-apply"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
