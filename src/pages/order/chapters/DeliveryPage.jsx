import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import ChipGroup from "../components/ChipGroup.jsx";
import TextField from "../components/TextField.jsx";

export default function DeliveryPage() {
  const { state, setState } = useOrder();
  const d = state.delivery;
  const set = (patch) => setState((prev) => ({ ...prev, delivery: { ...prev.delivery, ...patch } }));
  const setProduction = (patch) => setState((prev) => ({ ...prev, production: { ...prev.production, ...patch } }));

  if (state.order.format === "digital") {
    return (
      <>
        <p className="cco-step-subtitle">Where should we deliver your artwork?</p>
        <ChipGroup
          label="Delivery platform"
          options={["Email", "Google Drive", "Dropbox", "WeTransfer", "WhatsApp", "Telegram", "Other"]}
          selected={d.digitalPlatform}
          onChange={(v) => set({ digitalPlatform: v })}
        />
        <TextField
          label="Account or contact for delivery"
          value={d.digitalContact}
          onChange={(v) => set({ digitalContact: v })}
          placeholder="Email address, Drive link, or phone number"
          dictation={false}
        />
        <div className="cco-divider" />
        <label className="cco-field-label" style={{ display: "block", marginBottom: 12 }}>
          Which versions would you like?
        </label>
        <ChipGroup
          options={["Full Resolution", "Instagram Post", "Instagram Story", "Wallpaper", "Print Version", "Transparent Background", "Other"]}
          selected={state.production.extraFormats}
          onChange={(v) => setProduction({ extraFormats: v })}
          multiple
        />
      </>
    );
  }

  const showAddressFields = d.method === "Home Delivery" || d.method === "Exhibition/Event Delivery" || d.method === "Other";

  return (
    <>
      <p className="cco-step-subtitle">Where should we send the finished piece?</p>
      <ChipGroup
        label="Delivery method"
        options={["Home Delivery", "Studio Pickup", "Exhibition/Event Delivery", "Other"]}
        selected={d.method}
        onChange={(v) => set({ method: v })}
      />

      {showAddressFields && (
        <>
          <div className="cco-grid-2">
            <TextField label="Recipient name" value={d.recipientName} onChange={(v) => set({ recipientName: v })} dictation={false} />
            <TextField label="Phone" type="tel" value={d.phone} onChange={(v) => set({ phone: v })} dictation={false} />
          </div>
          <TextField label="Address" textarea value={d.address} onChange={(v) => set({ address: v })} />
          <div className="cco-grid-3">
            <TextField label="City" value={d.city} onChange={(v) => set({ city: v })} dictation={false} />
            <TextField label="State" value={d.state} onChange={(v) => set({ state: v })} dictation={false} />
            <TextField label="PIN code" value={d.pin} onChange={(v) => set({ pin: v })} dictation={false} />
          </div>
          <TextField label="Country" value={d.country} onChange={(v) => set({ country: v })} dictation={false} />
          <TextField label="Delivery instructions (optional)" textarea value={d.instructions} onChange={(v) => set({ instructions: v })} />
        </>
      )}
    </>
  );
}
