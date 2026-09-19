import React, { useState } from "react";
import { OrderProvider, useOrder } from "./state/OrderContext.jsx";
import Rail from "./components/Rail.jsx";
import TopBar from "./components/TopBar.jsx";
import FooterNav from "./components/FooterNav.jsx";
import "./order.css";

import StoryPage from "./chapters/StoryPage.jsx";
import CustomerPage from "./chapters/CustomerPage.jsx";
import OrderTypePage from "./chapters/OrderTypePage.jsx";
import CreativePage from "./chapters/CreativePage.jsx";
import ReferencesPage from "./chapters/ReferencesPage.jsx";
import InspirationPage from "./chapters/InspirationPage.jsx";
import AnalysisPage from "./chapters/AnalysisPage.jsx";
import ConceptPage from "./chapters/ConceptPage.jsx";
import SizeFormatPage from "./chapters/SizeFormatPage.jsx";
import BudgetPage from "./chapters/BudgetPage.jsx";
import DeadlinePage from "./chapters/DeadlinePage.jsx";
import DeliveryPage from "./chapters/DeliveryPage.jsx";
import CommunicationPage from "./chapters/CommunicationPage.jsx";
import RightsPage from "./chapters/RightsPage.jsx";
import ReviewPage from "./chapters/ReviewPage.jsx";
import PricePage from "./chapters/PricePage.jsx";
import PaymentPage from "./chapters/PaymentPage.jsx";
import ConfirmationPage from "./chapters/ConfirmationPage.jsx";

import { validateCustomer, validateOrderType, validateSizeFormat, validateDelivery, validateRights } from "./data/validators.js";
import { fetchAIExtraction, mergeExtraction } from "./data/aiAssistant.js";

const STEPS = [
  { id: "story", title: "Tell us what you'd like to create", Component: StoryPage },
  { id: "customer", title: "A little about you", Component: CustomerPage, validate: validateCustomer },
  { id: "ordertype", title: "What are you commissioning?", Component: OrderTypePage, validate: validateOrderType },
  { id: "creative", title: "Shape the creative direction", Component: CreativePage },
  { id: "references", title: "Your reference photographs", Component: ReferencesPage },
  { id: "inspiration", title: "Show us what you love", Component: InspirationPage },
  { id: "analysis", title: "What we've understood so far", Component: AnalysisPage },
  { id: "concept", title: "Visualize your idea", Component: ConceptPage },
  { id: "sizeformat", title: "Size and format", Component: SizeFormatPage, validate: validateSizeFormat },
  { id: "budget", title: "What's your budget in mind?", Component: BudgetPage },
  { id: "deadline", title: "When do you need it?", Component: DeadlinePage },
  { id: "delivery", title: "Delivery", Component: DeliveryPage, validate: validateDelivery },
  { id: "communication", title: "How should we stay in touch?", Component: CommunicationPage },
  { id: "rights", title: "Rights and permissions", Component: RightsPage, validate: validateRights },
  { id: "review", title: "Your commission, in full", Component: ReviewPage },
  { id: "price", title: "Your price", Component: PricePage },
  { id: "payment", title: "Payment", Component: PaymentPage },
  { id: "confirmation", title: "Your chronicle has begun", Component: ConfirmationPage, noFooter: true }
];

function Wizard() {
  const { state, setState } = useOrder();
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  const step = STEPS[current];

  function goTo(i) {
    setCurrent(Math.max(0, Math.min(STEPS.length - 1, i)));
    setError("");
    window.scrollTo(0, 0);
  }
  function goToId(id) {
    goTo(STEPS.findIndex((s) => s.id === id));
  }
  function back() {
    goTo(current - 1);
  }

  async function handleContinue() {
    // The story chapter has its own flow: it calls the AI assistant before
    // advancing, with an automatic fallback if that call fails.
    if (current === 0) {
      if (!state.story.trim()) {
        setError("Tell us a little about your idea before we continue.");
        return;
      }
      setLoadingAI(true);
      const aiResult = await fetchAIExtraction(state.story);
      const merged = mergeExtraction(aiResult, state.story);
      setState((prev) => ({
        ...prev,
        aiExtracted: merged,
        order: { ...prev.order, type: prev.order.type || merged.type, purpose: prev.order.purpose || merged.purpose },
        creative: { ...prev.creative, mood: prev.creative.mood || merged.mood, style: prev.creative.style || merged.style }
      }));
      setLoadingAI(false);
      goTo(current + 1);
      return;
    }

    if (step.validate) {
      const err = step.validate(state);
      if (err) {
        setError(err);
        return;
      }
    }
    goTo(current + 1);
  }

  return (
    <div className="cco-app">
      <Rail steps={STEPS} current={current} onJump={goTo} />
      <div className="cco-main-wrap">
        <TopBar steps={STEPS} current={current} />
        <div className="cco-stage">
          <div className="cco-stage-inner cco-fade-in" key={step.id}>
            <div className="cco-chapter-eyebrow">Chapter {current + 1}</div>
            <h1 className="cco-step-title">{step.title}</h1>
            {error && <div className="cco-banner">{error}</div>}
            <step.Component goTo={goTo} goToId={goToId} current={current} />
          </div>
        </div>
        {!step.noFooter && (
          <FooterNav
            current={current}
            total={STEPS.length}
            onBack={back}
            onContinue={handleContinue}
            showBack={current > 0}
            continueLabel={loadingAI ? "Reading your story…" : "Continue"}
            continueDisabled={loadingAI}
          />
        )}
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <div className="cco-root">
      <OrderProvider>
        <Wizard />
      </OrderProvider>
    </div>
  );
}
