import React from "react";
import { Link } from "react-router-dom";
import { useOrder } from "../state/OrderContext.jsx";
import { buildArtistBrief } from "../utils/artistBrief.js";
import { downloadInvoicePdf } from "../utils/pdfInvoice.js";

export default function ConfirmationPage({ goToId }) {
  const { state } = useOrder();

  return (
    <div className="cco-confirm-wrap">
      <div className="cco-confirm-hero">
        <div className="cco-mark">🏛️</div>
        <h1>Your chronicle has begun.</h1>
        <p>Thank you for trusting Citadel Chronicles with your story.</p>
      </div>

      <div className="cco-order-id-box">
        <div>
          <div className="cco-label">Order ID</div>
          <div className="cco-val">{state.orderId}</div>
        </div>
        <span className="cco-status-pill">Order Received</span>
      </div>

      <div className="cco-confirm-actions">
        <button className="cco-btn cco-btn-ghost" onClick={() => goToId("review")}>
          View order
        </button>
        <button className="cco-btn cco-btn-primary" onClick={() => downloadInvoicePdf(state)}>
          Download invoice
        </button>
        <Link className="cco-btn cco-btn-ghost" to="/" style={{ textDecoration: "none" }}>
          Return to website
        </Link>
      </div>

      <details className="cco-brief">
        <summary>Studio brief (internal preview)</summary>
        <div className="cco-brief-body">{buildArtistBrief(state)}</div>
      </details>

      <div className="cco-brand-line">
        <div className="cco-quote">Your Story. Your Art. Your Chronicle.</div>
        <div style={{ fontFamily: "var(--cco-serif)", fontSize: 14, color: "var(--cco-white)", marginTop: 14 }}>Citadel Chronicles Art Studios</div>
        <div className="cco-tag2">Some moments fade. Art remains.</div>
      </div>
    </div>
  );
}
