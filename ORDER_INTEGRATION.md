# Order / Commission Feature — Integration Notes

This adds the "Tell us your story, we'll help turn it into art" commission
wizard to the `/order` route, without touching anything else in the site.

## What changed

- **Added:** `src/pages/order/` — the entire wizard (18 chapters: story,
  customer details, creative direction, reference/inspiration uploads, AI
  analysis, optional AI concept sketch, size & format, budget, deadline,
  delivery, communication, rights & permissions, review, price, payment,
  confirmation).
- **Added:** `api/ai-assistant.js` and `netlify/functions/ai-assistant.js`
  — serverless functions that call Groq server-side for the story
  assistant. Your Groq key never touches the browser.
- **Added:** `jspdf` to `package.json` (used for the downloadable invoice
  PDF).
- **Changed:** `src/App.jsx` — two lines only. Removed the placeholder
  `Order()` component and pointed `<Route path="/order" ... />` at the new
  `OrderPage`. `Home`, `Gallery`, `Artists`, `About`, `Services`,
  `Collections`, `Profile`, `Cart`, `GlobalNavigation`, and the `Dock`
  are untouched.
- **Nothing else was modified** — no other routes, components, CSS files,
  or configuration.

## Styling approach

All of the wizard's CSS lives in `src/pages/order/order.css`, with every
selector prefixed `cco-` (Citadel Commission Order). This project's CSS
is global and unscoped (no CSS Modules), and at least one class name
already in use elsewhere (`.badge` in `CitadelLanding.css`) would have
collided with a generic name — the prefix avoids that and protects future
pages too. Colors, fonts, and letter-spacing were pulled from your
existing palette (`#050505` background, `#c8a96e` gold, serif headings,
uppercase Arial UI text) rather than introducing anything new.

## Setting up the AI story assistant

The first chapter (the story field) calls `POST /api/ai-assistant` to have
Groq extract structured details from what the customer typed. If that call
fails, times out, or the endpoint isn't deployed — which is the case until
you do the steps below — it silently falls back to a local keyword
heuristic, so the wizard always works either way.

**Vercel:** deploy this project as-is; `api/ai-assistant.js` is
auto-detected. Add `GROQ_API_KEY` under Project → Settings → Environment
Variables, then redeploy.

**Netlify:** deploy with `netlify/functions/ai-assistant.js`; add
`GROQ_API_KEY` under Site configuration → Environment variables. Then
change the endpoint path in `src/pages/order/data/aiAssistant.js` from
`/api/ai-assistant` to `/.netlify/functions/ai-assistant`.

## Two things worth knowing

1. **Missing image assets (pre-existing, not from this change):** the
   project you shared doesn't include `src/assets/rain/1.png` through
   `31.png`, which `App.jsx` and `DomeGallery.jsx` already import for the
   Home and Gallery pages. The build won't succeed until those are added
   back — this is unrelated to the order feature; I verified it by
   building the order pages in isolation with placeholder images and got
   a clean, complete build.

2. **Global bottom Dock vs. the wizard's own footer bar:** `GlobalNavigation`
   shows a bottom Dock after two downward mouse-wheel/trackpad gestures on
   any page, including `/order`. Since the order wizard has its own sticky
   Back/Continue bar at the bottom of the screen, I gave that bar a higher
   z-index than the Dock (`100050` vs. the Dock's `100000`) so the
   Continue button always stays clickable if both happen to be visible at
   once. This is existing site-wide behavior on every page with scrollable
   content, not something introduced here — just flagging it since the
   wizard is one more place it can show up.

## Payment

The Payment chapter simulates a provider (method selection, "Pay" button,
verifying state, then success) since no gateway is connected. It's
structured so a real one — Razorpay, for example — can be dropped into
`src/pages/order/chapters/PaymentPage.jsx` directly: replace the
`setTimeout` simulation with the provider's checkout call, and only mark
`payment.status` as `"paid"` after your backend verifies the payment
server-side.
