import React from "react";

export default function FooterNav({
  current,
  total,
  onBack,
  onContinue,
  onSkip,
  showBack,
  showSkip = false,
  continueLabel = "Continue",
  continueDisabled = false,
  draftSavedLabel = "",
}) {
  return (
    <div className="cco-footer-nav">
      <div className="cco-footer-nav-inner">
        <div className="cco-nav-left">
          {showBack ? (
            <button type="button" className="cco-btn cco-btn-ghost cco-btn-sm" onClick={onBack}>
              Previous
            </button>
          ) : (
            <span />
          )}
          {draftSavedLabel && <span className="cco-draft-pill">{draftSavedLabel}</span>}
        </div>

        <div className="cco-nav-right">
          <span className="cco-step-count">
            Step {current + 1} of {total}
          </span>
          {showSkip && (
            <button type="button" className="cco-btn cco-btn-ghost cco-btn-sm" onClick={onSkip}>
              Skip
            </button>
          )}
          <button
            type="button"
            className="cco-btn cco-btn-primary"
            onClick={onContinue}
            disabled={continueDisabled}
          >
            {continueLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
