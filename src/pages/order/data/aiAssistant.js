import { extractFromStory } from "./extraction.js";

// Vercel: /api/ai-assistant
// Netlify: change this to /.netlify/functions/ai-assistant
const AI_ENDPOINT = "/api/ai-assistant";

export async function fetchAIExtraction(story) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 9000) : null;
  try {
    const res = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ story }),
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) throw new Error(`AI assistant returned ${res.status}`);
    const data = await res.json();
    return data.extracted || {};
  } catch (e) {
    // No backend deployed yet, offline, timed out, etc. — the caller
    // merges this empty result with the local heuristic, so the wizard
    // still works.
    return {};
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

export function mergeExtraction(aiResult, story) {
  const heuristic = extractFromStory(story);
  const merged = {};
  ["type", "purpose", "subjects", "style", "mood", "setting", "referencesLikely"].forEach((k) => {
    const v = aiResult[k];
    const usable = v !== undefined && v !== null && v !== "" && v !== 0;
    merged[k] = usable ? v : heuristic[k];
  });
  return merged;
}
