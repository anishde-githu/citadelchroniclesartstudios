import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";
import CardSelect from "../components/CardSelect.jsx";

export default function OrderTypePage() {
  const { state, setState } = useOrder();
  const setOrder = (patch) => setState((prev) => ({ ...prev, order: { ...prev.order, ...patch } }));

  return (
    <>
      <p className="cco-step-subtitle">
        {state.aiExtracted.type ? "From what you told us, this sounds right — feel free to change it." : "What kind of piece are you imagining?"}
      </p>
      <ChipGroup
        label="Type of artwork"
        options={["Custom Painting", "Portrait", "Digital Artwork", "Photography", "Illustration", "Wall Art", "Art Print", "Commercial Artwork", "Other"]}
        selected={state.order.type}
        onChange={(v) => setOrder({ type: v })}
      />
      <ChipGroup
        label="Who is this for?"
        options={["Personal", "Family", "Couple", "Gift", "Business", "Organization", "Exhibition", "Event", "Other"]}
        selected={state.order.purpose}
        onChange={(v) => setOrder({ purpose: v })}
      />

      <div className="cco-divider" />
      <label className="cco-field-label" style={{ marginBottom: 14, display: "block" }}>
        Is this a physical piece or a digital file?
      </label>
      <CardSelect
        options={[
          { value: "physical", title: "Physical artwork", desc: "Painted or printed and delivered to you — canvas, paper, or framed." },
          { value: "digital", title: "Digital artwork", desc: "Delivered as a file — for print-at-home, social media, or screen." }
        ]}
        selected={state.order.format}
        onChange={(v) => setOrder({ format: v })}
      />
    </>
  );
}
