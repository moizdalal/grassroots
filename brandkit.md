# grassroots brandkit

The single source of truth for how this product looks, sounds, and behaves. New work picks from these tokens and components — don't introduce parallel systems.

---

## Voice

Warm-direct. Sentence case, second person, ~10-word sentences, no exclamation points.

- "Use the email you registered with." — yes
- "Welcome Back! Sign In With The Email From Registration." — no (title case, exclamation)
- "Thanks for the note. We read all of these." — yes
- "thank you for your feedback!" — no (all lowercase, exclamation)

**Case rule (changed 2026-10-24, replaces the old all-lowercase rule):** headers, page titles, button labels, status messages, empty states, and placeholders use sentence case. Capitalize the first word of each sentence or standalone label, and proper nouns (Stripe, LinkedIn, Gainesville, University of Florida), acronyms (PDF, URL, ID, SEO), months, and days. Don't use title case. Words after a mid-sentence dash or inside parentheses stay lowercase ("Decision saved — moving forward").

**Headings never end in a period** (added 2026-11-03): page titles, section titles, card titles and checklist leads stop on their last word ("How it works", not "How it works."). Question marks stay. Text a script writes into a heading follows the same rule ("Welcome back, Jordan"). Body copy keeps its periods.

**No small labels above headings** (added 2026-11-03): marketing pages (`/home/*`) don't put an eyebrow, kicker, or numbered label ("01 · WHY GRASSROOTS", "PATH A · APPLY") above a heading. The heading stands on its own.

**Brand name:** the wordmark/logo is the only lowercase text: `grassroots` in `.gr-nav__wordmark`, `.bza__brand-text`, `.ld-nav__brand-text`, and the other brand lockups. Everywhere else, in copy, titles, meta tags, emails, and legal text, write **Grassroots** or **Grassroots Marketplace** (legal entity: Grassroots Marketplace LLC).

**Stored values:** categories, statuses, and contract types are stored lowercase in the database and used as keys. Don't change the stored values. Sentence-case them at render time with a `capFirst()` helper where they show on their own (tags, pills, filter options). Typed confirmation phrases ("delete my account") stay lowercase because the client lowercases input before it compares.

---

## Typography

Two fonts, one rhythm. Loaded from Google Fonts in each page head (`Fraunces:opsz,wght@9..144,400..700` and `Figtree:ital,wght@0,300..900;1,300..900`).

- **Fraunces** (serif, variable weight + opsz axis) — `--font-display`. All headings (h1-h4, page/section/card titles), hero numbers, and the logo wordmark. Always weight 600, upright, never italic. Exception under trial: the training page (`training.css`) pins headings to `"opsz" 24` because the auto display cut renders thin, broken-looking f's. If it holds up, roll it out site-wide.
- **Figtree** (sans, variable weight 300-900) — `--font-body`. Body copy, buttons, inputs, nav, labels, eyebrows.

Point every `font-family` at the tokens (`var(--font-display)`, `var(--font-body)`); don't hardcode family names. `grassroots.css` also sets h1-h4 to display, 600, upright. Manrope, Inter, Syne and JetBrains Mono are retired. Caveat (handwriting) is retired everywhere except one place: the "Start here if you're a business owner" note under the home hero's "Post a project" button (`.ld-start` in `public/home/index.css`, scoped as `--font-hand`). It is an annotation pointing at a button, not copy. Don't use it for headings, body text or anywhere else. For numbers that must align (amounts in tables), use Figtree with `font-variant-numeric: tabular-nums` rather than a monospace.

### Type scale tokens (defined in `:root` in `grassroots.css`)

| Token | Value | Use for |
|---|---|---|
| `--type-display` | `clamp(2rem, 4vw, 2.6rem)` | page H1 (Fraunces 600) |
| `--type-h1` | `clamp(1.5rem, 2.6vw, 1.85rem)` | section H1 |
| `--type-h2` | `clamp(1.15rem, 1.9vw, 1.35rem)` | card / sub-section heading |
| `--type-h3` | `1.05rem` | mini header / panel title strong |
| `--type-body` | `0.92rem` | paragraph |
| `--type-meta` | `0.8rem` | secondary info, captions |
| `--type-eyebrow` | `0.7rem` | uppercase tracker / kicker |

**Rule**: every `font-size` declaration uses one of these tokens. The only exceptions are:
- `em`-relative sizing inside `<code>` blocks (parent-scaled is intended)
- `calc()` expressions tied to other tokens (e.g. avatar font sizing)
- Landing-page hero clamps that exceed display max (kept raw — flagged for a future `--type-hero` token)

When you need to express "uppercase tracker" use `font-size: var(--type-eyebrow)` plus `text-transform: uppercase` and `letter-spacing: 0.08em–0.12em`.

---

## Spacing

| Token | Value |
|---|---|
| `--space-1` | `0.25rem` |
| `--space-2` | `0.5rem` |
| `--space-3` | `0.75rem` |
| `--space-4` | `1rem` |
| `--space-5` | `1.5rem` |
| `--space-6` | `2rem` |
| `--space-7` | `3rem` |

**Rule**: gap, padding, margin should pick from this scale. One-off magic rems are how rhythm drifts.

---

## Color

The product has one palette: moss green on cream/forest surfaces. It is theme-aware, not theme-agnostic — every color comes from a token that swaps per-theme.

### Themes

Set on `<html data-theme="…">` by `theme.js` synchronously in head. Tokens defined per-theme in `field-office.css`.

- `dark-forest` — moss-on-deep-forest (user-selectable)
- `forest-soft` — softer forest variant (user-selectable)
- `dark` — neutral dark (user-selectable; the dark-mode toggle in the side nav resolves *here*, not to `dark-forest`)
- `light` — neutral light (user-selectable)

**Default**: follows the OS `prefers-color-scheme` — `dark` for dark systems, `light` for light, updated live as the OS preference changes. An explicit user choice (saved to `localStorage.grassroots_theme`) always wins and disables the live OS-tracking until cleared.

### Theme tokens

| Token | Use |
|---|---|
| `--fo-bg` | page background |
| `--fo-surface` | card surface |
| `--fo-surface-2`, `--fo-surface-3` | nested surfaces (deeper as you go) |
| `--fo-text` | primary text |
| `--fo-text-2`, `--fo-text-3` | secondary, tertiary text |
| `--fo-line` | hairline border |
| `--fo-line-strong` | emphasized border |
| `--fo-accent` | brand moss green |
| `--fo-accent-on` | text color on top of `--fo-accent` |
| `--fo-accent-soft` | translucent accent fill (hover, soft chips, gradients) |
| `--fo-accent-warm` | warm orange — pending/warn state only |
| `--fo-plan` | warm coral — destructive only |
| `--fo-status-closed` | terminal red for error-terminal status dots — exists because `--fo-plan` collapses into `--fo-accent-warm` in the light theme. Listings no longer use it: since the lock / unlist model (Oct 2026), past listings are neutral (`completed` → `--fo-text-2`, `unlisted` → `--fo-line-strong`), not red |

### Banned

- Pure red (#cc0000-ish, `#c0392b`-class) — anywhere
- Random orange that isn't `--fo-accent-warm`
- Hardcoded warm tints like `rgba(232, 142, 90, 0.18)`. That is the dark-theme `--fo-accent-warm` value, so in light theme it turns peach/pink against the terracotta text. Derive tints from the token: `color-mix(in srgb, var(--fo-accent-warm) 18%, transparent)` (same for `--fo-plan`).
- Any color picked from outside this token set, except for guaranteed-contrast hovers (see below)

### Annotation and brand-logo exceptions (home page)

- **Handwritten note** (`.ld-start`): `--fo-accent-warm` is pending/warn only, with one exception: the hand-drawn "Start here" note and arrow under the home hero button. It is a pointer, not a status, and it must not carry meaning anywhere else.
- **Brand logos** (`.ld-bring` on the home page): the Instagram and Facebook marks in the "What a student brings" card keep their real colors (Facebook `#1877F2`, Instagram's gradient) so they read at a glance. Use real brand colors only for real third-party logos, never for our own UI.

### Guaranteed-contrast exception

Primary button hover uses solid hex (`#b8e0c0` bg + `#14201a` text) because translucent token-based hovers blew out legibility in dark themes. If you ever need to bypass theme tokens for contrast, leave a code comment explaining why.

### Scoped illustration palettes

Illustrations that need colors the global token set doesn't carry (e.g. browns for soil/roots/wood) declare a small set of scoped CSS vars on the consuming component selector, with a `[data-theme="..."]` override block for per-theme variation. The vars stay component-local — they do NOT get promoted to `field-office.css`. Add a comment explaining why the brandkit's global tokens couldn't cover the case.

Canonical examples:
- `public/garden-stem.css` → `--gs-root`, `--gs-root-edge`, `--gs-soil-dot-color`
- `public/home/index.css` → `.ld-hero__garden { --ld-soil-line, --ld-soil-fill, --ld-soil-deep, --ld-soil-grain }`

### Light-mode page wash

In the `light` theme every page gets the home page's soft peach and green wash: radial gradients of `--fo-accent-warm` (30%) and `--fo-accent` (18%) on `body.gr-body`, alternating left and right down the page (`field-office.css`). The home page paints its own glows with `.ld-page-bg`, so it's skipped. Pages with their own background layer turn it off in light mode so the wash shows (e.g. `.ab-bg__paper` on the about page). Dark themes are unchanged.

### Card backgrounds — dark mode has none

In all dark themes (`dark`, `dark-forest`, `forest-soft`), card-shaped containers leave `background` unset (or `transparent`). Cards read as floating outlines defined by `--fo-line` borders + spacing, not as filled panels. Adding `var(--fo-surface)` / `--fo-surface-2` fills under cards in dark mode makes them disappear into the page or read as flat slabs — both reduce the visual hierarchy that the card metaphor is supposed to create.

Light theme keeps the fill because page background and card background need contrast to register as separate planes; on dark themes the border already does that work.

Pattern for scoping a card's fill to light theme only:

```css
.your-card {
  background: var(--fo-surface);
  border: 1px solid var(--fo-line);
  border-radius: 14px;
}
:root:not([data-theme="light"]) .your-card {
  background: transparent;
}
```

Applies to any container the team would call a "card", "panel", "callout", or "tile" — including `.bza__panel`, `.eng-list`, `.eng-actions`, `.gr-card`, and any new component you add.

**Exception — home page listing cards.** `.ld-peek-card` (the "what's on the field this week" marquee in `public/home/index.css`) keeps a solid fill in every theme: `var(--fo-surface)` in light, `var(--fo-surface-2)` in the dark themes. The marquee scrolls over the dotted page background, and transparent cards let the dots and glow show through the text. Dark themes use `--fo-surface-2` because `--fo-surface` is too close to `--fo-bg` to read as solid. Don't extend this to other cards without a similar reason.

---

## Components

The component primitives live in `grassroots.css`. Compose with their modifier classes — don't restyle from scratch.

### `.gr-pill` — status pill

Single class with kind modifiers, all theme-aware. Built-in dot indicator via `::before`.

| Modifier | When |
|---|---|
| `--accepted` / `--active` / `--live` | green, success state |
| `--pending` / `--warn` | warm orange |
| `--paused` | soft warm |
| `--closed` / `--completed` / `--muted` | grey |
| `--danger` | warm coral |
| `--no-dot` | drop the dot |

Sample listings (example posts from the fictitious owners in `marketplace.js` `SAMPLE_OWNER_IDS`) show a "Sample" pill in the card's recency slot: `--live --no-dot` restyled to a solid `--fo-accent` fill with `--fo-accent-on` text (the soft fill was too low-contrast on dark cards), `--type-meta`, sentence case, not uppercase (`.gr-listing-sample`).

### `.gr-biz-badge` — business trust badges

Earned badges for businesses, rendered by `business-badges.js` from the `get_business_badges` RPC. Rules live in `supabase/migrations/replace_clear_scope_with_no_disputes.sql`, which replaced `add_business_badges.sql`. Nobody sets a badge by hand.

| Badge | Earned when | Lapses |
|---|---|---|
| Active client | payment released in the last 90 days | yes, rolling 90 days |
| Repeat client | paid 2+ students, or rehired one | no |
| Quick approver | median delivered → released under 3 days, 2+ engagements | yes, rolling 90 days |
| No disputes | 3+ released payments, and no payment was ever reported as a problem or refunded, in part or in full. Card disputes at the bank aren't stored yet, so they don't count. | only if a payment is reported or refunded |

- Each badge is a flower, drawn in `business-badges.js` and painted by the `--fo-badge-*` tokens in `field-office.css`: Active client is a **sunflower** (gold), Repeat client a **rose** (red), Quick approver a **tulip** (pink) and No disputes **lavender** (purple). They share a leaf green and a seed brown. Light theme deepens every color. Rose red is the one sanctioned red outside `--fo-accent-warm` / `--fo-plan`. Flower shapes differ, so they still read apart without color.
- The flower sits on a round disc tinted 16% with its petal color and a 38% ring. No glow. On hover the disc lifts slightly and the tint deepens.
- Icons only, everywhere. The name and meaning live in `.gr-biz-tip`, a small popover (`wireBadgeTips()`). A mouse opens it on hover and closes it on leave. A tap or click pins it open, and another tap, a tap elsewhere, scrolling or Esc closes it. Keyboard focus on a listing-page badge opens it too. A tap never follows the card link.
- Marketplace card (`.gr-biz-badges`): every earned flower (four at most, 25px), right after the business name. Never collapse to `+N`. A business that has never released a payment shows a muted `New` chip.
- Listing detail (`.gr-biz-badge-block`): a facts line ("3 students paid · approves in ~2 days"), then one 34px `.gr-biz-badge-btn` per badge. Each is a real button with the badge name and meaning in `aria-label`.
- On a card, the icons drop under the business name when both don't fit on one line. The name never gets squeezed.
- If the RPC fails, render nothing. Never fall back to `New`.
- `?fakebadges=1` swaps in fixture data for previews.

### `.inbox__thread-waiting` — reply-time tag

Consultants only (`waitingTag()` in `inbox.js`). It shows on a conversation where the business wrote last. At 12 hours it reads "Reply soon · 14h" in a muted outline. At 24 hours it turns `--fo-accent-warm` and reads "Waiting on you · 30h", matching the training's one-day reply rule. Separately, the reply-nudge job (`/api/cron/reply-nudges`, 9am ET) sends each consultant at most one email a day. It lists every business message that passed 20 hours unanswered since the last run, and each message is only ever listed once. There's no in-app notification, because most people use Grassroots in a browser and see email first.

### `.adm-pb` — report playbook (admin)

`report-playbook.js` holds the playbook: each report reason has a priority, a response deadline, a goal, steps, a sentence on the usual outcomes and a fill-in note. It's written in the same voice as the training lessons: full, plain sentences, no fragments. An open report's drawer shows its playbook above Decide, and "Start the note from a template" fills an empty note. The Playbook button in the Reports header shows the whole guide. Priority chips: urgent uses `--fo-accent-warm`, high uses `--fo-accent-soft`, normal uses `--fo-surface-2`. Open reports sort urgent first, then oldest first.

### `.tr-panel--slides` — training slideshow

Each training module (`renderModule()` in `training.js`) is a slideshow: a cover slide with the module goal and a clickable lesson list, then one lesson per slide.

- The panel is sized to the screen (`min(760px, 100dvh - 2rem)`) so a slide reads without scrolling on a laptop. A slide that still overflows scrolls inside itself, and the nav stays pinned to the bottom. On phones slides start at the top instead of centering.
- Nav (`.tr-slide-nav`): Back · dots · Next. Dots (`.tr-dot`) are 8px with a 24px hit area. The current one stretches to 18px, and seen ones go half-accent. On phones the dots get their own row above two full-width buttons.
- Arrow keys and a horizontal swipe move one slide. Neither works inside inputs (the fee slider) or on the quiz. The arrow keys stop on the last slide, so finishing a module is always a click.
- The quiz is not a slideshow. It stays one scrolling form so you can look back at earlier answers before submitting.

### `.gr-report-link` + report dialog

`report-modal.js`. A quiet `--fo-text-3` text button with a flag glyph. It goes at the end of a profile, below a listing's content, and in the meta row of received messages. In the inbox it shows on hover or focus, and always on touch screens. The dialog reuses the `.gr-confirm-modal` card: six reasons as radios, an optional note (required for "Something else"), and a thank-you state. Never put it on the viewer's own things. Reports land in the admin Reports tab (`admin/reports.js`).

### `.gr-avatar` — universal avatar

One container + one img rule + size/shape/tone modifiers.

- Size: `--xs (1.6rem)` / `--sm (2rem)` / `--md (2.5rem)` / `--lg (3.5rem)` / `--xl (4.5rem)`
- Shape: `--round (50%)` / `--tile (12px)` / `--square (6px)`
- Tone: `--accent` (filled) / `--soft` (subtle)

Aliases (`.bza__user-avatar`, `.gr-bid-avatar`, `.pf-bv__avatar`, `.gr-listing-logo`, etc.) inherit from the same base. Don't add new aliases — pick a modifier instead.

**Fallback when no avatar image exists**: render the user/business's initials, **always uppercase**, via `getInitials(name)` from `/initials.js`. Two-word names → first + last initial (`"Moiz Dalal"` → `MD`); single-word → first letter (`"Alice"` → `A`); empty/missing → `?`. Never use a person glyph (`👤`).

### `.gr-btn` — buttons

Three canonical variants + modifiers:

| Variant | Use |
|---|---|
| `--primary` | filled accent — main CTA |
| `--secondary` | soft accent fill — secondary CTA |
| `--ghost` | transparent + line border — tertiary |
| `--danger` | ghost shape; coral on hover |

Modifiers: `--sm`, `--lg`, `--block`, `--pill` (default), `--square`, `--icon`.

Add `is-loading` to show an inline spinner (label hides, width preserved, click disabled). Works on `.gr-btn` and the `.inbox__composer-send` / `.gr-suggest-popup__submit` aliases.

**No pulsing/breathing CTAs.** Persistent prompts (e.g. "add headline", "set up payouts") draw attention through state and shape — dashed accent border, calm fill, accent text — not animation. Reserve motion for state changes (hover, click, on-mount), not idle loops.

### `.gr-empty-state` — empty state

Compact single-row format: small sprout glyph (via mask) + italic copy. Theme-aware via `--fo-text-2`. Respects `[hidden]`.

### `.gr-skeleton` — loading skeleton

Theme-aware shimmer placeholder using `--fo-surface-2` → `--fo-surface-3`. Modifiers: `--row`, `--line`, `--title`, `--avatar` (round 2.25rem), `--card`. Use `.gr-skeleton-stack` (grid wrapper) for composing multiple. Honors `prefers-reduced-motion`.

### Loading hierarchy

| Scope | Tool |
|---|---|
| First paint of a page | `loading-overlay.js` (auto-injected — full-screen frosted overlay with sprout, hides on `#…-gate` clear) |
| Partial load inside a panel | `.gr-skeleton` rows or cards |
| Action in flight on a button | `.is-loading` class on the button |

### `.gr-cookie-banner` — cookie notice

Auto-injecting dismissible bottom pill that explains we use cookies and links to `/privacy#cookies`. Rendered by `cookie-banner.js` (loaded `defer` on every page that imports `theme.js`). Renders once per visitor — dismissal is persisted to `localStorage["grassroots_cookies_acknowledged"] = "1"`. No opt-in/out controls; we don't load analytics or ad cookies, so the notice is purely disclosure.

Pinned bottom-right on desktop (`max-width: 28rem`, pill shape), full-width across the bottom on screens ≤ 560 px. z-index `1400` — above page chrome, below modals (1500-1700) so opening a modal cleanly hides it.

While the banner is visible, `body` gets bottom padding (5.5rem; 7.5rem at ≤ 560 px) via `body:has(> .gr-cookie-banner.is-visible)`, so it never covers the last row of content.

Don't render the banner on `/region-unavailable.html` (the geo-block page); the script skips that path. If you add other "no-account" landing pages, add their paths to the skip list in `cookie-banner.js`.

### `.gr-desktop-hint` — "works best on a computer" note

Inline, dismissible note rendered by `desktop-hint.js` into the first `[data-desktop-hint]` mount on the page. Shows only on touch screens ≤ 720 px (`(max-width: 720px) and (pointer: coarse)`), until dismissed once (`localStorage["grassroots_desktop_hint_dismissed"] = "1"`, shared across pages). It informs and never blocks signup. It sits in the document flow, never fixed, so it can't stack with the cookie banner. Border-only in dark themes, `--fo-surface-2` fill in light. Mounts today: landing hero under the CTAs, register page under the subtitle. Give each mount an `:empty { display: none }` rule so desktop layouts don't keep its margin.

### Touch-screen form fields

`grassroots.css` forces `font-size: max(16px, 1em)` on every text field, select and textarea under `(pointer: coarse)`. iOS Safari zooms into any focused field under 16 px and stays zoomed. Don't set a field's font-size below that on touch screens.

### `.ld-cv__deal` — offer terms block

The headline of the consultant offer viewer (`listing.html`): two side-by-side `.ld-cv__deal-item` boxes, **Offer** (amount, `--type-h2`, `--fo-accent`) and **Timeline** (days, `--type-h2`, `--fo-text`). Labels are `--type-eyebrow` uppercase in `--fo-text-3`. Border-only in dark themes; `--fo-surface-2` fill in light only. The pitch message never goes here — it lives in the default **Pitch** tab with its supporting files (`.ld-cv__file` rows, same border-only rule).

Bio tab order is fixed: header (name, degree line, `.pf-bv__meta-row` with city · completed projects · joined · short `LinkedIn ↗` link) → education → ratings last. Never print a full URL in the meta row.

### `.gr-onb-*` — walkthrough (spotlight + movable card)

The first-run tour (`onboarding.js`, `onboarding.css`; pages load it through `/onboarding-shim.js`). The page dims and `.gr-onb-spot` highlights the current element; the overlay never blocks clicks, so dropdowns, dialogs and file pickers keep working. The card (`.gr-onb-tooltip`) has a `.gr-onb-grip` labelled "Drag to move" and can be moved by mouse, touch or arrow keys. Every step carries one `.gr-onb-status` marker: "Your turn", "Your turn · optional", "Done" or "Just a look". The primary button reads "Skip for now" until the step's action is done, then "Next". Copy is full sentences, casual but professional, and never states fee numbers. A page that a tour step points at must load the shim, or the step is skipped. The old vine is retired; don't bring it back.

### `.dash-notifications-filters` — notification filter chips

One shared chip row for both roles, on the dashboard panel and `/notifications.html`: All, Offers, Engagements, Payouts (consultant) or Payments (business), Meetings, Reviews. Sentence case. The type-to-chip mapping lives in `dashboard-notifications.js`; a new notification type must be added there or it only shows under All.

### `.po-info` + `.po-info-pop` — click-to-reveal explainer

A quiet text button with an "i" icon that opens a fixed-position popover clamped to the window (`payouts.js` `setupInfoPopover`). Use this pattern for reassurance or explainer copy instead of always-visible text. Every claim in the payouts popover was checked against the code and Stripe's docs; re-check before editing.

### Consultant engagements table and the garden

The consultant dashboard lists engagements in a plain table (`#cdash-engagements-panel`, tabs All / Offers sent / In progress / Past), matching the business side; on phones each row stacks into a card. Stage rules are shared in `engagement-stage.js`. The garden lives only on the profile (`garden.js`, `garden.css`): one flower per engagement whose payout was released, planted automatically, with a `flower_planted` notification linking to `/profile.html?flower=<bid>#pp-garden-section`. Background options under review are in `public/garden-directions.html` (noindex, not linked).

---

## Email

Transactional emails use one layout: `lib/email-template.js`. Copy for each event lives in `lib/notification-emails.js`.

- Lockup: sprout mark + lowercase `grassroots` wordmark in Fraunces 600, outside the card. Card order: glyph, listing title as an 11px caps eyebrow, heading (Fraunces), one intro line, progress stem (engagement emails), label / value facts, the other person's note with their initials, one closing line, one button. Payout emails lead with the amount as a 52px hero.
- Glyphs: 44px moss-soft disc with a 24px stroke icon, one per event family (offer, counter, accepted, delivered, changes, payment, review, declined). Accepted is the outlined sprout. Declined and withdrawn use the muted grey disc.
- Images live in `public/email/` as SVG sources plus 2x PNGs, built by `node scripts/build-email-assets.js`. Emails load the PNGs, since Gmail drops SVG. Each has a light and a dark file. Stem labels are live text, so no font is baked into an image.
- Colors are the light and dark-forest tokens from `field-office.css`, hardcoded because mail clients can't read CSS variables. Change both places together. Muted text is #5f6862 (not `--fo-text-3`) so 11–13px text passes 4.5:1. Dark mode is border-only: no card or note fill.
- Same voice as the site: sentence case, second person, short sentences, no exclamation points. Subjects name the listing in quotes.
- Subject emoji: one, leading, for good news or a call to act (📬 offer, ⏳ counter, 🤝 counter accepted, 🌱 accepted, 📦 delivered, ✏️ changes, ✅ released, 💸 paid, ⭐ review). Declines and withdrawals get none. Never emoji in the body.
- One button per email, labelled with the action ("Review the offer"), always an absolute link. A second path is a text link beside it ("Ask for changes").
- The footer says why they got it, links to email settings and the dashboard, invites replies, and shows the mailing address. No unsubscribe link: these are transactional.
- Business-facing emails never mention free offers.

## Page shell

- `.gr-shell` — narrow content (max-width 560px)
- `.gr-shell--wide` — wide content (max-width 960px+)
- `.gr-page-intro` — eyebrow + title + subtitle stack
- `.gr-page-eyebrow` — `--type-eyebrow`, uppercase, accent color
- `.gr-title` — page H1 (Fraunces, sized via `--type-display` in `field-office.css` overrides)
- `.gr-subtitle` — page subtitle (display or body font per page)

Side nav (`.bza__side`) injects via `side-nav.js` unless the page renders its own `<aside class="bza__side">`. Loading overlay (`loading-overlay.js`) auto-injects on every page that imports it.

### Phone layout (≤ 768 px) — `.bza-mbar` top bar + drawer

`mobile-nav.js` (imported by `side-nav.js`; the two dashboards load it with their own `<script>` tag) injects `.bza-mbar` (wordmark + menu button, 56 px, sticky) and `.bza-mbar__scrim` into `.bza`. At ≤ 768 px the `.bza__side` sidebar becomes an off-canvas drawer (`min(300px, 84vw)`, slides from the left; `.bza--nav-open` on `.bza` opens it). The desktop collapsed state is lifted while on a phone and restored above the breakpoint. Content runs full width with a 16 px gutter (`.bza__main { padding: 1.25rem 16px 2.5rem }`). Escape, the scrim, or any nav item closes the drawer.

Wide content on phones scrolls inside its own container, never the page: the kickoff grid (`.eg-calendar-wrap`, sticky time column), the journey flowers plant row, and the marketplace section tracks. Check with `document.documentElement.scrollWidth === clientWidth` at 390 px.

---

## Stylesheet cascade

Order matters. Always:

1. `grassroots.css` — tokens, components, base
2. `field-office.css` — theme tokens + theme-aware overrides
3. Page-specific (`listing.css`, `engagement.css`, `register-flow.css`, `home/index.css`)

When adding a new component primitive, put it in `grassroots.css`. When the look needs to swap per-theme, add the override in `field-office.css` under the appropriate `[data-theme="…"]` block. Don't duplicate component definitions in page-specific files.

---

## Accessibility

These are non-negotiable for new work.

### Focus rings

Every keyboard-focusable element has a visible focus state. The baseline rule in `grassroots.css` covers `a`, `button`, `summary`, `[role="button"]`, and `[tabindex]:not([tabindex="-1"])` with `outline: 2px solid var(--fo-accent); outline-offset: 2px`. Don't suppress with `outline: none` — if you need a custom focus, use `:focus-visible` and replace the ring, don't remove it.

Inputs/textareas/selects use the existing border-glow pattern (`border-color: var(--fo-accent); box-shadow: 0 0 0 3px var(--input-focus)`) and are intentionally exempt from the baseline rule.

### Hit targets

Minimum 32×32 for stand-alone interactive elements (per WCAG 2.5.5). Inline links inside text flow are exempt.

If a button is small for visual reasons (an icon button, a chip), expand the click area with padding + (optionally) a negative margin to preserve layout — don't shrink the visual.

### Disclosure widgets

Toggles that show/hide content need:
- `aria-expanded="false|true"` on the trigger (kept in sync via JS)
- `aria-controls="<id of the disclosure body>"`
- Native `<details>` is fine — it has built-in ARIA.

Toggle switches (binary on/off) use `aria-pressed` and an `aria-label` that names the action ("show password", "mark as read").

### Modal / overlay focus

When opening a modal (consultant viewer, suggestion box, payment modal, welcome popup), move keyboard focus into it (typically the close button) via `requestAnimationFrame`. On close, restore focus to whatever opened it. Track this with a small piece of state (e.g. `returnFocusEl`) — don't rely on the browser to figure it out.

Esc closes any modal. Arrow keys navigate within a slideshow when open.

### Motion

Respect `prefers-reduced-motion: reduce`. Long shimmer / spin animations should slow down or stop. Heavy transitions on bio collapses, side-nav slides, etc. should be wrapped in a `@media (prefers-reduced-motion: reduce)` override that sets `transition: none`.

---

## Forms

### Required-field asterisk

Native form controls auto-mark themselves: a `.gr-label` containing an `<input>`, `<textarea>`, or `<select>` with the `required` attribute gets a coral `*` (`--fo-plan`) appended to its label via CSS `::after`. Don't write the asterisk in HTML.

For custom controls (multi-select, file picker, anything that isn't a native `[required]` input), add `.gr-label--required` to the label to force the same asterisk:

```html
<div class="gr-label gr-label--required">
  <span>categories</span>
  <!-- custom control here -->
</div>
```

### Optional-field hint

Inside a label, mark optional fields with `<span class="gr-optional">optional</span>` — renders as `(optional)` in italic muted text after the label.

### Inline field errors

Validation errors sit directly under the field they're about, never in a toast or a status line at the bottom of the form.

- Text in Figtree, `--type-meta`, weight 500, color `--fo-plan` (the same coral as the required asterisk).
- The input gets `aria-invalid="true"`, a `--fo-plan` border and a 3px `--fo-plan` ring at 22%, and `aria-describedby` pointing at the error.
- On submit, focus moves to the first invalid field. Name the field in the message ("Enter your phone number."), not "Please fill out this field."
- Canonical classes: `.reg-field-error` (register, business basics) and `.cl-field-error` (post a project).

---

## Layout idioms

- **Cards**: `border: 1px solid var(--fo-line)` on `var(--fo-surface)` background, radius `12–16px`. Subtle shadow only when the card is interactive.
- **Inset surfaces**: nested cards/panels go to `--fo-surface-2`, then `--fo-surface-3` for the deepest layer.
- **Status row patterns**: eyebrow (uppercase tracker, --type-eyebrow) → value (Fraunces, --type-body or --type-h3, weight 600). See `.eg-meta__label` / `.eg-meta__value` for the canonical pair.
- **Money breakdown**: a short `<dl>` of label → amount rows, label in `--fo-text-2`, amount right-aligned with `tabular-nums`, last row (the total) weight 600. Negative lines use a real minus (`−$3.20`). See `.eg-delivery__breakdown` (who got what after support splits a payment) and `.adm-pay-kv` on the admin payments drawer.
- **Page H1 + subtitle**: `gr-title` with `gr-subtitle` directly below. Don't add a third level above unless the page has a clear category (use `gr-page-eyebrow` for that).

---

## What to do when you're unsure

1. **First**: read this file. The answer is usually here.
2. **If a component looks like it could fit one of the primitives** (`.gr-pill`, `.gr-avatar`, `.gr-btn`, `.gr-empty-state`, `.gr-skeleton`) — use it. Don't make a parallel system.
3. **If you need a new color** — it doesn't exist. Use the closest theme token, or propose a token addition (with the per-theme overrides) before introducing one.
4. **If you need a font-size that isn't in the scale** — start by trying the nearest token. If you genuinely need something between, the answer is usually "make it the same as a neighbor for rhythm" rather than "add a new size."
5. **If you find yourself bypassing tokens for a quick fix** — leave a comment explaining why. Future you will thank present you.

---

## Known cascade traps

These have all caused real bugs. Check them first when a visual change isn't taking effect:

1. **Duplicate selectors across `grassroots.css` and `field-office.css`.** A few components (`.ms-*` multiselect, `.gr-search-bar*`) used to have stale rules in `grassroots.css` with hardcoded hex colors, while `field-office.css` had the newer theme-aware version. By source order, field-office.css wins at equal specificity — but if a grassroots.css rule has higher specificity it'll override and you'll see hardcoded colors leaking through on dark themes. **Pattern**: keep canonical theme-aware version in `field-office.css`, structural-only in `grassroots.css`. Don't reintroduce parallel definitions.

2. **`body.gr-body * { text-transform: none }` is a universal reset** that silently breaks any element trying to use `text-transform: uppercase`. The selector has specificity (1, 1) which beats single-class rules. To assert uppercase on a tracker (eyebrow, stat label, etc.), bump specificity (e.g. `body.gr-body .your-class`) or use `!important`. Already done for `.gr-section-h`.

3. **`[hidden]` used to lose to component `display` rules.** Rules like `.bza__banner { display: flex }` beat the UA `[hidden]` rule, so "hidden" banners, links and pills stayed on screen. `grassroots.css` now has a global `[hidden] { display: none !important }`, so the attribute always wins. To show something, remove the attribute; never style `[hidden]` back to visible. Per-class `.x[hidden]` rules are now redundant but harmless.

---

## Files to touch carefully

These are the structural files. Edits propagate widely:

- `public/grassroots.css` — tokens, base, all `.gr-*` component primitives
- `public/field-office.css` — theme tokens, theme-aware overrides
- `public/theme.js` — applies `data-theme` synchronously in head
- `public/loading-overlay.js` — auto-injects the first-paint overlay
- `public/side-nav.js` — auto-injects the floating side nav

---

## Changelog discipline

When adding a new token or component, add a row to the relevant table in this file in the same commit. Brandkit drift is the original sin we're trying to prevent.
