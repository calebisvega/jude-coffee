# Jude Coffee — Booking system

## Status (2026-12)

- **Production Book is still Flashquotes** on `/contact`. `/book` redirects there. Cutover not done yet.
- **Customer first-party intake (Cortado-wired):** `/book-preview` — unlinked, `noindex`. Posts to `/api/leads` → Cortado.
- **Desktop Book (≥960px):** full-viewport split (form + atmosphere/estimate). Phone chrome only below 960px. Not cut over from Flashquotes yet.
- **Staff live quote + optional lead:** `/live-quote` — unlinked, `noindex`. Calculator + optional “Send to Cortado”.
- Pages secret: `CORTADO_API_KEY` on the Cloudflare Pages project.
- Packages shown as **Base / Signature / Curated** on book-preview (ids `lean` / `standard` / `premium`).
- Sage `#69966B` fills booking chrome to the screen edges (fake status / home bar hidden on non-welcome).

## Pricing (confirmed — Nov 17, 2026)

Source of truth: `js/booking-calculator.js` (+ tests in `js/booking-calculator.test.js`). Spec: Downloads `jude-pricing-formulavnew.md`.

- `hourlyPerStaff`: **$100** all tiers
- `staff_count`: **1** if `guests <= 75`, **2** if `guests > 75`
- `resource_count`: **1** if `guests <= 100`, **2** if `guests > 100`
- Resource: Lean `$200`, Standard/Premium `$275`
- Per-guest: Lean `$3.25`, Standard/Premium `$5.13`
- Floor: `$500` (pre-tax)
- Travel: **`$0.76/mi` × round-trip miles** (no free miles)
- Tax **7%** on subtotal including travel
- Capacity note (not a hard block): `guests / hours > 50` or `guests > 100`
- Premium add-ons: **$250** each

## Public flow (preview)

Welcome → packages (Base / Signature / Curated) → (Curated add-ons) → details → contact → review → done.

Custom / budget path: mailto collaboration box on the packages step (“Let us know your budget”).

## 2026-10-02 — Book-only film photos

- Welcome: `images/book-welcome.jpg`
- Base / Signature / Curated: `book-base.jpg`, `book-signature.jpg`, `book-curated.jpg` (and related pour photos as wired in `booking-form.js`)
- Do not reuse book-only photos casually on the rest of the site

## 2026-09-22 — Rebuild started (preview only)

Replacing Flashquotes with a first-party Typeform-style intake in JUDE brand.

- Olive → `--sage` `#69966B`; cream type → `--cream` `#F4F7EE`
- Questions in DM Sans 500

### Still needed

- Final premium add-on prices (still `$0` stubs)
- Supabase project + allowlisted emails for `/admin/quotes` (not built yet)
- Production geocoding (preview tries Nominatim; may fail on CORS)

### Status lifecycle (later)

`partial` (contact blur) → `submitted` (“Get this locked in”) → `confirmed` (Caleb) → `accepted` / `declined`
