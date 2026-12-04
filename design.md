# Anthology — Design Source of Truth

The single, centralized reference for visual design, components and interaction
rules. When a design decision changes in the code, update this file in the same
change. If something here conflicts with the code, the code wins — then fix
this file.

## Principles

- **Dark-first.** The app is designed on dark surfaces; light surfaces exist
  only for content cards (memoir cards and the light selector variant).
- **Plain, user-facing copy (ELI10).** No developer jargon in the UI — say
  "Memory (Anthologies)", not "store/cache/service worker".
- **App voice.** The app speaks as itself or to "you" — no first-person plural
  ("we", "our", "us").
- **Color semantics:** accent cyan = interactive/selected · red = destructive ·
  green = neutral toggle actions.
- **No emojis for actions.** Action controls use the SVG icon set (see Icons).
- **Minimal chrome.** Small labels, quiet secondary text, color reserved for
  meaning.
- **Accessible by default (WCAG 2.2 AA / ISO/IEC 40500:2025).** Every new
  control ships keyboard-operable with a translated `aria-label`; see the
  Accessibility section below.

## Accessibility (WCAG 2.2 AA)

- **Landmarks**: skip link (`a11y.skipToMain` → `#main-content`) in `RootView`;
  `<main id="main-content">`, `<footer>`, Bootstrap `<nav>` for the header.
- **Focus**: keyboard-only ring (`#22d3ee`, 3px) in `index.css`, **scoped to
  `@media (hover: hover) and (pointer: fine)`** so touch devices never show a
  ring; `:focus:not(:focus-visible)` removes click outlines everywhere, the
  mobile tap highlight (`-webkit-tap-highlight-color`) is disabled globally,
  and Bootstrap's blue focus glow on form controls is neutralized. Text
  inputs/selects keep the ring on desktop click (browsers treat them as
  keyboard targets — you are about to type).
- **Target size**: icon-only controls use `.icon-button` (min 24×24, centered).
- **Buttons over spans**: interactive controls are `<button type="button">`.
  Embed play overlays (YouTube/Vimeo/archive/Spotify) use
  `role="button"` + `tabIndex` + `Enter`/`Space` because they must contain an
  iframe when active.
- **Forms**: `<label htmlFor>` + `useId()` everywhere; validation uses
  `aria-invalid` + `aria-describedby`; errors/warnings use `role="alert"` /
  `role="status"`; checkboxes are wrapped in their `<label>`.
- **State**: expandable category cards and list-skin memoirs expose
  `aria-expanded`; anthology items in the selector expose `aria-pressed`.
- **Media**: every iframe has a `title`; decorative images/SVGs are
  `aria-hidden`/`alt=""` with the control carrying the accessible name.
- **Contrast**: text over patterns relies on the 60% `--bg-film-alpha`
  (white text ≥5.7:1, `zinc-100` ≥5.2:1 even on a white pattern). Footer and
  loader status text use `#f4f4f5`; card `[+]/[-]` indicators use `zinc-100`;
  placeholders use `zinc-400` on solid dark inputs.
- **Tooling**: `eslint-plugin-jsx-a11y` runs in `bun run lint` (0 errors
  required); rules for keyboard events, static-element interactions, labels,
  iframe titles and alt text are errors, not warnings.

## Colors

| Role | Value | Where |
|---|---|---|
| Page background | `#242424` (+ pattern classes) | `index.css`, `RootView` |
| Accent (base) | `#06b6d4` | badges, `border-sky-500/40` glows |
| Accent on light surfaces | `#0891b2` | selected anthology (light variant) |
| Accent on dark surfaces | `#22d3ee` | selected anthology (dark variant) |
| Danger / destructive | `red` / `#dc2626` | delete buttons, validation borders |
| Neutral toggle (green) | `rgb(143 200 129)` | "Anthology Info" button |
| Dark surface | `#161b22` | banner fallback, search input |
| Modal surface | `#0d1117` | every modal card |
| Modal control | `#21262d` | modal inputs, secondary buttons |
| Modal text | `#e6edf3` | modal copy |
| Modal muted text | `#b1bac4` | modal helper/meta copy |
| Modal borders | `#30363d` / `#7d8590` | card / interactive controls |
| Embed box | `#1a1a2e` | click-to-play placeholders |
| Light card | `#f9f9f9` | memoir cards |
| Light panel | `#f1f5f9` | selector panel (light variant) |
| Dark panel (translucent) | `rgba(255,255,255,0.06)` | selector panel (dark variant) |
| Muted text on patterns | `#e2e8f0` | settings card descriptions |
| Text on dark | `white` | page copy |
| Text on light | `#1a1a1a` | memoir cards, outside-modal controls |
| Secondary text | `#333` / `#555` / `#666` | titles / content / meta |
| Interactive text hover (dark) | `#cbd5e1` + 25% black backing | text-only buttons on dark/patterned surfaces |
| Interactive text hover (light) | `#555` + 6% black backing | text-only buttons on light cards |
| In-card link hover | `#1e4e8c` | search-result anthology links |
| Input border | `#cbd5e1` | dropdowns, search bars |

**Category colors:** 15 neon `border-*/shadow-*` presets hashed per category
name (`UserContracts.CATEGORY_COLORS` + `getCategoryStyles`). Never hardcode a
category color.

## Typography

- Font: **Inter** (global, `index.css`).
- Sizes in use: modal titles ~1.2rem · memoir titles 1rem · memoir content
  0.9rem · meta (date/address) 12px · UI labels/inputs 14px.
- Weights: 600 for titles and the selected selector item, 500 for labels.

## Components

### Modal / sheet (`src/components/Layout/Modal.tsx`)
- Bottom sheet at all sizes; sidepanel variant for the nav (`placement="end"`).
- Height `min(600px, 90dvh)` by default; pass `height` to override (the
  copy/move modal uses `min(700px, 90dvh)`). Portrait sheets sit `40px` above
  the screen bottom.
- Portrait: content anchored to the top of the sheet (grows **downward**);
  desktop: bottom-anchored. Card capped to the sheet (`calc(100% - 6px)`).
- **Only inner content scrolls** — the frame (title, actions) stays fixed.
  Give the scrollable region `flex: 1 1 auto; min-height: 0; overflow-y: auto`.
  The card itself never scrolls, so the pattern and its black `::before` film
  stay fixed instead of scrolling away and revealing the sheet behind.
- **Patterned cards are opaque** — the base stays `#0d1117`; the pattern and
  the `rgba(0,0,0,0.8)` film sit on top. Never make a modal card transparent
  when it overlaps another panel or its text will ghost through.
- **Dark surface by default** — `#0d1117` card, `#e6edf3` text, `#30363d`
  border, 14px radius, `color-scheme: dark` for native controls. Inputs and
  secondary buttons use `#21262d` with `#7d8590` borders (≥3:1); primary
  actions use `#22d3ee` with `#0d1117` text.
- QR codes, camera feeds and brand icons stay light/unchanged for function.
- Closes on `pointerdown` outside (mouse/touch/pen).
- **Never nest Modals** — use an inline screen toggle (see `DownloadReduxStore`).
- Closed modals render only their trigger; the `Offcanvas` tree and body mount
  when opened, so long memoir lists don't pay for closed sheets.

### Buttons
- Primary: `#111827`, white text, radius 0.75rem.
- Danger: red, white text.
- Cancel: `#e2e8f0`, dark text.
- On dark surfaces (modals, share, settings): primary `#22d3ee` with
  `#0d1117` text; secondary/cancel `#21262d` with `#e6edf3` text and a
  `#7d8590` border.

### Interactive text
- Text-only controls use `.text-hover` on dark surfaces, `.text-hover-light`
  on light cards, and `.text-hover-link` for blue in-card links.
- Dark: white → `#cbd5e1` with a 25% black backing; light: `#333` → `#555`
  with a 6% black backing; links: `#2b6cb0` → `#1e4e8c`. 150ms color and
  background transition.
- The dark backing keeps the hover text ≥4.5:1 on the 60% pattern film; without
  it `#cbd5e1` would drop below AA.
- Hover applies only under `@media (hover: hover) and (pointer: fine)` and is
  disabled under `prefers-reduced-motion`.
- Never apply these classes to primary/danger/icon buttons or selected states;
  accent cyan remains reserved for selection.
- Bootstrap’s `.text-white` uses `!important`; text-hover elements must use
  `text-zinc-100` (or another non-important class) so the hover color can win.

### Anthology selector (`src/components/Layout/ContractSelector.tsx`)
- Panel background: `#cbd5e1` (light variant) / `rgba(255,255,255,0.06)`
  (dark), radius 10px, padding 10px.
- Dropdowns: border `1px solid #94a3b8`, radius 6px, padding `4px 8px`.
- Selected item: bold + accent (`#0891b2` light / `#22d3ee` dark).
- Variants: `dark` (default; used by modals and /share) · `light` (unused
  today). `showUserSelect={false}` hides
  the user dropdown where only local matters (/share, copy/move modal).

### Memoir cards
- Light card `#f9f9f9`, radius 8px, `0 1px 3px rgba(0,0,0,0.1)` shadow.
- Title + content centered; meta (date) centered under the content.
- Action row: icon order **edit · move · copy · share · delete**, `18px` gap,
  centered under the date. Local-only actions gated by `isLocalAnthology`.
- Long user content wraps with `overflow-wrap: anywhere` (not only
  `word-break: break-word`) and cards carry `contain: inline-size`. Otherwise a
  single unbroken URL can widen the whole page on mobile as
  `content-visibility` renders each card during scroll.

### Memoir loading
- List, Media, and Text skins render memoirs in chunks of 50
  (`MEMOIRS_CHUNK_SIZE`).
- A sentinel 300px below the viewport auto-loads the next 50; a visible
  **Load more** button is the keyboard/fallback control for the same action.
- A live status shows `Showing {loaded} of {total} memoirs`; when every memoir
  is mounted it changes to `All {total} memoirs loaded`.
- Search and order changes reset to the first 50; deletions clamp the window.
- JSON skin is exempt — it intentionally renders the complete anthology.

### Share sheet
- Round brand buttons (44px) with official marks from `public/icons/`
  (white glyphs): X `#000000` · WhatsApp `#25D366` · Telegram `#26A5E4` ·
  Facebook `#1877F2`. `title`/`aria-label` required; opens the platform intent
  link.

### QR GIF art
- The GIF is uploaded in **Settings → QR**, stored as a Blob in
  **IndexedDB** (not Redux: redux-persist writes the whole store to
  localStorage, and a 5 MiB GIF would blow the quota). Only
  `{name, size, updatedAt}` lives in `connectSlice`.
- The settings row shows the loaded GIF as a 72px preview next to the stacked
  Replace/Remove actions instead of printing the filename. The preview comes
  from a temporary object URL that is revoked when the GIF changes, is removed,
  or the component unmounts.
- In the share panel, **Enable GIF** sits beside **Add Password**; the mapping
  controls stay under the collapsible **GIF Settings**.
- It applies to every QR share (single and group) when **Enable GIF** is
  checked in the share panel. `qrGifEnabled` and the mapping settings are
  persisted in `connectSlice`.
- Controls are collapsible: dark clamp **40–70%** (default **70%**), duotone
  **on**, keep finder/timing patterns black **on**. Higher clamp = more colour,
  lower contrast; >40% shows the risky hint. The GIF stays on the sender and
  the wire format is unchanged.
- Art failure never blocks the transfer: fall back to the plain QR and show the
  typed `ART_*` error.
- The `/gif` decoder is dynamically imported, cached for one decoded GIF, and
  excluded from the initial bundle.
- The share sheet uses `min(800px, calc(100dvh - 52px))`; the QR frame is
  260px around a 250px canvas. On shorter viewports the card scrolls and
  expanding the controls advances that internal scroll so the controls stay
  visible.

### QR loading animation
- **Settings → QR** selects one of four GLSL effects: Ink bloom, Scratch card,
  Random scratch, ASCII bloom. Default: **Ink bloom**.
- The receiver scan modal overlays a decorative WebGL2 canvas on the camera
  preview, driven by the collected 0–1 receiver progress. The raw `<video>` is
  still the decoder input; the overlay never affects scanning. The camera
  preview is a **square 1:1 frame**, not 4:3.
- The overlay canvas is **10% transparent** (90% opacity) so the camera stays
  faintly visible through dark coatings for aiming.
- The visual overlay progress is stretched to at least **one second** from the
  first collected block. If the transfer finishes sooner, the scanner holds
  the review transition until the animation reaches 100%; the transfer itself
  is already complete. Turning the animation off removes the delay.
- Ink bloom normalises its radius to the frame's farthest corner, so the frame
  is fully covered at 100% rather than at ~80%.
- Scratch card reveals diagonally from the top-left. Random scratch uses fully
  random stroke directions and a random reveal order, so scratches appear all
  over the frame.
- The scanner has a persisted **Loading animation** checkbox (default on).
  Turning it off exposes the raw camera. The overlay starts at 0% and the
  selected animation name is shown beside the checkbox.
- **Settings → QR** also has a **Scan progress bar** switch (default off). When
  on, the receiver shows the bar and the blocks/frames readout; the camera
  hint stays visible. The bar is 7px tall and the centered readout sits 4px
  below it. Existing persisted stores are migrated once so the old `true`
  default does not keep it on.
- WebGL2 or shader failure is silent: the canvas stays transparent and the raw
  camera remains visible. The canvas is `aria-hidden` and pointer-events-free.
- ASCII bloom uses a fixed 56-column grid; glyphs and the dim cell background
  take the local camera colour, keeping the effect colour-matched and digital.
  Textures are generated once and cached; the renderer is capped at 30fps and
  2× DPR. `prefers-reduced-motion` freezes time-based wobble while keeping the
  progress reveal.
- The spike's per-effect sliders (Threads, ASCII size) are not part of the app;
  the app uses tuned defaults.

### QR passphrase
- The share sheet replaces the old **Streaming…** line with **Add Password**
  (or **Password set** when active). The collapsible form has an optional
  password input, **Set**, and **Remove**.
- The password is local component state only — never Redux, localStorage, or
  the share envelope. It is passed to `useQrStreamWriter`; applying or removing
  it rebuilds the writer and restarts the QR stream, so the receiver must
  rescan.
- An empty password means a clear transfer.
- The receiver uses `wrongKey`/`retryKey` from `useQrStreamReader`. When a
  stream is locked, the scan modal shows a password field and **Unlock**;
  wrong keys can be retried without rescanning.
- While a password is set, the plaintext **Download share file instead** link
  is hidden. The planned rc.4 **Download anthology GIF** can replace that
  fallback in a follow-up.

### Reading panels (/about, /privacy)
- Shared `readingPanelStyle` (`src/styles/readingPanelStyles.ts`): dark
  `#0d1117` surface, `#e6edf3` text, radius 12px, padding 24px, max-width
  720px, `color-scheme: dark`.
- About expands to 1040px with 20px/12px padding in onboarding mode.
- Both pages use `readingPageStyle` with top alignment, `50vh` minimum
  height and 2rem/1rem outer padding, so navigating between them doesn't jump.
- Light text; section headings in amber `#f0b72f`. The hashed pattern uses the
  same 80% black film as modals. The About onboarding iframe stays light
  (`#fdfaf4`) because its document is authored for a light background.

## Icons

- SVG set in `public/icons/` (`edit`, `copy`, `copy-clipboard`, `share`,
  `delete`), referenced with **absolute paths** (`/icons/…`).
- `copy-icon.svg` (overlapping pages) is the **copy/move memoir** action;
  `copy-clipboard-icon.svg` (clipboard) is **copy to clipboard** (memoir text,
  share link). Do not swap them.
- Sizes: `18px` actions · `16px` inline (wallet disconnect, buffer decline).
- Black SVGs: add `filter: invert(1)` when placed on dark surfaces.
- Remaining emojis (allowed): 📝 add memoir, 💾 download, 📲 install,
  ✅ buffer accept.

## Backgrounds (`src/styles/backgrounds.css`)

- Pattern classes + `.bg-overlay::before` dark film; element must be
  `position: relative`.
- The film uses `--bg-film-alpha: 0.6` (60% black). This is a contrast
  requirement, not decoration: a pure-white pattern under 50% left white text
  at 3.98:1 (fails AA); 60% gives 5.74:1. White and `text-zinc-100` text pass
  on every current/future pattern. Never lower it for a text-bearing surface,
  and never rely on `text-shadow-dark` for contrast. Muted text on patterns
  must be at least `text-zinc-100` (`text-zinc-300/400` fail at 60%).
- `getBgClass(key)` hashes a key to a pattern — deterministic per category or
  anthology. Future pattern classes automatically inherit the film as long as
  they are paired with `.bg-overlay` (or added to `BG_CLASSES`).
- Toggle: `dapp.categoryBackgroundsEnabled`; anthology pages sync the footer via
  `dapp.anthologyFooterBgClass`.
- New patterns: add the class to `backgrounds.css` **and** `BG_CLASSES` in
  `src/utils/backgrounds.ts`.

## Interaction rules

- **One embed plays at a time** (`thirdPartyEmbeds/embedPlayback.ts` registry).
  YouTube/Vimeo/archive.org/Spotify are click-to-play; activating another embed
  deactivates the previous one.
- **Embeds load cheap first**: poster thumbnail + click-to-play (YouTube
  thumbnail, Vimeo/Spotify oEmbed thumbnails, archive.org image service);
  third-party scripts (Twitter, Reddit, Instagram) load only when scrolled
  into view.
- **Third-party embeds are consent-gated**: `EmbedRenderer` shows a placeholder
  until the provider is allowed in Settings or the user chooses **Load once**.
  Default is off. Never mount an embed or fetch its thumbnail/oEmbed before
  consent. Provider names and official policy links live in
  `src/utils/socialEmbedProviders.ts` and are shared by About, Settings and the
  consent placeholder.
- **Search** matches words by prefix ("tes" finds "test") or ≥90% similarity
  for typos (`SEARCH_ACCURACY` in `src/utils/searchMatch.ts`); no mid-word
  substring matching ("test" won't match "latest"). Used by the anthology
  filter and the global search.
- **Social tracking cleanup is allowlist-based**: `removeSocialTracking` keeps
  only the params each provider needs (`v`, `list`, `t`, `story_fbid`,
  `context`, …) and drops every other query param, so new random tracking
  names (`exln`, `mibextid`, `share_id`, …) need no denylist entry. It cleans
  every HTTP(S) URL in memoir content in place, preserving surrounding text.
- **Never use `<datalist>`** on mobile (system autofill can't be suppressed) —
  build custom dropdowns (`TitleEditor`).
- **Mobile-first control rows**: toolbars stay on a single line down to 320px —
  compact controls only (36px height, 14px font, `whiteSpace: nowrap`, 8px
  gaps, max ~3 per row). Long labels get their own line above the controls
  (`ChangeAnthologyDefaultSkin`). The skin selector labels stay in English
  (product terms: Media/Text/Json/List/Playlist) so the row never widens in
  other languages.
- **Destructive actions** always get a confirm modal that names what is deleted
  (e.g. "Delete private memory — All anthologies"; "All its memoirs will be
  deleted too").
- **Auto-fill title:** When a URL is present in Add/Edit Memoir, an "Auto-fill
  title" button fetches the media title via public oEmbed/metadata APIs.
- **Deep links & QR codes:** On-chain anthologies share via
  `/?contract=0x...` URLs (encoded in the QR code so both native phone cameras
  and the in-app scanner open the anthology directly) and can be cloned offline
  via "Save to Private Memory".

## Localization

- Built-in dictionaries: **English (`en`, source of truth) and Spanish (`es`)**
  in `src/i18n/translations.ts`. The `es` object is typed
  `Record<TranslationKey, string>` so a missing translation fails the build.
- All UI copy goes through `t("key")` from `useTranslation()`
  (`src/i18n/useTranslation.ts`). Never hardcode user-facing strings.
- Locale preference lives in `dappSlice.locale` (`"auto" | "en" | "es"`,
  persisted). `"auto"` (default) resolves from `navigator.languages`: any
  `es*` language selects Spanish, everything else falls back to English.
- The hook syncs `<html lang>` with the resolved locale, which lets the
  browser/OS offer **real-time translation** for languages without a bundled
  dictionary. Supported locales show no translate prompt.
- **`translate="no"` guards**: user-generated content (anthology titles,
  categories, subcategories, memoir titles/content, JSON dumps) must carry
  `translate="no"` so native browser translation never rewrites saved data.
- **"Memoir" is a product term** — never translate it. Every dictionary keeps
  `memoir` / `memoirs` verbatim (Spanish uses *memoir/memoirs*, not
  *recuerdo*). Same for "Anthology" as the product name.
- The language picker is `LanguageSelector` in `/settings`.

## Known limitations

- Facebook embeds have a ~350px minimum width (their iframe) — best effort.
- `navigator.storage` / `caches` are unavailable on insecure origins (LAN
  `http://` dev) — storage panel shows "—" there; fine on HTTPS.
- Spotify playback started inside its own iframe can't be detected (two Spotify
  players may overlap).
