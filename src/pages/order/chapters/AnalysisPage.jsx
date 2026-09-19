import React, { useMemo } from "react";
import { useOrder } from "../state/OrderContext.jsx";
import { analyzeReferences, analyzeInspiration, cap } from "../data/extraction.js";

export default function AnalysisPage() {
  const { state } = useOrder();
  const refNotes = useMemo(() => analyzeReferences(state.references), [state.references]);
  const summary = useMemo(() => analyzeInspiration(state.inspirations, state.creative), [state.inspirations, state.creative]);

  return (
    <>
      <p className="cco-step-subtitle">A quick read of what you've shared. Correct anything that doesn't look right.</p>

      <div className="cco-panel">
        <h3>Reference check</h3>
        <ul className="cco-check-list">
          {refNotes.map((n, i) => (
            <li key={i} className={n.warn ? "warn" : ""}>
              <span>{n.warn ? "⚠" : "✓"}</span>
              <span>{n.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {summary ? (
        <div className="cco-panel">
          <h3>Inspiration analysis</h3>
          {["style", "lighting", "colour", "mood", "composition"].map((k) => (
            <div className="cco-kv" key={k}>
              <div className="cco-k">{cap(k)}</div>
              <div className="cco-v">{summary[k]}</div>
            </div>
          ))}
          <div className="cco-hint" style={{ marginTop: 10 }}>
            You can adjust any of these in the creative direction step if something looks off.
          </div>
        </div>
      ) : (
        <div className="cco-panel">
          <h3>Inspiration analysis</h3>
          <div className="cco-hint">No inspiration images were uploaded, so we'll rely on your written direction instead.</div>
        </div>
      )}

      <div className="cco-hint">We only look at composition, lighting, colour and style — never at anything personal about the people in your photographs.</div>
    </>
  );
}
