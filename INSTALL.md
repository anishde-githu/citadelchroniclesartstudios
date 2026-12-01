# Citadel Chronicles — Complete update (cumulative: includes Update 1)

Copy everything in this ZIP into your project root, keeping the same folder paths and overwriting.
Then run `npm install`.

## 1. Database (Supabase → SQL Editor, run in this order, once each)
1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_cms_notifications.sql`
3. `supabase/migrations/003_seed_collections.sql`  ← moves your 59 old Collections works into the database
4. `supabase/migrations/004_profile_preferences.sql`
5. `supabase/migrations/005_artist_approval_workflow.sql`  ← portfolio uploads, application review and visibility rules

Artist applicants can add private portfolio images from **Account → Artist application** after signing in. The admin
reviews applications under **Admin → Artists**; approval publishes the artist profile, while only published artworks
from active, approved artists are available through the public database policies.
New artist artwork uploads use the private `artist-artworks` bucket and are signed for display only after publication.
Existing artist images already stored in the public `gallery` bucket are not moved by this migration, so their direct
URLs retain the bucket's existing access until they are migrated separately. Review migration 005 before applying it;
it has not been run against the live Supabase project.

I ran all three in a local Postgres: they apply cleanly, re-run safely, and I verified that customers can't escalate
their role, forge order status or see other people's data, artists can't self-approve/self-publish or read customer
details, and anonymous visitors see only published artworks. (Supabase Auth/Storage themselves were stubbed.)

## 2. Environment
Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to Vercel + `.env.local` (see `.env.example`). Never use the service-role key.

## 3. Make yourself owner
Sign up at /login, then in the SQL Editor:
`update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';`
Further admins can be added later from Admin → Settings → Administrators.

## 4. Before pushing to Vercel
- `git add -A` (your assets are in `src/assets/rain/` but git tracks `src/assets/RAIN/`; Vercel is case-sensitive).
- Make sure the `public/creators crest/...` images are in your repo (they weren't in the ZIP you sent). The seeded collection
  works and the homepage point to them. Replace any of them later from the admin, with no code.
- Rotate the VERCEL_OIDC_TOKEN that was inside `.env.local` in your ZIP.

## What changed in this round
**Gallery (React Bits)** — one `/gallery`, tabs: Art forms · Collections · All works · Explore.
ChromaGrid for art-form and collection tiles, Masonry for artworks, DomeGallery as "Explore" (now fed by your published
artworks), BlurText/ShinyText headings, ScrollVelocity strip, lightbox with Save and "Commission something like this".
Your old Collections page data now lives in the Gallery (collections Life, Paintings, Rain, Sky, Time). Old saved "likes"
carry over, and /cart now shows saved works. /collections redirects to the Gallery.

**Admin — everything in the sidebar is now live:** Overview · Orders · Customers · Artists · Gallery & Collections ·
Website Content (Homepage, About, Contact, Footer, Navigation — Save draft / Preview / Publish / Unpublish / Reset) ·
Services · Idea Board · Payments & Earnings (+CSV) · Messages · Notifications (live) · Media Library · Settings
(commission rules, administrators).

**Public pages** — Home, About, Contact (new), Services, Artists, Artist profile (new), Footer and the top menu all read
admin-managed content; until you publish something they look exactly as before.
Notifications also appear in the artist and customer portals. Orders from guests can be linked to a customer account
by the admin.

## Changed/new files
New: `supabase/migrations/002_*, 003_*`, `src/content/*`, `src/components/Notifications.jsx`, `src/pages/{Contact,ArtistDetail,Cart}.jsx`,
`src/pages/public-pages.css`, `src/pages/home-extra.css`, `src/pages/admin/{ContentManager,ServicesManager,MediaLibrary,PaymentsManager,MessagesManager,IdeaBoardManager,NotificationsPage,SettingsPage}.jsx`
Replaced: `src/App.jsx`, `src/pages/{Home,About,Services,Artists,Gallery}.jsx`, `src/pages/gallery/*`, `src/components/{SiteFooter,Masonry,ui}.jsx`,
`src/services/api.js`, `src/pages/admin/{AdminLayout,OrdersManager}.jsx`, `src/pages/portal/*`, `src/styles/portal.css`
(+ everything from Update 1).

## Still not done (honest list)
- Real online payments: the wizard's payment step is still simulated; payments are recorded by hand in the admin.
- The Idea Board canvas itself is not saved to the cloud; it reaches the studio as the preview image attached to an order.
- Collection works from the old page are uncategorised except Paintings (they show in Collections / Featured / All works;
  give them an art form in Gallery & Collections to also list them under Art forms).
- I could not run the app against a live Supabase project or test in a browser from here. Build, lint and SQL/security
  checks pass; please run through the checklist below once connected.

## Test checklist
Sign up customer → place an order (signed in and as guest) → see it in Admin → Orders with images → assign an artist →
artist signs up via "Apply as an artist" → approve → artist accepts, posts an update → admin gets notifications →
quote → customer accepts → record payment → check Payments & Earnings → edit Homepage text → Preview → Publish → refresh
the public site → upload a gallery artwork → it appears in /gallery without a redeploy → try /admin as a customer (refused) → phone check.
