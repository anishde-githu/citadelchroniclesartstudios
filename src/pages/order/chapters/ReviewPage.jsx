import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import { getMissing } from "../data/validators.js";
import { cap } from "../data/extraction.js";

function Group({ title, rows }) {
  return (
    <div className="cco-review-group">
      <div className="cco-rg-title">{title}</div>
      {rows.map(([label, value], i) => (
        <div className="cco-review-row" key={i}>
          <span className="cco-rv-label">{label}</span>
          <span className="cco-rv-val">{value || "—"}</span>
        </div>
      ))}
    </div>
  );
}

export default function ReviewPage({ goTo }) {
  const { state } = useOrder();
  const missing = getMissing(state);

  return (
    <>
      <p className="cco-step-subtitle">Here's everything we've gathered for your commission.</p>

      {missing.length > 0 && (
        <div className="cco-missing-alert">
          <span>
            {missing.length} detail{missing.length > 1 ? "s" : ""} remaining
          </span>
          <button className="cco-btn cco-btn-ghost cco-btn-sm" onClick={() => goTo(missing[0].step)}>
            Go to {missing[0].label}
          </button>
        </div>
      )}

      <Group title="Customer" rows={[["Name", state.customer.name], ["Contact", state.customer.email || state.customer.phone]]} />
      <Group
        title="Creative"
        rows={[
          ["Type", state.order.type],
          ["Subjects", state.aiExtracted.subjects],
          ["Style", cap(state.creative.style)],
          ["Mood", cap(state.creative.mood)],
          ["Story", state.creative.storyTelling]
        ]}
      />
      <Group
        title="References"
        rows={[
          ["Reference images", state.references.length],
          ["Inspiration samples", state.inspirations.length],
          ["AI concept", state.concept.approved ? `Approved (v${state.concept.version})` : "Not generated"]
        ]}
      />
      <Group
        title="Production"
        rows={[
          state.order.format === "physical" ? ["Size", state.production.size] : ["Quality", state.production.quality],
          state.order.format === "physical" ? ["Medium", state.production.medium] : ["Format", state.production.digitalFormat]
        ]}
      />
      <Group title="Delivery" rows={[["Method", state.order.format === "digital" ? state.delivery.digitalPlatform : state.delivery.method]]} />
      <Group title="Final" rows={[["Budget", state.budgetRange], ["Deadline", state.deadline.date], ["Portfolio permission", state.permissions.portfolio]]} />
    </>
  );
}
