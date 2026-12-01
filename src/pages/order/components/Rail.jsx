import React from "react";

export default function Rail({ steps, current, maxVisited = 0, categoryName, onJump }) {
  return (
    <aside className="cco-rail">
      <div className="cco-brand-sub">
        {categoryName ? categoryName : "Commission Studio"}
      </div>
      <ul className="cco-toc">
        {steps.map((s, i) => {
          const isCurrent = i === current;
          const canJump = i !== current && (i < current || i <= maxVisited) && s.kind !== "confirmation";
          const cls = isCurrent ? "active" : canJump ? "done" : "";
          return (
            <li
              key={s.id}
              className={cls}
              onClick={() => canJump && onJump(i)}
            >
              <span className="cco-num">{i + 1}</span>
              <span className="cco-label">{s.title}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
