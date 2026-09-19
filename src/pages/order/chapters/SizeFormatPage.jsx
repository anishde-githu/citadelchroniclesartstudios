import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";
import { SIZE_FEE_PHYSICAL, QUALITY_FEE_DIGITAL, FRAME_FEE } from "../data/pricing.js";

export default function SizeFormatPage() {
  const { state, setState } = useOrder();
  const p = state.production;
  const set = (patch) => setState((prev) => ({ ...prev, production: { ...prev.production, ...patch } }));

  if (state.order.format === "physical") {
    return (
      <>
        <p className="cco-step-subtitle">Tell us how you'd like the finished piece produced.</p>
        <ChipGroup label="Medium" options={["Canvas", "Paper", "Board", "Other"]} selected={p.medium} onChange={(v) => set({ medium: v })} />
        <ChipGroup label="Size" options={Object.keys(SIZE_FEE_PHYSICAL)} selected={p.size} onChange={(v) => set({ size: v })} />
        <ChipGroup label="Orientation" options={["Portrait", "Landscape", "Square", "Custom"]} selected={p.orientation} onChange={(v) => set({ orientation: v })} />
        <ChipGroup label="Frame" options={Object.keys(FRAME_FEE)} selected={p.frame} onChange={(v) => set({ frame: v })} />
      </>
    );
  }

  return (
    <>
      <p className="cco-step-subtitle">Tell us how you'd like to receive the file.</p>
      <ChipGroup
        label="File format"
        options={["JPG", "PNG", "TIFF", "PDF", "PSD", "SVG", "Other"]}
        selected={p.digitalFormat}
        onChange={(v) => set({ digitalFormat: v })}
      />
      <ChipGroup label="Quality" options={Object.keys(QUALITY_FEE_DIGITAL)} selected={p.quality} onChange={(v) => set({ quality: v })} />
    </>
  );
}
