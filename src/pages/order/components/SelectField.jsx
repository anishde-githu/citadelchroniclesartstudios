import React from "react";

export default function SelectField({ label, options, value, onChange, hint }) {
  return (
    <div className="cco-field">
      {label && <label className="cco-field-label">{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {hint && <div className="cco-hint">{hint}</div>}
    </div>
  );
}
