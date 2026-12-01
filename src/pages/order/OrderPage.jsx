import React, { useEffect, useMemo, useRef, useState } from "react";
import { Layers, RotateCcw } from "lucide-react";
import "./order.css";

import Rail from "./components/Rail.jsx";
import TopBar from "./components/TopBar.jsx";
import FooterNav from "./components/FooterNav.jsx";
import CategoryShowcase from "./components/CategoryShowcase.jsx";
import DynamicStepRenderer from "./components/DynamicStepRenderer.jsx";
import IdeaBoardStep from "./components/IdeaBoardStep.jsx";
import CustomerDetailsStep from "./components/CustomerDetailsStep.jsx";
import OrderReviewStep from "./components/OrderReviewStep.jsx";
import OrderConfirmationStep from "./components/OrderConfirmationStep.jsx";

import { getCategoryById } from "./data/categories.js";
import { isSupabaseConfigured } from "../../services/supabase";
import { submitCommissionRemote } from "../../services/api";
import {
  buildWizardSteps,
  requiresPhysicalDelivery,
  validateCustomerStep,
  validateDynamicStep,
} from "./data/questionnaires.js";
import {
  INITIAL_DRAFT,
  buildCommissionPayload,
  clearDraft,
  clearIdeaBoardOrderContext,
  clearPendingOrderSketch,
  generateDraftId,
  generateOrderReference,
  loadDraft,
  persistSubmittedCommission,
  readIdeaBoardOrderContext,
  readPendingOrderSketch,
  saveDraft,
  setIdeaBoardOrderContext,
} from "./data/storage.js";

function initializeOrderState() {
  const draft = loadDraft();
  const pendingSketch = readPendingOrderSketch();
  const boardContext = readIdeaBoardOrderContext();

  let nextDraft = draft;
  if (pendingSketch) {
    nextDraft = {
      ...draft,
      ideaBoardAttachment: pendingSketch,
    };
    clearPendingOrderSketch();
    saveDraft(nextDraft);
  }

  if (boardContext) {
    clearIdeaBoardOrderContext();
  }

  return {
    draft: nextDraft,
    arrivedWithSketch: Boolean(pendingSketch),
    returnedFromBoardStep:
      boardContext && typeof boardContext.stepIndex === "number" ? boardContext.stepIndex : null,
  };
}

export default function OrderPage() {
  const submittingRef = useRef(false);
  const initialBoot = useMemo(() => initializeOrderState(), []);
  const [draft, setDraft] = useState(initialBoot.draft);
  const [current, setCurrent] = useState(() => {
    if (initialBoot.returnedFromBoardStep !== null && initialBoot.draft.categoryId) {
      return initialBoot.returnedFromBoardStep;
    }
    return initialBoot.draft.stepIndex || 0;
  });
  const [maxVisited, setMaxVisited] = useState(() => Math.max(0, initialBoot.draft.stepIndex || 0));
  const [error, setError] = useState("");
  const [draftNotice, setDraftNotice] = useState(
    initialBoot.arrivedWithSketch ? "Idea Board concept attached to your draft." : ""
  );
  const [submission, setSubmission] = useState(null);

  const category = useMemo(() => getCategoryById(draft.categoryId), [draft.categoryId]);
  const steps = useMemo(() => buildWizardSteps(category), [category]);
  const safeCurrent = Math.min(current, Math.max(0, steps.length - 1));
  const step = steps[safeCurrent];
  const needsPhysicalDelivery = useMemo(
    () => requiresPhysicalDelivery(category, draft.answers),
    [category, draft.answers]
  );

  // Persist draft automatically whenever it changes (unless already submitted)
  useEffect(() => {
    if (submission) return;
    const res = saveDraft({ ...draft, stepIndex: safeCurrent });
    if (res.ok && !draftNotice) {
      setDraftNotice("Draft saved");
    }
  }, [draft, safeCurrent, submission, draftNotice]);

  useEffect(() => {
    if (!draftNotice) return undefined;
    const t = window.setTimeout(() => setDraftNotice(""), 2600);
    return () => window.clearTimeout(t);
  }, [draftNotice]);

  function goTo(index) {
    const target = Math.max(0, Math.min(steps.length - 1, index));
    setCurrent(target);
    setMaxVisited((prev) => Math.max(prev, target));
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSelectCategory(cat) {
    setError("");
    setDraft((prev) => {
      const switching = prev.categoryId && prev.categoryId !== cat.id;
      return {
        ...prev,
        categoryId: cat.id,
        answers: switching ? {} : prev.answers,
        declarationAccepted: false,
      };
    });
    if (draft.categoryId !== cat.id) {
      setMaxVisited(0);
    }
  }

  function handleAnswerChange(fieldId, value) {
    setError("");
    setDraft((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [fieldId]: value,
      },
    }));
  }

  function handleReferencesChange(updater) {
    setError("");
    setDraft((prev) => ({
      ...prev,
      references:
        typeof updater === "function" ? updater(prev.references) : updater,
    }));
  }

  function handlePrepareOpenIdeaBoard() {
    const activeSteps = buildWizardSteps(category);
    const ideaStepIndex = activeSteps.findIndex((s) => s.kind === "ideaboard");
    const nextDraft = { ...draft, stepIndex: ideaStepIndex > -1 ? ideaStepIndex : safeCurrent };
    saveDraft(nextDraft);
    setIdeaBoardOrderContext({
      draftId: nextDraft.draftId,
      categoryId: category?.id || "",
      categoryName: category?.name || "",
      stepIndex: ideaStepIndex > -1 ? ideaStepIndex : safeCurrent,
    });
  }

  async function handleSubmitOrder() {
    if (submittingRef.current) return;
    if (!draft.declarationAccepted) {
      setError("Please confirm the studio review notice before submitting your commission.");
      return;
    }

    const orderReference = generateOrderReference();
    const submittedAt = new Date().toISOString();
    const payload = buildCommissionPayload({
      orderReference,
      submittedAt,
      category,
      answers: draft.answers,
      references: draft.references,
      ideaBoardAttachment: draft.ideaBoardAttachment,
      customer: draft.customer,
      requiresPhysicalDelivery: needsPhysicalDelivery,
    });

    if (isSupabaseConfigured) {
      submittingRef.current = true;
      try {
        await submitCommissionRemote(payload, draft.references, draft.ideaBoardAttachment);
      } catch (err) {
        console.error(err);
        submittingRef.current = false;
        setError("We couldn't send your commission to the studio. Your answers are still saved on this device. Please check your connection and try again.");
        return;
      }
      submittingRef.current = false;
    }
    persistSubmittedCommission(payload);
    clearDraft();
    clearIdeaBoardOrderContext();
    setSubmission(payload);
    goTo(steps.length - 1);
  }

  function handleContinue() {
    if (!step) return;

    if (step.kind === "category") {
      if (!category) {
        setError("Please select a creative category to begin.");
        return;
      }
      goTo(1);
      return;
    }

    if (step.kind === "customer") {
      const err = validateCustomerStep(draft.customer, needsPhysicalDelivery);
      if (err) {
        setError(err);
        return;
      }
      goTo(safeCurrent + 1);
      return;
    }

    if (step.kind === "review") {
      handleSubmitOrder();
      return;
    }

    if (step.fields && step.fields.length > 0) {
      const err = validateDynamicStep(step, draft.answers);
      if (err) {
        setError(err);
        return;
      }
    }

    goTo(safeCurrent + 1);
  }

  function handleResetDraft() {
    clearDraft();
    clearIdeaBoardOrderContext();
    const fresh = { ...INITIAL_DRAFT, draftId: generateDraftId() };
    setDraft(fresh);
    setSubmission(null);
    setCurrent(0);
    setMaxVisited(0);
    setError("");
    setDraftNotice("Started a fresh commission");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const isWideStage = step?.kind === "category";

  return (
    <div className="cco-root">
      <div className="cco-app">
        {!submission && (
          <Rail
            steps={steps}
            current={safeCurrent}
            maxVisited={maxVisited}
            categoryName={category?.name}
            onJump={goTo}
          />
        )}

        <div className="cco-main-wrap">
          {!submission && (
            <TopBar steps={steps} current={safeCurrent} categoryName={category?.name} />
          )}

          <div className="cco-stage">
            <div
              className={`cco-stage-inner cco-fade-in ${isWideStage ? "cco-stage-inner--wide" : ""}`}
              key={`${category?.id || "none"}-${step?.id || "done"}`}
            >
              {step?.kind !== "confirmation" && (
                <div className="cco-step-header">
                  <div className="cco-step-meta-row">
                    <div className="cco-chapter-eyebrow">
                      {category
                        ? `${category.name} · Step ${safeCurrent + 1} of ${steps.length}`
                        : "Citadel Chronicles · Production Studio"}
                    </div>

                    {(draft.categoryId || draft.ideaBoardAttachment || draft.references.length > 0) && (
                      <button
                        type="button"
                        className="cco-reset-link"
                        onClick={handleResetDraft}
                        title="Clear current draft and start over"
                      >
                        <RotateCcw size={12} /> Reset draft
                      </button>
                    )}
                  </div>

                  <h1 className="cco-step-title">{step?.title}</h1>
                  {step?.subtitle && <p className="cco-step-subtitle">{step.subtitle}</p>}
                </div>
              )}

              {step?.kind === "category" && draft.ideaBoardAttachment && (
                <div className="cco-guidance-box" style={{ marginBottom: 24 }}>
                  <Layers size={16} />
                  <span>
                    Your Idea Board concept is attached and ready. Select a service category below
                    to tailor your commission questionnaire.
                  </span>
                </div>
              )}

              {error && <div className="cco-banner">{error}</div>}

              {step?.kind === "category" && (
                <CategoryShowcase selectedId={draft.categoryId} onSelect={handleSelectCategory} />
              )}

              {step &&
                !["category", "ideaboard", "customer", "review", "confirmation"].includes(
                  step.kind
                ) && (
                  <DynamicStepRenderer
                    step={step}
                    answers={draft.answers}
                    onAnswerChange={handleAnswerChange}
                    references={draft.references}
                    onReferencesChange={handleReferencesChange}
                  />
                )}

              {step?.kind === "ideaboard" && (
                <IdeaBoardStep
                  category={category}
                  attachment={draft.ideaBoardAttachment}
                  onAttach={(item) =>
                    setDraft((prev) => ({ ...prev, ideaBoardAttachment: item }))
                  }
                  onDetach={() =>
                    setDraft((prev) => ({ ...prev, ideaBoardAttachment: null }))
                  }
                  onPrepareOpenIdeaBoard={handlePrepareOpenIdeaBoard}
                  onContinueDirect={() => goTo(safeCurrent + 1)}
                />
              )}

              {step?.kind === "customer" && (
                <CustomerDetailsStep
                  customer={draft.customer}
                  onChange={(customer) => setDraft((prev) => ({ ...prev, customer }))}
                  needsPhysicalDelivery={needsPhysicalDelivery}
                />
              )}

              {step?.kind === "review" && (
                <OrderReviewStep
                  category={category}
                  steps={steps}
                  answers={draft.answers}
                  references={draft.references}
                  ideaBoardAttachment={draft.ideaBoardAttachment}
                  customer={draft.customer}
                  needsPhysicalDelivery={needsPhysicalDelivery}
                  declarationAccepted={draft.declarationAccepted}
                  onToggleDeclaration={(checked) => {
                    setError("");
                    setDraft((prev) => ({ ...prev, declarationAccepted: checked }));
                  }}
                  onEditStep={goTo}
                />
              )}

              {step?.kind === "confirmation" && (
                <OrderConfirmationStep submission={submission} onStartNew={handleResetDraft} />
              )}
            </div>
          </div>

          {step && !step.noFooter && (
            <FooterNav
              current={safeCurrent}
              total={steps.length}
              onBack={() => goTo(safeCurrent - 1)}
              onContinue={handleContinue}
              onSkip={() => goTo(safeCurrent + 1)}
              showBack={safeCurrent > 0}
              showSkip={Boolean(step.optionalStep)}
              draftSavedLabel={draftNotice}
              continueLabel={
                step.kind === "review"
                  ? "Submit Commission Request"
                  : step.kind === "category"
                  ? category
                    ? `Continue with ${category.name}`
                    : "Select a Service"
                  : "Continue"
              }
              continueDisabled={step.kind === "category" && !category}
            />
          )}
        </div>
      </div>
    </div>
  );
}
