import React, { useState } from "react";
import { useOrder } from "../state/OrderContext.jsx";
import { computePricing, inr } from "../data/pricing.js";
import ChipGroup from "../components/ChipGroup.jsx";

const METHOD_LABELS = { upi: "UPI", card: "Card", netbanking: "Net Banking" };

export default function PaymentPage({ goTo, current }) {
  const { state, setState } = useOrder();
  const [busy, setBusy] = useState(false);
  const pr = computePricing(state);

  function pay() {
    setBusy(true);
    setState((prev) => ({ ...prev, payment: { ...prev.payment, status: "verifying" } }));

    // ⚠️ Simulation only — no gateway is connected yet. When you wire in a
    // real provider (e.g. Razorpay), replace this timeout with the
    // provider's checkout call, and only flip payment.status to "paid"
    // after your backend verifies the payment server-side. Never trust a
    // client-side success callback alone.
    setTimeout(() => {
      const now = new Date();
      const num = 1000 + Math.floor(Math.random() * 8999);
      const orderId = `CC-${now.getFullYear()}-${String(num).padStart(5, "0")}`;
      const invoiceNumber = `CC-${now.getFullYear()}-${String(num).slice(-4).padStart(4, "0")}`;

      setState((prev) => ({
        ...prev,
        orderId,
        payment: { ...prev.payment, status: "paid", amount: pr.total, transactionId: "TXN" + Date.now().toString().slice(-10) },
        invoice: { number: invoiceNumber, generatedAt: now.toISOString() },
        finalPricing: pr
      }));
      setBusy(false);
      goTo(current + 1);
    }, 1600);
  }

  return (
    <>
      <p className="cco-step-subtitle">Your commission begins the moment payment is confirmed.</p>

      <div className="cco-panel">
        <h3>Amount due</h3>
        <div style={{ fontFamily: "var(--cco-serif)", fontSize: 26, color: "var(--cco-gold-2)" }}>{inr(pr.total)}</div>
      </div>

      <ChipGroup
        label="Payment method"
        options={["UPI", "Card", "Net Banking"]}
        selected={METHOD_LABELS[state.payment.method]}
        onChange={(v) => setState((prev) => ({ ...prev, payment: { ...prev.payment, method: v.toLowerCase().replace(" banking", "").replace(" ", "") } }))}
      />

      <div style={{ marginTop: 24 }}>
        {!busy ? (
          <>
            <button className="cco-btn cco-btn-primary" onClick={pay}>
              Pay {inr(pr.total)}
            </button>
            <div className="cco-hint" style={{ marginTop: 12 }}>
              This studio has no live payment gateway connected yet — this step simulates the flow so a provider such as Razorpay can be wired in
              directly here. All server-side verification and status updates would happen after that integration.
            </div>
          </>
        ) : (
          <button className="cco-btn cco-btn-primary" disabled>
            <span className="cco-spinner" /> Verifying payment…
          </button>
        )}
      </div>
    </>
  );
}
