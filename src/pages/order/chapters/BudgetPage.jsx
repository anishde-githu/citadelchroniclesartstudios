import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";

export default function BudgetPage() {
  const { state, setState } = useOrder();

  return (
    <>
      <p className="cco-step-subtitle">A rough range helps us tailor suggestions. The exact price is calculated later from your specific choices.</p>
      <ChipGroup
        options={["₹1,000–₹5,000", "₹5,000–₹10,000", "₹10,000–₹25,000", "₹25,000–₹50,000", "₹50,000+", "Let Citadel Chronicles suggest"]}
        selected={state.budgetRange}
        onChange={(v) => setState((prev) => ({ ...prev, budgetRange: v }))}
      />
      <div className="cco-hint">Pricing is always calculated from fixed studio rules — the assistant never invents a price.</div>
    </>
  );
}
