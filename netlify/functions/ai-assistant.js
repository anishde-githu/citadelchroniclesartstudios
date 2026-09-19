// Netlify Functions equivalent — netlify/functions/ai-assistant.js
// Same job as the Vercel version: keeps GROQ_API_KEY server-side.
//
// SETUP
// 1. Place this file at netlify/functions/ai-assistant.js in your repo.
// 2. Netlify dashboard → Site configuration → Environment variables →
//    add GROQ_API_KEY with your key from console.groq.com/keys. Redeploy.
// 3. The deployed endpoint is /.netlify/functions/ai-assistant — update
//    the fetch URL in the page to that path if you use Netlify instead
//    of Vercel (the page currently calls "/api/ai-assistant").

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

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  let story;
  try {
    story = JSON.parse(event.body || "{}").story;
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON body" }) };
  }
  if (!story || typeof story !== "string" || !story.trim()) {
    return { statusCode: 400, body: JSON.stringify({ error: "Missing 'story' text in request body" }) };
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server is missing GROQ_API_KEY. Add it in Netlify's environment variables." }) };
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
      return { statusCode: 502, body: JSON.stringify({ error: "Groq request failed", detail }) };
    }

    const data = await groqRes.json();
    const raw = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;

    let extracted = {};
    try {
      extracted = JSON.parse(raw || "{}");
    } catch (e) {
      extracted = {};
    }

    return { statusCode: 200, body: JSON.stringify({ extracted }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Unexpected server error", detail: String(err) }) };
  }
};
