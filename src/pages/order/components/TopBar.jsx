import React from "react";

export default function TopBar({ steps, current }) {
  const pct = Math.round((current / (steps.length - 1)) * 100);
  return (
    <div className="cco-topbar">
      <div className="cco-brand-sub" style={{ marginBottom: 0 }}>
        Chapter {current + 1} of {steps.length}
      </div>
      <div className="cco-progress-track">
        <div className="cco-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
