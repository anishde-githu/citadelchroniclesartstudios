import React from "react";

export default function CardSelect({ options, selected, onChange }) {
  return (
    <div className="cco-card-select">
      {options.map((opt) => (
        <div key={opt.value} className={`cco-card-opt ${selected === opt.value ? "selected" : ""}`} onClick={() => onChange(opt.value)}>
          <div className="cco-t">{opt.title}</div>
          <div className="cco-d">{opt.desc || ""}</div>
        </div>
      ))}
    </div>
  );
}
