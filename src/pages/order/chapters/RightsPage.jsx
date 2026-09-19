import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";
import TextField from "../components/TextField.jsx";

export default function RightsPage() {
  const { state, setState } = useOrder();
  const p = state.permissions;
  const set = (patch) => setState((prev) => ({ ...prev, permissions: { ...prev.permissions, ...patch } }));

  return (
    <>
      <div className="cco-field">
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: "13px", color: "var(--cco-paper)", cursor: "pointer" }}>
          <input type="checkbox" checked={p.referenceRights} onChange={(e) => set({ referenceRights: e.target.checked })} />
          <span>I confirm that I have permission to provide the uploaded photographs and reference material for this commission.</span>
        </label>
      </div>

      <ChipGroup
        label="May Citadel Chronicles display the completed artwork in its gallery, website, portfolio or social media?"
        options={["Yes", "No", "Ask me before publishing"]}
        selected={p.portfolio}
        onChange={(v) => set({ portfolio: v })}
      />

      <ChipGroup
        label="Intended use"
        options={["Personal Use", "Commercial Use"]}
        selected={p.commercialUse === "commercial" ? "Commercial Use" : "Personal Use"}
        onChange={(v) => set({ commercialUse: v === "Commercial Use" ? "commercial" : "personal" })}
      />

      {p.commercialUse === "commercial" && (
        <TextField label="Tell us about the intended commercial use" textarea value={p.usageDetail} onChange={(v) => set({ usageDetail: v })} />
      )}
    </>
  );
}
