# Design System Master — Digital Portfolio (VNU-UL K70 Business Law)

**Source:** `ui-ux-pro-max` (`Legal Services #40` + `Portfolio/Personal #11` + `Accessible & Ethical` + `Minimalism & Swiss Style` + `Editorial Grid`) combined with `unslop` craft rules.

## Direction
- **Product:** Academic Digital Portfolio showcasing 6 mandatory LMS coursework dossiers by Nguyễn Huy Dũng (MSSV: 25063069), K70 Business Law, VNU-UL.
- **Character:** Calm, authoritative, scholarly, warm.
- **World:** Printed Vietnamese law review & archival legal dossier — warm cotton paper, dark iron-gall ink, crisp 1px hairlines, restrained legal navy.
- **Moments:** (1) Printed-folio student credential sheet with real portrait in the Hero; (2) High-resolution authentic coursework exhibits framed on archival mats.
- **Signature:** Monospace legal section markers (`§ 01` – `§ 06`) paired with 1px horizontal archival rules.

## Tokens
- **Surfaces (Dual Polarity — Warm Paper default & Fontshare Foundry Charcoal `[data-theme="foundry"]`):**
  - Warm Paper: `--bg: #F7F4EE`, `--surface: #FDFBF7`, `--raised: #EFE9DF`, `--hairline: rgba(28, 25, 23, 0.11)`, `--ink: #1C1917`, `--accent: #1E3A5F`
  - Foundry Charcoal: `--bg: #111111`, `--surface: #171717`, `--raised: #1F1F1F`, `--hairline: rgba(247, 245, 223, 0.13)`, `--ink: #F7F5DF`, `--accent: #F7F5DF` (`--on-accent: #111111`)
- **Typography (Fontshare CDN v2 — Verified Vietnamese Diacritics):** Display `Zodiak` (ITF Variable `100–900` + italic), UI/Body `Plus Jakarta Sans` (Tokotype Variable `200–800`), Mono `JetBrains Mono` (`400–500`, `tabular-nums`). Reading scale switcher (`15px / 16px / 18px`) persisted via `localStorage`. Sentence case everywhere; zero uppercase wide-tracked labels; zero 800–900 weights.
- **Spacing Scale:** Strict 4px grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`).
- **Radii (Nested):** Controls `8px`, Cards `12px`, Panels `16px`.
- **Icons:** Inline SVG line icons (`16px`, `stroke-width: 1.5`, `aria-hidden="true"`), zero emojis.
- **Accessibility:** Skip link, visible `:focus-visible` outline (`2px solid #1E3A5F; outline-offset: 2px`), 44px minimum touch target, `@media (prefers-reduced-motion: reduce)`.
- **Motion:** Single easing `cubic-bezier(0.22, 1, 0.36, 1)`, 160ms hover/focus transitions on `color, background-color, border-color, opacity, transform` only.
