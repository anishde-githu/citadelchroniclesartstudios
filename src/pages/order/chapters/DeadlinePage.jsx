import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import TextField from "../components/TextField.jsx";
import ChipGroup from "../components/ChipGroup.jsx";

export default function DeadlinePage() {
  const { state, setState } = useOrder();
  const d = state.deadline;
  const set = (patch) => setState((prev) => ({ ...prev, deadline: { ...prev.deadline, ...patch } }));

  const days = d.date ? Math.ceil((new Date(d.date) - new Date()) / 86400000) : null;
  const isRush = days !== null && days >= 0 && days < 14;

  return (
    <>
      <p className="cco-step-subtitle">Let us know your ideal timeline.</p>
      <TextField label="Target date" type="date" value={d.date} onChange={(v) => set({ date: v })} dictation={false} />

      {isRush && (
        <div className="cco-banner">
          That's a tight timeline. We can still try — a rush fee applies, and our studio will confirm feasibility within 24 hours.
        </div>
      )}

      <ChipGroup
        label="Is this for a special occasion?"
        options={["Birthday", "Anniversary", "Wedding", "Graduation", "Festival", "Exhibition", "Corporate Event", "Memorial", "Gift", "Personal", "Other"]}
        selected={d.occasion}
        onChange={(v) => set({ occasion: v })}
      />
    </>
  );
}
