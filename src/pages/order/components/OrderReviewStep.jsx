import React from "react";
import { Check, Edit3, FileText, Layers, ShieldCheck } from "lucide-react";
import { formatFieldValue, isFieldVisible } from "../data/questionnaires.js";

export default function OrderReviewStep({
  category,
  steps,
  answers,
  references,
  ideaBoardAttachment,
  customer,
  needsPhysicalDelivery,
  declarationAccepted,
  onToggleDeclaration,
  onEditStep,
}) {
  const questionnaireSteps = steps.filter(
    (s) => s.kind !== "category" && s.kind !== "customer" && s.kind !== "review" && s.kind !== "confirmation"
  );

  return (
    <div className="cco-review-step">
      {/* Service Header Card */}
      <div className="cco-panel cco-review-panel">
        <div className="cco-review-panel-head">
          <div>
            <div className="cco-cat-eyebrow">Selected Service</div>
            <h3>{category?.name}</h3>
            <p className="cco-hint" style={{ margin: "4px 0 0" }}>
              {category?.shortDesc}
            </p>
          </div>
          <button
            type="button"
            className="cco-btn cco-btn-ghost cco-btn-sm"
            onClick={() => onEditStep(0)}
          >
            <Edit3 size={12} /> Change
          </button>
        </div>
      </div>

      {/* Dynamic Questionnaire Sections */}
      {questionnaireSteps.map((step) => {
        const stepIndex = steps.findIndex((s) => s.id === step.id);

        if (step.kind === "ideaboard") {
          return (
            <div className="cco-panel cco-review-panel" key={step.id}>
              <div className="cco-review-panel-head">
                <h3>Idea Board Concept</h3>
                <button
                  type="button"
                  className="cco-btn cco-btn-ghost cco-btn-sm"
                  onClick={() => onEditStep(stepIndex)}
                >
                  <Edit3 size={12} /> {ideaBoardAttachment ? "Edit" : "Attach"}
                </button>
              </div>
              {ideaBoardAttachment ? (
                <div className="cco-review-board">
                  {ideaBoardAttachment.previewDataUrl && (
                    <img
                      src={ideaBoardAttachment.previewDataUrl}
                      alt="Idea Board attachment"
                      className="cco-review-board-img"
                    />
                  )}
                  <div className="cco-review-board-meta">
                    <Layers size={15} style={{ color: "var(--cco-gold-2)" }} />
                    <span>
                      {ideaBoardAttachment.title || "Studio Idea Board Concept"} (
                      {ideaBoardAttachment.elementCount || 0} elements)
                    </span>
                  </div>
                </div>
              ) : (
                <p className="cco-hint" style={{ margin: 0 }}>
                  Direct commission chosen — no Idea Board sketch attached.
                </p>
              )}
            </div>
          );
        }

        const visibleFields = (step.fields || []).filter((f) => isFieldVisible(f, answers));
        const hasRefs = step.kind === "references";

        return (
          <div className="cco-panel cco-review-panel" key={step.id}>
            <div className="cco-review-panel-head">
              <h3>{step.title}</h3>
              <button
                type="button"
                className="cco-btn cco-btn-ghost cco-btn-sm"
                onClick={() => onEditStep(stepIndex)}
              >
                <Edit3 size={12} /> Edit
              </button>
            </div>

            {hasRefs && (
              <div className="cco-review-refs">
                {references.length === 0 ? (
                  <div className="cco-review-row">
                    <span className="cco-rv-label">Uploaded files</span>
                    <span className="cco-rv-val">None uploaded</span>
                  </div>
                ) : (
                  <div className="cco-review-ref-grid">
                    {references.map((ref) => (
                      <div key={ref.id} className="cco-review-ref-item">
                        {ref.isImage && ref.dataUrl ? (
                          <img src={ref.dataUrl} alt={ref.name} />
                        ) : (
                          <div className="cco-review-ref-doc">
                            <FileText size={18} />
                          </div>
                        )}
                        <div className="cco-review-ref-text">
                          <strong>{ref.name}</strong>
                          {ref.note && <span>{ref.note}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {visibleFields.map((field) => {
              const formatted = formatFieldValue(field, answers[field.id]);
              return (
                <div className="cco-review-row" key={field.id}>
                  <span className="cco-rv-label">{field.label}</span>
                  <span className="cco-rv-val">{formatted || "—"}</span>
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Customer Details */}
      <div className="cco-panel cco-review-panel">
        <div className="cco-review-panel-head">
          <h3>Customer & Delivery Details</h3>
          <button
            type="button"
            className="cco-btn cco-btn-ghost cco-btn-sm"
            onClick={() => onEditStep(steps.findIndex((s) => s.id === "customer"))}
          >
            <Edit3 size={12} /> Edit
          </button>
        </div>

        <div className="cco-review-row">
          <span className="cco-rv-label">Full name</span>
          <span className="cco-rv-val">{customer.fullName || "—"}</span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Email</span>
          <span className="cco-rv-val">{customer.email || "—"}</span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Phone</span>
          <span className="cco-rv-val">
            {customer.phone ? `${customer.countryCode} ${customer.phone}` : "—"}
          </span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Location</span>
          <span className="cco-rv-val">
            {[customer.city, customer.country].filter(Boolean).join(", ") || "—"}
          </span>
        </div>
        <div className="cco-review-row">
          <span className="cco-rv-label">Preferred communication</span>
          <span className="cco-rv-val">{customer.preferredCommunication || "—"}</span>
        </div>
        {needsPhysicalDelivery && (
          <>
            <div className="cco-review-row">
              <span className="cco-rv-label">Delivery address</span>
              <span className="cco-rv-val">
                {[customer.deliveryAddress, customer.deliveryPostalCode]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </span>
            </div>
            {customer.deliveryInstructions && (
              <div className="cco-review-row">
                <span className="cco-rv-label">Delivery instructions</span>
                <span className="cco-rv-val">{customer.deliveryInstructions}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Declaration */}
      <div className="cco-declaration-box">
        <div className="cco-declaration-head">
          <ShieldCheck size={18} style={{ color: "var(--cco-gold-2)", flexShrink: 0 }} />
          <div>
            <strong>Studio Review & Quotation Notice</strong>
            <p>
              This commission request will be personally reviewed by Citadel Chronicles Art Studios
              before a final quotation, timeline, and project confirmation are issued. No automated
              price or delivery promise is generated here.
            </p>
          </div>
        </div>

        <label className="cco-checkbox-row">
          <input
            type="checkbox"
            checked={declarationAccepted}
            onChange={(e) => onToggleDeclaration(e.target.checked)}
          />
          <span className="cco-checkbox-box" aria-hidden="true">
            {declarationAccepted && <Check size={12} strokeWidth={3} />}
          </span>
          <span>
            I confirm these details represent my creative vision and understand Citadel Chronicles
            will review the brief before confirming final pricing and schedule.
          </span>
        </label>
      </div>
    </div>
  );
}
