import React from "react";

export default function FooterNav({ current, total, onBack, onContinue, showBack, continueLabel = "Continue", continueDisabled = false }) {
  return (
    <div className="cco-footer-nav">
      <div className="cco-footer-nav-inner">
        {showBack ? (
          <button className="cco-btn cco-btn-ghost cco-btn-sm" onClick={onBack}>
            Back
          </button>
        ) : (
          <span />
        )}
        <div className="cco-nav-right">
          <span className="cco-step-count">
            Chapter {current + 1} of {total}
          </span>
          <button className="cco-btn cco-btn-primary" onClick={onContinue} disabled={continueDisabled}>
            {continueDisabled && <span className="cco-spinner" />} {continueLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
