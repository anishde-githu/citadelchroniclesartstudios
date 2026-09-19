import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import Uploader from "../components/Uploader.jsx";

export default function InspirationPage() {
  const { state, setState } = useOrder();

  return (
    <>
      <p className="cco-step-subtitle">
        Upload a few sample images that show the style, lighting, colour, composition or mood you want. These are inspiration, not photos of your
        subject — around 3 to 8 works best.
      </p>
      <span className="cco-badge">Inspiration / sample — not your reference photos</span>
      <div style={{ height: 20 }} />
      <Uploader
        list={state.inspirations}
        onChange={(list) => setState((prev) => ({ ...prev, inspirations: list }))}
        allowPrimary={false}
        notePlaceholder='What do you like about this one? e.g. "the lighting"'
        dzTitle="Drag inspiration images here, or browse"
        dzHint="3–8 images work best."
      />
    </>
  );
}
