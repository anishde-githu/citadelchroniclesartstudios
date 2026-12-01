// Persistence, Idea Board bridge, and Supabase-ready payload builders.

export const DRAFT_STORAGE_KEY = "citadel-commission-draft-v2";
export const SUBMITTED_ORDERS_KEY = "citadel-submitted-commissions";

// Keys shared with src/pages/Ideaboard.jsx
export const BOARD_ELEMENTS_KEY = "citadel-idea-board-elements";
export const BOARD_APP_STATE_KEY = "citadel-idea-board-appstate";
export const BOARD_SAVED_AT_KEY = "citadel-idea-board-saved-at";
export const BOARD_PREVIEW_CACHE_KEY = "citadel-idea-board-preview-cache";

export const ORDER_SKETCH_ELEMENTS_KEY = "citadel-order-sketch-elements";
export const ORDER_SKETCH_APPSTATE_KEY = "citadel-order-sketch-appstate";
export const ORDER_SKETCH_PREVIEW_KEY = "citadel-order-sketch-preview";
export const ORDER_IDEABOARD_CONTEXT_KEY = "citadel-order-ideaboard-context";

export const INITIAL_CUSTOMER = {
  fullName: "",
  email: "",
  countryCode: "+91",
  phone: "",
  city: "",
  country: "",
  preferredCommunication: "",
  deliveryAddress: "",
  deliveryPostalCode: "",
  deliveryInstructions: "",
};

export const INITIAL_DRAFT = {
  draftId: "",
  categoryId: "",
  stepIndex: 0,
  answers: {},
  references: [], // [{ id, name, type, size, isImage, dataUrl, note }]
  ideaBoardAttachment: null, // { id, source, previewDataUrl, elementCount, elements, appState, attachedAt, title }
  customer: { ...INITIAL_CUSTOMER },
  declarationAccepted: false,
  updatedAt: "",
};

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function generateDraftId() {
  return `DRF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function generateOrderReference() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CC-${y}${m}${d}-${rand}`;
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return { ...INITIAL_DRAFT, draftId: generateDraftId() };
    }
    const parsed = safeJsonParse(raw, null);
    if (!parsed || typeof parsed !== "object") {
      return { ...INITIAL_DRAFT, draftId: generateDraftId() };
    }
    return {
      ...INITIAL_DRAFT,
      ...parsed,
      draftId: parsed.draftId || generateDraftId(),
      customer: { ...INITIAL_CUSTOMER, ...(parsed.customer || {}) },
      answers: parsed.answers || {},
      references: Array.isArray(parsed.references) ? parsed.references : [],
    };
  } catch {
    return { ...INITIAL_DRAFT, draftId: generateDraftId() };
  }
}

/**
 * Saves draft to localStorage. If large base64 dataUrls exceed storage quota,
 * gracefully strips heavy binary dataUrls on the fallback retry while keeping
 * metadata so user answers are never lost.
 */
export function saveDraft(draft) {
  const next = { ...draft, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, trimmed: false };
  } catch {
    try {
      const compact = {
        ...next,
        references: (next.references || []).map((r) => ({
          ...r,
          dataUrl: r.dataUrl && r.dataUrl.length < 180000 ? r.dataUrl : "",
        })),
        ideaBoardAttachment: next.ideaBoardAttachment
          ? {
              ...next.ideaBoardAttachment,
              elements: undefined,
              appState: undefined,
            }
          : null,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(compact));
      return { ok: true, trimmed: true };
    } catch {
      return { ok: false, trimmed: false };
    }
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

export function setIdeaBoardOrderContext(context) {
  try {
    sessionStorage.setItem(ORDER_IDEABOARD_CONTEXT_KEY, JSON.stringify(context));
  } catch {
    // ignore
  }
}

export function readIdeaBoardOrderContext() {
  try {
    return safeJsonParse(sessionStorage.getItem(ORDER_IDEABOARD_CONTEXT_KEY), null);
  } catch {
    return null;
  }
}

export function clearIdeaBoardOrderContext() {
  try {
    sessionStorage.removeItem(ORDER_IDEABOARD_CONTEXT_KEY);
  } catch {
    // ignore
  }
}

/**
 * Reads an incoming sketch sent from Ideaboard via "ORDER" button (sessionStorage).
 */
export function readPendingOrderSketch() {
  try {
    const rawElements = sessionStorage.getItem(ORDER_SKETCH_ELEMENTS_KEY);
    if (!rawElements) return null;
    const elements = safeJsonParse(rawElements, []);
    if (!Array.isArray(elements) || elements.length === 0) return null;

    const appState = safeJsonParse(sessionStorage.getItem(ORDER_SKETCH_APPSTATE_KEY), {});
    const previewDataUrl = sessionStorage.getItem(ORDER_SKETCH_PREVIEW_KEY) || "";

    return {
      id: `ib-${Date.now()}`,
      source: "ideaboard-session",
      title: "Studio Idea Board Concept",
      elementCount: elements.length,
      elements,
      appState,
      previewDataUrl,
      attachedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearPendingOrderSketch() {
  try {
    sessionStorage.removeItem(ORDER_SKETCH_ELEMENTS_KEY);
    sessionStorage.removeItem(ORDER_SKETCH_APPSTATE_KEY);
    sessionStorage.removeItem(ORDER_SKETCH_PREVIEW_KEY);
  } catch {
    // ignore
  }
}

/**
 * Reads any existing saved Idea Board project stored in localStorage.
 */
export function readSavedIdeaBoardProject() {
  try {
    const rawElements = localStorage.getItem(BOARD_ELEMENTS_KEY);
    if (!rawElements) return null;
    const elements = safeJsonParse(rawElements, []);
    if (!Array.isArray(elements) || elements.length === 0) return null;

    const appState = safeJsonParse(localStorage.getItem(BOARD_APP_STATE_KEY), {});
    const previewDataUrl = localStorage.getItem(BOARD_PREVIEW_CACHE_KEY) || "";
    const savedAt = localStorage.getItem(BOARD_SAVED_AT_KEY) || "";

    return {
      id: "saved-ideaboard",
      source: "ideaboard-saved",
      title: "Saved Idea Board Project",
      elementCount: elements.length,
      elements,
      appState,
      previewDataUrl,
      savedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Produces a clean, Supabase-ready commission document without inventing prices or dates.
 */
export function buildCommissionPayload({
  orderReference,
  submittedAt,
  category,
  answers,
  references,
  ideaBoardAttachment,
  customer,
  requiresPhysicalDelivery,
}) {
  return {
    order_reference: orderReference,
    status: "pending_studio_review",
    submitted_at: submittedAt,
    service: {
      id: category.id,
      name: category.name,
      group: category.group,
      requires_physical_delivery: Boolean(requiresPhysicalDelivery),
    },
    questionnaire_responses: { ...answers },
    reference_files: (references || []).map((file) => ({
      id: file.id,
      name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      is_image: Boolean(file.isImage),
      note: file.note || "",
      preview_data_url: file.dataUrl || null,
    })),
    idea_board_attachment: ideaBoardAttachment
      ? {
          id: ideaBoardAttachment.id,
          source: ideaBoardAttachment.source,
          title: ideaBoardAttachment.title || "Idea Board Concept",
          element_count: ideaBoardAttachment.elementCount || 0,
          attached_at: ideaBoardAttachment.attachedAt,
          preview_data_url: ideaBoardAttachment.previewDataUrl || null,
          scene_elements: ideaBoardAttachment.elements || null,
          scene_app_state: ideaBoardAttachment.appState || null,
        }
      : null,
    customer: {
      full_name: customer.fullName.trim(),
      email: customer.email.trim(),
      phone: `${customer.countryCode} ${customer.phone.trim()}`.trim(),
      city: customer.city.trim(),
      country: customer.country.trim(),
      preferred_communication: customer.preferredCommunication,
      delivery_address: requiresPhysicalDelivery
        ? {
            street_address: customer.deliveryAddress.trim(),
            postal_code: customer.deliveryPostalCode.trim(),
            instructions: customer.deliveryInstructions.trim(),
          }
        : null,
    },
  };
}

export function persistSubmittedCommission(payload) {
  try {
    const existing = safeJsonParse(localStorage.getItem(SUBMITTED_ORDERS_KEY), []);
    const list = Array.isArray(existing) ? existing : [];
    // Keep lightweight copy if needed on quota pressure
    try {
      localStorage.setItem(SUBMITTED_ORDERS_KEY, JSON.stringify([payload, ...list].slice(0, 20)));
    } catch {
      const lightPayload = {
        ...payload,
        reference_files: payload.reference_files.map((f) => ({ ...f, preview_data_url: null })),
        idea_board_attachment: payload.idea_board_attachment
          ? { ...payload.idea_board_attachment, scene_elements: null, scene_app_state: null }
          : null,
      };
      localStorage.setItem(SUBMITTED_ORDERS_KEY, JSON.stringify([lightPayload, ...list].slice(0, 10)));
    }
  } catch {
    // non-fatal
  }
}
