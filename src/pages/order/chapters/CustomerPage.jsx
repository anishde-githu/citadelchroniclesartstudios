import React from "react";
import { useOrder } from "../state/OrderContext.jsx";
import TextField from "../components/TextField.jsx";
import SelectField from "../components/SelectField.jsx";

export default function CustomerPage() {
  const { state, setState } = useOrder();
  const c = state.customer;
  const set = (patch) => setState((prev) => ({ ...prev, customer: { ...prev.customer, ...patch } }));

  return (
    <>
      <p className="cco-step-subtitle">So we know who we're creating this for.</p>
      <div className="cco-grid-2">
        <TextField label="Full name" value={c.name} onChange={(v) => set({ name: v })} dictation={false} />
        <TextField label="Email" type="email" value={c.email} onChange={(v) => set({ email: v })} dictation={false} />
      </div>
      <div className="cco-grid-2">
        <TextField label="Phone / WhatsApp" type="tel" value={c.phone} onChange={(v) => set({ phone: v })} dictation={false} />
        <SelectField
          label="Preferred communication"
          options={["WhatsApp", "Email", "Phone"]}
          value={c.preferredContact}
          onChange={(v) => set({ preferredContact: v })}
        />
      </div>
      <div className="cco-grid-3">
        <TextField label="City" value={c.city} onChange={(v) => set({ city: v })} dictation={false} />
        <TextField label="State" value={c.state} onChange={(v) => set({ state: v })} dictation={false} />
        <TextField label="Country" value={c.country} onChange={(v) => set({ country: v })} dictation={false} />
      </div>
      <TextField
        label="Instagram or social handle (optional)"
        value={c.social}
        onChange={(v) => set({ social: v })}
        placeholder="@yourhandle"
        dictation={false}
      />
    </>
  );
}
