import React from "react";
import { Link } from "react-router-dom";
import { Calendar, CheckCircle2, Download, PlusCircle } from "lucide-react";

function buildReadableSummaryText(payload) {
  const lines = [
    "CITADEL CHRONICLES ART STUDIOS — COMMISSION REQUEST",
    "==================================================",
    `Order Reference : ${payload.order_reference}`,
    `Submitted On    : ${new Date(payload.submitted_at).toLocaleString()}`,
    `Status          : Pending Studio Review`,
    "",
    `SERVICE         : ${payload.service.name}`,
    "",
    "QUESTIONNAIRE RESPONSES",
    "-----------------------",
    ...Object.entries(payload.questionnaire_responses || {}).map(([k, v]) => {
      const val =
        v && typeof v === "object" && !Array.isArray(v)
          ? v.preset === "Custom Dimensions"
            ? `${v.width} x ${v.height} ${v.unit}`
            : v.preset || JSON.stringify(v)
          : Array.isArray(v)
          ? v.join(", ")
          : String(v || "—");
      return `${k}: ${val}`;
    }),
    "",
    "REFERENCE FILES",
    "---------------",
    payload.reference_files.length > 0
      ? payload.reference_files
          .map((f, i) => `${i + 1}. ${f.name}${f.note ? ` — ${f.note}` : ""}`)
          .join("\n")
      : "None uploaded",
    "",
    "IDEA BOARD ATTACHMENT",
    "---------------------",
    payload.idea_board_attachment
      ? `${payload.idea_board_attachment.title} (${payload.idea_board_attachment.element_count} elements)`
      : "None",
    "",
    "CUSTOMER",
    "--------",
    `Name            : ${payload.customer.full_name}`,
    `Email           : ${payload.customer.email}`,
    `Phone           : ${payload.customer.phone}`,
    `Location        : ${payload.customer.city}, ${payload.customer.country}`,
    `Preferred Mode  : ${payload.customer.preferred_communication}`,
  ];

  if (payload.customer.delivery_address) {
    lines.push(
      `Delivery Address: ${payload.customer.delivery_address.street_address} ${payload.customer.delivery_address.postal_code}`
    );
  }
  lines.push("", "Note: Final quotation and schedule will be confirmed after studio review.");
  return lines.join("\n");
}

export default function OrderConfirmationStep({ submission, onStartNew }) {
  if (!submission) return null;

  const summaryText = buildReadableSummaryText(submission);

  function handleDownloadSummary() {
    const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${submission.order_reference}-brief.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="cco-confirm-wrap cco-fade-in">
      <div className="cco-confirm-hero">
        <div className="cco-confirm-emblem">
          <CheckCircle2 size={30} strokeWidth={1.6} />
        </div>
        <h1>Your creative vision has reached Citadel Chronicles.</h1>
        <p>
          Your commission request has been successfully submitted. Our team will review your
          requirements and get in touch with you regarding the next steps.
        </p>
      </div>

      <div className="cco-order-id-box">
        <div>
          <div className="cco-label">Commission Reference</div>
          <div className="cco-val">{submission.order_reference}</div>
        </div>
        <span className="cco-status-pill">Pending Studio Review</span>
      </div>

      <div className="cco-panel">
        <div className="cco-review-row">
          <span className="cco-rv-label">Service</span>
          <span className="cco-rv-val">{submission.service.name}</span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Submitted on</span>
          <span className="cco-rv-val">
            <Calendar size={12} style={{ marginRight: 6, verticalAlign: "middle" }} />
            {new Date(submission.submitted_at).toLocaleString()}
          </span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">References attached</span>
          <span className="cco-rv-val">{submission.reference_files.length}</span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Idea Board sketch</span>
          <span className="cco-rv-val">
            {submission.idea_board_attachment ? "Attached" : "None"}
          </span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Preferred communication</span>
          <span className="cco-rv-val">{submission.customer.preferred_communication}</span>
        </div>
      </div>

      <div className="cco-confirm-actions">
        <button type="button" className="cco-btn cco-btn-primary" onClick={handleDownloadSummary}>
          <Download size={14} /> Download Commission Brief
        </button>
        <button type="button" className="cco-btn cco-btn-ghost" onClick={onStartNew}>
          <PlusCircle size={14} /> Start Another Commission
        </button>
        <Link className="cco-btn cco-btn-ghost" to="/" style={{ textDecoration: "none" }}>
          Return to Website
        </Link>
      </div>

      <details className="cco-brief">
        <summary>View submitted commission brief</summary>
        <div className="cco-brief-body">{summaryText}</div>
      </details>

      <div className="cco-brand-line">
        <div className="cco-quote">Creations Beyond Imagination.</div>
        <div
          style={{
            fontFamily: "var(--cco-serif)",
            fontSize: 15,
            color: "var(--cco-white)",
            marginTop: 12,
          }}
        >
          Citadel Chronicles Art Studios
        </div>
        <div className="cco-tag2">Kolkata, India</div>
      </div>
    </div>
  );
}
