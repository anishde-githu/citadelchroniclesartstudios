import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import TextField from "../components/TextField.jsx";

export default function StoryPage() {
  const { state, setState } = useOrder();
  return (
    <>
      <p className="cco-step-subtitle">
        Describe your idea in your own words. You don't need to know the technical details — just tell us what you imagine.
      </p>
      <TextField
        textarea
        className="cco-story-area"
        value={state.story}
        onChange={(v) => setState((prev) => ({ ...prev, story: v }))}
        placeholder="I want a cinematic painting of my parents when they were young, sitting together in our old family home…"
      />
      <div className="cco-hint" style={{ marginTop: 2 }}>
        We'll read this once and quietly fill in what we can — you can always correct us later.
      </div>
    </>
  );
}
