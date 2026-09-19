import React from "react";

export default function Rail({ steps, current, onJump }) {
  return (
    <aside className="cco-rail">
      <div className="cco-brand-sub">Commission your chronicle</div>
      <ul className="cco-toc">
        {steps.map((s, i) => {
          const cls = i === current ? "active" : i < current ? "done" : "";
          return (
            <li key={s.id} className={cls} onClick={() => i < current && onJump(i)}>
              <span className="cco-num">{i + 1}</span>
              <span className="cco-label">{s.title}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
