import { cap, analyzeInspiration } from "../data/extraction.js";

export function buildArtistBrief(state) {
  const s = state;
  const ins = analyzeInspiration(s.inspirations, s.creative) || {};

  const lines = [
    "CITADEL CHRONICLES",
    "ARTIST COMMISSION BRIEF",
    "",
    "ORDER",
    s.orderId,
    "",
    "PROJECT",
    s.creative.storyTelling || s.order.type || "Untitled Commission",
    "",
    "SUBJECTS",
    String(s.aiExtracted.subjects || 1),
    "",
    "STYLE",
    cap(s.creative.style) || ins.style || "—",
    "",
    "MOOD",
    cap(s.creative.mood) || ins.mood || "—",
    "",
    "LIGHTING",
    ins.lighting || "—",
    "",
    "COLOUR",
    cap(s.creative.colour) || ins.colour || "—",
    "",
    "COMPOSITION",
    cap(s.creative.composition) || ins.composition || "—",
    "",
    "PRIMARY REFERENCES",
    s.references.map((r, i) => `Reference #${i + 1}${r.primary ? " (primary)" : ""}`).join("\n") || "None",
    "",
    "INSPIRATION",
    s.inspirations.map((i, idx) => `Sample #${idx + 1}${i.note ? " — " + i.note : ""}`).join("\n") || "None",
    "",
    "AI CONCEPT",
    s.concept.approved ? `Version ${s.concept.version} — Approved` : "Not generated",
    "",
    "MEDIUM",
    s.order.format === "physical" ? s.production.medium : s.production.digitalFormat,
    "",
    "SIZE",
    s.order.format === "physical" ? s.production.size : s.production.quality,
    "",
    "FRAME",
    s.order.format === "physical" ? s.production.frame : "—",
    "",
    "DEADLINE",
    s.deadline.date || "—",
    "",
    "DELIVERY",
    s.order.format === "physical" ? `Physical — ${s.delivery.method}` : `Digital — ${s.delivery.digitalPlatform}`,
    "",
    "CUSTOMER STORY",
    s.story || "—",
    "",
    "CUSTOMER NOTES",
    [s.creative.mustInclude ? `Include: ${s.creative.mustInclude}` : "", s.creative.mustExclude ? `Avoid: ${s.creative.mustExclude}` : ""]
      .filter(Boolean)
      .join("\n") || "—"
  ];
  return lines.join("\n");
}
