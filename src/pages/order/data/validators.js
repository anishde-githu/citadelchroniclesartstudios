export function validateCustomer(state) {
  const c = state.customer;
  if (!c.name.trim()) return "We'll need your name.";
  if (!c.email.trim() && !c.phone.trim()) return "Please share at least an email or a phone number so we can reach you.";
  return null;
}

export function validateOrderType(state) {
  if (!state.order.type) return "Let us know what kind of artwork you're commissioning.";
  if (!state.order.format) return "Tell us whether you'd like a physical piece or a digital file.";
  return null;
}

export function validateSizeFormat(state) {
  const p = state.production;
  if (state.order.format === "physical") {
    if (!p.medium || !p.size || !p.frame) return "A few production details are still missing.";
  } else {
    if (!p.digitalFormat || !p.quality) return "Let us know your preferred file format and quality.";
  }
  return null;
}

export function validateDelivery(state) {
  const d = state.delivery;
  if (state.order.format === "digital") {
    if (!d.digitalPlatform) return "Let us know where to deliver your files.";
    if (!d.digitalContact.trim()) return "We'll need a contact to send your files to.";
  } else {
    if (!d.method) return "Choose a delivery method.";
    if (d.method !== "Studio Pickup" && !d.address.trim()) return "We'll need a delivery address.";
  }
  return null;
}

export function validateRights(state) {
  if (!state.permissions.referenceRights) return "Please confirm you have permission to share the uploaded material.";
  if (!state.permissions.portfolio) return "Let us know if we may feature the finished piece.";
  return null;
}

// `step` below is the index into the STEPS array in App.jsx, so the review
// page's "go to" button can jump straight there.
export function getMissing(state) {
  const missing = [];
  if (!state.customer.name) missing.push({ label: "Your name", step: 1 });
  if (!state.order.type) missing.push({ label: "Artwork type", step: 2 });
  if (!state.creative.storyTelling) missing.push({ label: "The story your artwork should tell", step: 3 });
  if (state.references.length === 0) missing.push({ label: "At least one reference image", step: 4 });
  if (state.order.format === "physical" && !state.production.size) missing.push({ label: "Artwork size", step: 8 });
  if (state.order.format === "digital" && !state.production.quality) missing.push({ label: "File quality", step: 8 });
  if (!state.deadline.date) missing.push({ label: "Target deadline", step: 10 });
  if (!state.permissions.referenceRights) missing.push({ label: "Reference permission confirmation", step: 13 });
  return missing;
}
