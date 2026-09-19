// Client-side heuristics — no external calls. Used as the offline fallback
// whenever the Groq-backed /api/ai-assistant endpoint isn't available.

export function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export function extractFromStory(text) {
  const t = (text || "").toLowerCase();
  const out = {};

  let subjects = 1;
  if (/\bparents\b/.test(t)) subjects = 2;
  if (/\bcouple\b|\bhusband and wife\b|\bme and my (wife|husband|partner)\b/.test(t)) subjects = 2;
  if (/\bfamily\b/.test(t)) subjects = Math.max(subjects, 3);
  const numMatch = t.match(/(\d+)\s+(people|subjects|persons)/);
  if (numMatch) subjects = parseInt(numMatch[1], 10);
  out.subjects = subjects;

  if (/\bdigital\b/.test(t)) out.type = "Digital Artwork";
  else if (/\bportrait\b/.test(t)) out.type = "Portrait";
  else if (/\bpainting\b/.test(t)) out.type = "Custom Painting";
  else if (/\billustration\b/.test(t)) out.type = "Illustration";
  else if (/\bphoto(graph)?\b/.test(t)) out.type = "Photography";
  else if (/\bwall art\b/.test(t)) out.type = "Wall Art";
  else if (/\bprint\b/.test(t)) out.type = "Art Print";

  const moods = ["emotional", "romantic", "dramatic", "peaceful", "nostalgic", "grand", "mysterious", "joyful"];
  out.mood = moods.find((m) => t.indexOf(m) > -1) || "";

  const styles = ["realistic", "cinematic", "classical", "contemporary", "minimal", "abstract"];
  out.style = styles.find((s) => t.indexOf(s) > -1) || "";

  const settings = {
    home: "Family Home",
    house: "Family Home",
    beach: "Beach",
    forest: "Forest",
    garden: "Garden",
    wedding: "Wedding Venue",
    studio: "Studio",
    city: "Urban / City",
    office: "Office",
    mountain: "Mountains"
  };
  out.setting = "";
  Object.keys(settings).forEach((k) => {
    if (t.indexOf(k) > -1) out.setting = settings[k];
  });

  if (/\bgift\b/.test(t)) out.purpose = "Gift";
  else if (/\bmemorial\b|\bin memory\b|\bpassed away\b/.test(t)) out.purpose = "Family";
  else if (/\bbusiness\b|\bcompany\b|\bbrand\b/.test(t)) out.purpose = "Business";
  else if (/\bwedding\b|\banniversary\b/.test(t)) out.purpose = "Couple";

  out.referencesLikely = /\bphoto|picture|reference|old photo\b/.test(t);
  return out;
}

export function analyzeReferences(list) {
  const notes = [];
  if (list.length === 0) {
    notes.push({ warn: true, text: "No reference photographs uploaded yet." });
    return notes;
  }
  const facesTagged = list.some((r) => r.tags.includes("Face"));
  const hasPrimary = list.some((r) => r.primary);
  notes.push({ warn: false, text: `${list.length} reference photograph${list.length > 1 ? "s" : ""} received.` });
  notes.push({
    warn: !facesTagged,
    text: facesTagged
      ? "Faces marked as a preserve priority in at least one photograph."
      : "No photograph has 'Face' marked to preserve — confirm this is intentional."
  });
  notes.push({ warn: !hasPrimary, text: hasPrimary ? "Primary reference selected." : "No primary reference selected yet." });
  const hasBackground = list.some((r) => r.tags.includes("Background"));
  if (!hasBackground) {
    notes.push({
      warn: true,
      text: "Background reference looks limited. Consider uploading a photograph of the original location if the setting matters to your story."
    });
  }
  return notes;
}

export function analyzeInspiration(list, creative) {
  if (!list || list.length === 0) return null;
  const likes = list.map((i) => (i.note || "").toLowerCase()).join(" ");
  function pick(map, fallback) {
    for (const key in map) {
      if (likes.indexOf(key) > -1) return map[key];
    }
    return fallback;
  }
  return {
    style: creative.style
      ? cap(creative.style)
      : pick({ cinematic: "Cinematic realism", classical: "Classical", minimal: "Minimalist", abstract: "Abstract" }, "Contemporary realism"),
    lighting: pick(
      { warm: "Warm directional lighting", soft: "Soft diffused lighting", dramatic: "High-contrast dramatic lighting", natural: "Natural window light" },
      "Balanced natural lighting"
    ),
    colour: creative.colour
      ? cap(creative.colour)
      : pick({ warm: "Muted warm tones", cool: "Cool tonal palette", vibrant: "Vibrant saturated palette", dark: "Dark tones with gold accents" }, "Warm neutral palette"),
    mood: creative.mood
      ? cap(creative.mood)
      : pick({ nostalgic: "Nostalgic", romantic: "Romantic", peaceful: "Peaceful", dramatic: "Dramatic" }, "Reflective"),
    composition: creative.composition
      ? cap(creative.composition)
      : pick({ close: "Close-up portrait", wide: "Wide environmental", central: "Central symmetrical" }, "Medium portrait")
  };
}
