import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import { computePricing } from "../data/pricing.js";
import { getMissing } from "../data/validators.js";
import PriceTable from "../components/PriceTable.jsx";

export default function PricePage() {
  const { state } = useOrder();
  const pr = computePricing(state);
  const isFinal = getMissing(state).length === 0;

  const rows = [[state.order.type || "Base artwork", pr.base]];
  if (pr.subjectFee) rows.push(["Additional subjects", pr.subjectFee]);
  if (pr.sizeFee) rows.push([state.order.format === "physical" ? "Size" : "Quality", pr.sizeFee]);
  if (pr.materialFee) rows.push([`Material — ${state.production.medium}`, pr.materialFee]);
  if (pr.frameFee) rows.push([`Frame — ${state.production.frame}`, pr.frameFee]);
  if (pr.deliveryFee) rows.push(["Delivery", pr.deliveryFee]);
  if (pr.complexityFee) rows.push(["Complexity", pr.complexityFee]);
  if (pr.rushFee) rows.push(["Rush fee (20%)", pr.rushFee]);
  if (pr.discount) rows.push(["Discount", -pr.discount]);
  rows.push(["Tax (5%)", pr.tax]);

  return (
    <>
      <p className="cco-step-subtitle">Calculated from our studio's fixed pricing rules — never estimated by the assistant.</p>
      <span className="cco-badge" style={isFinal ? { borderColor: "var(--cco-gold)", color: "var(--cco-gold-2)" } : {}}>
        {isFinal ? "Confirmed Price" : "Estimated Price"}
      </span>
      <div style={{ height: 18 }} />

      <PriceTable rows={rows} total={pr.total} />

      {pr.rush && <div className="cco-hint" style={{ marginTop: 14 }}>A rush fee applies because your deadline is within 14 days. Our studio will confirm feasibility.</div>}
      {!isFinal && <div className="cco-hint" style={{ marginTop: 14 }}>This is an estimate — a few details are still open, so the confirmed price may shift slightly.</div>}
    </>
  );
}
