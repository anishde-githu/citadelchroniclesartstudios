import React from "react";

export default function TopBar({ steps, current, categoryName }) {
  const pct = steps.length > 1 ? Math.round((current / (steps.length - 1)) * 100) : 0;
  return (
    <div className="cco-topbar">
      <div>
        <div className="cco-brand-sub" style={{ marginBottom: 2 }}>
          Step {current + 1} of {steps.length}
        </div>
        {categoryName && (
          <div style={{ fontSize: 12, color: "var(--cco-gold-2)", fontWeight: 500 }}>
            {categoryName}
          </div>
        )}
      </div>
      <div className="cco-progress-track">
        <div className="cco-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
