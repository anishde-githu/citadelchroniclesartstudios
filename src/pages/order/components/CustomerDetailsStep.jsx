import React from "react";
import { MapPin, Truck } from "lucide-react";
import TextField from "./TextField.jsx";
import ChipGroup from "./ChipGroup.jsx";

const COUNTRY_CODES = [
  { code: "+91", label: "India (+91)" },
  { code: "+1", label: "USA / Canada (+1)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+65", label: "Singapore (+65)" },
  { code: "+49", label: "Germany (+49)" },
  { code: "+33", label: "France (+33)" },
  { code: "+81", label: "Japan (+81)" },
  { code: "+", label: "Other" },
];

const COMMUNICATION_METHODS = [
  "WhatsApp",
  "Email",
  "Phone Call",
  "Video Consultation",
];

export default function CustomerDetailsStep({ customer, onChange, needsPhysicalDelivery }) {
  const patch = (next) => onChange({ ...customer, ...next });

  return (
    <div className="cco-customer-step">
      <div className="cco-grid-2">
        <TextField
          label={
            <>
              Full name <span className="cco-req">*</span>
            </>
          }
          value={customer.fullName}
          placeholder="Your full name"
          dictation={false}
          onChange={(v) => patch({ fullName: v })}
        />
        <TextField
          label={
            <>
              Email address <span className="cco-req">*</span>
            </>
          }
          type="email"
          value={customer.email}
          placeholder="you@example.com"
          dictation={false}
          onChange={(v) => patch({ email: v })}
        />
      </div>

      <div className="cco-field">
        <label className="cco-field-label">
          Phone number with country code <span className="cco-req">*</span>
        </label>
        <div className="cco-phone-row">
          <select
            aria-label="Country code"
            value={customer.countryCode}
            onChange={(e) => patch({ countryCode: e.target.value })}
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.label} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="tel"
            value={customer.phone}
            placeholder="98765 43210"
            onChange={(e) => patch({ phone: e.target.value })}
          />
        </div>
      </div>

      <div className="cco-grid-2">
        <TextField
          label={
            <>
              City <span className="cco-req">*</span>
            </>
          }
          value={customer.city}
          placeholder="e.g. Kolkata"
          dictation={false}
          onChange={(v) => patch({ city: v })}
        />
        <TextField
          label={
            <>
              Country <span className="cco-req">*</span>
            </>
          }
          value={customer.country}
          placeholder="e.g. India"
          dictation={false}
          onChange={(v) => patch({ country: v })}
        />
      </div>

      <ChipGroup
        label={
          <>
            Preferred method of communication <span className="cco-req">*</span>
          </>
        }
        options={COMMUNICATION_METHODS}
        selected={customer.preferredCommunication}
        onChange={(v) => patch({ preferredCommunication: v })}
      />

      {needsPhysicalDelivery ? (
        <div className="cco-panel cco-delivery-panel cco-fade-in">
          <div className="cco-delivery-head">
            <Truck size={16} style={{ color: "var(--cco-gold-2)" }} />
            <h3>Physical delivery address</h3>
          </div>
          <p className="cco-hint" style={{ marginTop: 0, marginBottom: 16 }}>
            This commission involves physical artwork or printed deliverables. Provide the address
            where it should be delivered (or note if you prefer Kolkata studio pickup).
          </p>

          <TextField
            label={
              <>
                Delivery address <span className="cco-req">*</span>
              </>
            }
            textarea
            value={customer.deliveryAddress}
            placeholder="House / flat, street, landmark, state…"
            dictation={false}
            onChange={(v) => patch({ deliveryAddress: v })}
          />

          <div className="cco-grid-2">
            <TextField
              label="Postal / PIN / ZIP code (optional)"
              value={customer.deliveryPostalCode}
              placeholder="e.g. 700001"
              dictation={false}
              onChange={(v) => patch({ deliveryPostalCode: v })}
            />
            <TextField
              label="Delivery instructions (optional)"
              value={customer.deliveryInstructions}
              placeholder="Preferred timing, framing care, or studio pickup note"
              dictation={false}
              onChange={(v) => patch({ deliveryInstructions: v })}
            />
          </div>
        </div>
      ) : (
        <div className="cco-guidance-box">
          <MapPin size={15} />
          <span>
            This is a digital deliverable commission — no physical shipping address is required.
          </span>
        </div>
      )}
    </div>
  );
}
