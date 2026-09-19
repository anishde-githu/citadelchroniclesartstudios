import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";
import TextField from "../components/TextField.jsx";
import { cap } from "../data/extraction.js";

export default function CreativePage() {
  const { state, setState } = useOrder();
  const cr = state.creative;
  const set = (patch) => setState((prev) => ({ ...prev, creative: { ...prev.creative, ...patch } }));

  return (
    <>
      <p className="cco-step-subtitle">Only answer what feels relevant — skip anything you're unsure about.</p>

      <ChipGroup
        label="Style"
        options={["Realistic", "Cinematic", "Classical", "Contemporary", "Minimal", "Abstract", "Artist Interpretation", "Custom"]}
        selected={cr.style ? cap(cr.style) : ""}
        onChange={(v) => set({ style: v.toLowerCase() })}
      />
      <ChipGroup
        label="Mood"
        options={["Emotional", "Romantic", "Dramatic", "Peaceful", "Nostalgic", "Grand", "Mysterious", "Joyful"]}
        selected={cr.mood ? cap(cr.mood) : ""}
        onChange={(v) => set({ mood: v.toLowerCase() })}
      />
      <ChipGroup
        label="Colour"
        options={["Warm", "Cool", "Monochrome", "Vibrant", "Muted", "Dark + Gold", "Custom"]}
        selected={cr.colour}
        onChange={(v) => set({ colour: v })}
      />
      <ChipGroup
        label="Composition"
        options={["Close-up", "Medium", "Full body", "Wide", "Central", "Custom"]}
        selected={cr.composition}
        onChange={(v) => set({ composition: v })}
      />

      <TextField
        label="What must be included?"
        textarea
        value={cr.mustInclude}
        onChange={(v) => set({ mustInclude: v })}
        placeholder="e.g. my grandmother's necklace, the garden gate"
      />
      <TextField label="Anything you definitely do not want included?" textarea value={cr.mustExclude} onChange={(v) => set({ mustExclude: v })} />
      <TextField
        label="What story should this artwork tell?"
        textarea
        value={cr.storyTelling}
        onChange={(v) => set({ storyTelling: v })}
        placeholder="In one or two sentences — what should someone feel looking at it?"
      />
    </>
  );
}
