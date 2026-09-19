import React, { useEffect } from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";

export default function CommunicationPage() {
  const { state, setState } = useOrder();
  const c = state.communication;
  const set = (patch) => setState((prev) => ({ ...prev, communication: { ...prev.communication, ...patch } }));

  useEffect(() => {
    if (!c.preferred && state.customer.preferredContact) {
      set({ preferred: state.customer.preferredContact });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <p className="cco-step-subtitle">How closely would you like to follow along as we work?</p>
      <ChipGroup label="Preferred communication" options={["WhatsApp", "Email", "Phone"]} selected={c.preferred} onChange={(v) => set({ preferred: v })} />
      <ChipGroup
        label="Progress updates"
        options={["Major milestones", "Regular updates", "Concept + final approval", "Full progress updates"]}
        selected={c.updates}
        onChange={(v) => set({ updates: v })}
      />
    </>
  );
}
