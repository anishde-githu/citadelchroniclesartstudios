// Vercel serverless function — /api/ai-assistant
//
// Purpose: reads the customer's free-text commission story and asks Groq to
// extract structured fields (artwork type, subjects, mood, style, etc).
//
// The Groq API key NEVER touches the browser. It lives only here, as a
// server-side environment variable.
//
// SETUP
// 1. Deploy this file at api/ai-assistant.js in your Vercel project
//    (Vercel auto-detects anything under /api as a serverless function —
//    no extra config needed).
// 2. In the Vercel dashboard: Project → Settings → Environment Variables,
//    add:
//        Name:  GROQ_API_KEY
//        Value: <your key from console.groq.com/keys>
//    Redeploy after adding it.
// 3. The page calls this endpoint at the relative path /api/ai-assistant,
//    so it works automatically once both are deployed together — no URL
//    to hard-code.

const SCHEMA_HINT = `Return ONLY valid JSON (no prose, no markdown fences) matching exactly this shape.
Use "" for any text field you cannot confidently infer, 0 for subjects if unclear, and false for booleans you're unsure of.
Never invent details the customer didn't imply.

{
  "type": one of ["Custom Painting","Portrait","Digital Artwork","Photography","Illustration","Wall Art","Art Print","Commercial Artwork","Other",""],
  "purpose": one of ["Personal","Family","Couple","Gift","Business","Organization","Exhibition","Event","Other",""],
  "subjects": integer (how many people/subjects should appear in the artwork),
  "style": one of ["realistic","cinematic","classical","contemporary","minimal","abstract",""],
  "mood": one of ["emotional","romantic","dramatic","peaceful","nostalgic","grand","mysterious","joyful",""],
  "setting": short free-text description of where the scene takes place, or "",
  "referencesLikely": boolean — true if the story implies the customer has photos to upload
}`;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { story } = req.body || {};
  if (!story || typeof story !== "string" || !story.trim()) {
    res.status(400).json({ error: "Missing 'story' text in request body" });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Server is missing GROQ_API_KEY. Add it in your hosting provider's environment variables." });
    return;
  }

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a commission-intake assistant for a fine art studio. " + SCHEMA_HINT },
          { role: "user", content: story.slice(0, 4000) }
        ]
      })
    });

    if (!groqRes.ok) {
      const detail = await groqRes.text();
      res.status(502).json({ error: "Groq request failed", detail });
      return;
    }

    const data = await groqRes.json();
    const raw = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;

    let extracted = {};
    try {
      extracted = JSON.parse(raw || "{}");
    } catch (e) {
      extracted = {};
    }

    res.status(200).json({ extracted });
  } catch (err) {
    res.status(500).json({ error: "Unexpected server error", detail: String(err) });
  }
};
