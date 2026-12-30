# Design System Master — Digital Portfolio (VNU-UL K70 Business Law)

**Source:** `ui-ux-pro-max` (`Legal Services #40` + `Portfolio/Personal #11` + `Accessible & Ethical` + `Minimalism & Swiss Style` + `Editorial Grid`) combined with `unslop` craft rules.

## Direction
- **Product:** Academic Digital Portfolio showcasing 6 mandatory LMS coursework dossiers by Nguyễn Huy Dũng (MSSV: 25063069), K70 Business Law, VNU-UL.
- **Character:** Calm, authoritative, scholarly, warm.
- **World:** Printed Vietnamese law review & archival legal dossier — warm cotton paper, dark iron-gall ink, crisp 1px hairlines, restrained legal navy.
- **Moments:** (1) Printed-folio student credential sheet with real portrait in the Hero; (2) High-resolution authentic coursework exhibits framed on archival mats.
- **Signature:** Monospace legal section markers (`§ 01` – `§ 06`) paired with 1px horizontal archival rules.

## Tokens
- **Surfaces (Warm Paper Ramp):** `--bg: #F7F4EE`, `--surface: #FDFBF7`, `--raised: #EFE9DF`, `--hairline: rgba(28, 25, 23, 0.11)`
- **Text Roles (7:1+ primary contrast):** `--ink: #1C1917`, `--ink-secondary: #44403C`, `--ink-muted: #6B635B`
- **Accent (Single authoritative primary):** `--accent: #1E3A5F` (Legal Navy, >10:1 on white/paper), `--accent-hover: #152C49`, `--seal: #9A6316` (archival ochre accent hairline/marker only)
- **Semantic:** `--ok: #166534`, `--warn: #9A6316`, `--err: #B91C1C`
- **Typography:** Display `Newsreader` (400–500), UI/Body `Be Vietnam Pro` (400–500, rare 600), Mono `JetBrains Mono` (`tabular-nums`). Sentence case everywhere; zero uppercase wide-tracked labels; zero 800–900 weights.
- **Spacing Scale:** Strict 4px grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`).
- **Radii (Nested):** Controls `8px`, Cards `12px`, Panels `16px`.
- **Icons:** Inline SVG line icons (`16px`, `stroke-width: 1.5`, `aria-hidden="true"`), zero emojis.
- **Accessibility:** Skip link, visible `:focus-visible` outline (`2px solid #1E3A5F; outline-offset: 2px`), 44px minimum touch target, `@media (prefers-reduced-motion: reduce)`.
- **Motion:** Single easing `cubic-bezier(0.22, 1, 0.36, 1)`, 160ms hover/focus transitions on `color, background-color, border-color, opacity, transform` only.
