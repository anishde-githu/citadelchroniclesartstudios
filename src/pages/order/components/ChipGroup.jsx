import React from "react";

export default function ChipGroup({ label, options, selected, onChange, multiple = false }) {
  function isSelected(opt) {
    return multiple ? (selected || []).includes(opt) : selected === opt;
  }
  function handleClick(opt) {
    if (multiple) {
      const arr = selected ? [...selected] : [];
      const idx = arr.indexOf(opt);
      if (idx > -1) arr.splice(idx, 1);
      else arr.push(opt);
      onChange(arr);
    } else {
      onChange(selected === opt ? "" : opt);
    }
  }
  return (
    <div className="cco-field">
      {label && <label className="cco-field-label">{label}</label>}
      <div className="cco-chip-group">
        {options.map((opt) => (
          <button
            type="button"
            key={opt}
            className={`cco-chip ${isSelected(opt) ? "selected" : ""}`}
            aria-pressed={isSelected(opt)}
            onClick={() => handleClick(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
