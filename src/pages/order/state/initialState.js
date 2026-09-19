// Shape mirrors the order document from the original spec (see the
// MongoDB schema notes). Everything here lives in memory for this
// standalone version — wire each section up to your real backend when
// you integrate this into the rest of the site.

export const initialState = {
  story: "",
  aiExtracted: {},

  customer: {
    name: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    country: "",
    preferredContact: "",
    social: ""
  },

  order: { type: "", purpose: "", format: "" }, // format: "physical" | "digital"

  creative: {
    style: "",
    mood: "",
    colour: "",
    composition: "",
    mustInclude: "",
    mustExclude: "",
    storyTelling: ""
  },

  references: [],
  inspirations: [],

  analysis: { referenceNotes: [], inspirationSummary: null },

  concept: {
    attempted: false,
    generated: false,
    version: 0,
    approved: false,
    seed: 0
  },

  production: {
    medium: "",
    size: "",
    orientation: "",
    frame: "",
    digitalFormat: "",
    quality: "",
    extraFormats: []
  },

  budgetRange: "",

  deadline: { date: "", occasion: "" },

  communication: { preferred: "", updates: "" },

  delivery: {
    method: "",
    recipientName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pin: "",
    country: "",
    instructions: "",
    digitalPlatform: "",
    digitalContact: ""
  },

  permissions: {
    referenceRights: false,
    portfolio: "",
    commercialUse: "personal",
    usageDetail: ""
  },

  payment: { status: "pending", method: "upi", transactionId: "", amount: 0 },

  invoice: { number: "", generatedAt: "" },

  finalPricing: null,

  orderId: ""
};
