import React, { useState, useEffect } from "react";

const PAGE_SIZES = [25, 50, 100, 200];

export default function DataTable({ headers, rows }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  // Reset to page 1 whenever the underlying dataset (filters/search) changes size,
  // and clamp the page whenever it would otherwise point past the end.
  useEffect(() => {
    setPage(1);
  }, [rows]);

  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const visible = rows.slice(start, start + pageSize);

  function handlePageSize(e) {
    setPageSize(Number(e.target.value));
    setPage(1);
  }

  if (rows.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔍</div>
        <h3>No results match your filters</h3>
        <p>Try adjusting the slicers above to see data.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <div className="table-meta">
        <span className="table-count">
          Showing <strong>{start + 1}–{Math.min(start + pageSize, rows.length)}</strong> of{" "}
          <strong>{rows.length.toLocaleString()}</strong> records
        </span>
        <div className="table-controls">
          <label className="page-size-label">
            Rows per page:
            <select value={pageSize} onChange={handlePageSize} className="page-size-select">
              {PAGE_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-num">#</th>
              {headers.map((h) => (
                <th key={h}>
                  <div className="th-inner">
                    <span>{h}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={start + i} className={i % 2 === 0 ? "even" : "odd"}>
                <td className="row-num" data-label="#">{start + i + 1}</td>
                {headers.map((h) => (
                  <td key={h} data-label={h} title={row[h]}>
                    {row[h] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => setPage(1)}
            disabled={safePage === 1}
          >«</button>
          <button
            className="page-btn"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
          >‹</button>

          {Array.from({ length: Math.min(7, totalPages) }, (_, idx) => {
            let p;
            if (totalPages <= 7) p = idx + 1;
            else if (safePage <= 4) p = idx + 1;
            else if (safePage >= totalPages - 3) p = totalPages - 6 + idx;
            else p = safePage - 3 + idx;
            return (
              <button
                key={p}
                className={`page-btn ${safePage === p ? "current" : ""}`}
                onClick={() => setPage(p)}
              >{p}</button>
            );
          })}

          <button
            className="page-btn"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
          >›</button>
          <button
            className="page-btn"
            onClick={() => setPage(totalPages)}
            disabled={safePage === totalPages}
          >»</button>
        </div>
      )}
    </div>
  );
}
