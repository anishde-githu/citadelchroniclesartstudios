import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ConceptCanvas from "../components/ConceptCanvas.jsx";

export default function ConceptPage() {
  const { state, setState } = useOrder();
  const c = state.concept;
  const setConcept = (patch) => setState((prev) => ({ ...prev, concept: { ...prev.concept, ...patch } }));

  function generate() {
    setConcept({ attempted: true, generated: true, version: 1, seed: Math.floor(Math.random() * 1000), approved: false });
  }
  function regenerate() {
    setConcept({ version: c.version + 1, seed: Math.floor(Math.random() * 1000), approved: false });
  }
  function approve() {
    setConcept({ approved: true });
  }

  return (
    <>
      <p className="cco-step-subtitle">See a rough visual sketch of your idea before we begin — optional, and never the final artwork.</p>

      {!c.attempted ? (
        <>
          <div className="cco-hint" style={{ marginBottom: 16 }}>
            This step is entirely optional — skip it if you'd rather leave the interpretation to our artists.
          </div>
          <button className="cco-btn cco-btn-primary" onClick={generate}>
            Generate a concept sketch
          </button>
        </>
      ) : (
        <>
          <ConceptCanvas seed={c.seed} colour={state.creative.colour} version={c.version} />

          <div className="cco-concept-controls">
            <button className="cco-btn cco-btn-ghost cco-btn-sm" onClick={regenerate}>
              Regenerate
            </button>
            {["Change lighting", "Change background", "Change composition", "Change mood", "Change colour"].map((label) => (
              <button key={label} className="cco-btn cco-btn-ghost cco-btn-sm" onClick={regenerate}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 20 }}>
            {c.approved ? (
              <span className="cco-badge" style={{ borderColor: "var(--cco-ok)", color: "var(--cco-ok)" }}>
                Concept approved — version {c.version}
              </span>
            ) : (
              <button className="cco-btn cco-btn-primary cco-btn-sm" onClick={approve}>
                Approve this concept
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
