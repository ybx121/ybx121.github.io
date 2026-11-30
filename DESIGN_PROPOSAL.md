# Homepage Visual Refresh — Design Proposal

**Project:** ybx121.github.io (杨秉熹 · 科研与项目)
**Version:** 1.0 · 2026-11-30
**Scope:** Visual style, interaction and presentation fixes for the homepage (`dist/`) and the blog (`dist/blog/`).
**Out of scope:** New content, new sections, changes to `dist/content.js`, build/deploy pipeline.

---

## Table of contents

1. [Background and goals](#1-background-and-goals)
2. [Current state assessment](#2-current-state-assessment)
3. [Design concept](#3-design-concept-clear-sky-晴空)
4. [Design tokens](#4-design-tokens)
5. [Layout and responsive grid](#5-layout-and-responsive-grid)
6. [Component specifications](#6-component-specifications)
7. [Interaction and motion](#7-interaction-and-motion)
8. [Fixes for existing presentation issues](#8-fixes-for-existing-presentation-issues)
9. [Accessibility](#9-accessibility)
10. [Performance and compatibility](#10-performance-and-compatibility)
11. [Implementation plan](#11-implementation-plan)
12. [Testing and acceptance criteria](#12-testing-and-acceptance-criteria)
13. [Risks and mitigations](#13-risks-and-mitigations)
14. [Design decisions and alternatives](#14-design-decisions-and-alternatives)
15. [Appendix: before/after token mapping](#appendix-a-beforeafter-token-mapping)

---

## 1. Background and goals

The first version of the homepage is functional and tidy: a bilingual two-column academic layout with a sticky profile sidebar, an education timeline, placeholder sections for news, research and projects, a life section with an interactive China/world travel map, a printable CV dialog and a Markdown blog.

Visually, however, it reads as **plain**: muted steel-blue accents, almost no surfaces or depth, very little feedback when hovering or scrolling, and several empty sections that leave visible gaps.

### Goals

| # | Goal | Measure of success |
|---|---|---|
| G1 | A clearly **blue-toned** identity | Blue is the dominant accent everywhere; one consistent palette across homepage and blog |
| G2 | A **fresh, clean** aesthetic | Light backgrounds, generous whitespace, no heavy blocks; the page feels airy at every viewport |
| G3 | **More interactivity**, tastefully | Every clickable element has hover/focus feedback; scrolling and navigation feel responsive; motion is subtle and optional |
| G4 | **Keep content as is** | `content.js` untouched; no new copy except messages already present in code |
| G5 | **Fix known presentation issues** | All eight issues in [section 8](#8-fixes-for-existing-presentation-issues) resolved and verified by screenshots |

### Non-goals

- No dark mode in this iteration (see [section 14](#14-design-decisions-and-alternatives)).
- No framework, bundler or web-font dependency.
- No change to the information architecture or section order (Education → News → Research → Projects → Life).

---

## 2. Current state assessment

### 2.1 Visual language today

| Aspect | Current |
|---|---|
| Background | `#fcfdff` with a faint radial glow at the top-left |
| Primary accent | `#3679b8` (muted steel blue), hover `#205f9c` |
| Soft fill | `#e8f2fc` |
| Text | Ink `#25364b`, muted `#73849b` |
| Font | System stack: Segoe UI / PingFang SC / Microsoft YaHei / Noto Sans CJK SC |
| Surfaces | Only the education entry is a card (14px radius, hairline border) |
| Shadows | None on page; only on dialogs |
| Motion | Smooth anchor scrolling; colour transitions on nav links |
| Map | Unvisited regions `#68798e` (dark slate), visited `#65a9e6` |

### 2.2 Layout today

- Desktop: max width 1230px (1320px ≥1450px), sidebar 258px, column gap 76px.
- Sidebar is sticky at `top: 117px`, disabled when viewport height ≤ 840px.
- ≤760px: single column; profile becomes a compact grid (avatar beside name).
- ≤480px: further compression; EN nav wraps to its own row.

### 2.3 Observed problems

Recorded from screenshots at 1440×900 and 390×844 in both languages:

1. **Mobile:** the floating back-to-top button overlaps the map's **+** zoom button.
2. **Hollow middle:** four consecutive empty headings (近期动态, 科研, 项目, 足球) create a gap between the education card and the map.
3. **Heavy map:** the all-dark-slate map is the darkest, largest element on the page and dominates visually.
4. **EN sidebar clipping:** at 1440×900 in English, the social icons are pushed to ~890–915px and are partly cut off.
5. **Sidebar under header:** at the bottom of the page the sticky sidebar moves up to ~65px, sliding beneath the 80px translucent header.
6. **Mobile education card:** the timeline dot halo touches the card's left edge; the degree line leaves the orphan "读）" on its own line.
7. **Scrollspy lag:** after jumping to the travel map on mobile, the nav still highlights 教育 instead of 生活.
8. **Weak focal point:** the placeholder avatar uses the same pale blues as the background, so the sidebar has no visual anchor.

---

## 3. Design concept: "Clear Sky" (晴空)

> Airy white space washed with soft sky-blue light, crisp azure accents, frosted-glass surfaces, and motion that feels like a gentle breeze.

### 3.1 Principles

1. **Light first.** Backgrounds and large areas stay near-white; colour is concentrated in small, meaningful accents.
2. **One hue, many tints.** Azure blue is the only accent hue. A cyan tint appears only inside the signature gradient.
3. **Depth through light, not weight.** Frosted surfaces, soft blue-tinted shadows and hairlines replace solid fills and dark blocks.
4. **Every interaction answers.** Hover, focus, press, copy and navigation each give immediate, consistent feedback.
5. **Motion is seasoning.** Short, eased and one-off; disabled entirely for users who prefer reduced motion.
6. **Empty is intentional.** Unfilled sections look deliberate and calm, not missing.

### 3.2 Mood keywords

Fresh · clear · calm · academic · youthful · precise · breathable

---

## 4. Design tokens

All tokens are defined as CSS custom properties on `:root` in `dist/styles.css` and reused by `dist/blog/blog.css`.

### 4.1 Colour palette

#### Blue scale (primary)

| Token | Hex | Usage |
|---|---|---|
| `--sky-25` | `#f7fbff` | Page background |
| `--sky-50` | `#eef6ff` | Chips, subtle fills, empty-state background |
| `--sky-100` | `#dcecff` | Hover fills, active segmented controls |
| `--sky-200` | `#bcdcff` | Hover borders, map hover, dashed outlines |
| `--sky-300` | `#8ec5ff` | Timeline line, decorative strokes |
| `--blue-400` | `#4a9af5` | Visited map regions (gradient end) |
| `--blue-500` | `#2f80ed` | **Primary accent** — links, active nav, dots, focus rings |
| `--blue-600` | `#1f6bd6` | Hover/pressed accent |
| `--blue-700` | `#1a55aa` | Accent text on light backgrounds, dates |
| `--blue-900` | `#0f2f5c` | Toast background |

#### Supporting

| Token | Hex | Usage |
|---|---|---|
| `--cyan-400` | `#38c7e0` | Gradient partner only, never used alone |

#### Neutrals

| Token | Hex | Usage |
|---|---|---|
| `--ink` | `#16263d` | Headings, name |
| `--text` | `#34465e` | Body copy |
| `--muted` | `#7186a0` | Secondary text, captions (≥12px only) |
| `--faint` | `#9aabbf` | Tertiary text, separators (≥12px, non-essential) |
| `--line` | `#e2ecf7` | Hairlines and card borders |
| `--white` | `#ffffff` | Card fills |

#### Surfaces and effects

| Token | Value | Usage |
|---|---|---|
| `--glass` | `rgb(255 255 255 / 68%)` | Frosted cards |
| `--glass-strong` | `rgb(255 255 255 / 86%)` | Header, dialogs |
| `--blur` | `16px` | `backdrop-filter` blur radius |
| `--gradient` | `linear-gradient(135deg, #2f80ed 0%, #38c7e0 100%)` | Signature gradient |
| `--gradient-soft` | `linear-gradient(135deg, #eef6ff 0%, #e9fbff 100%)` | Gentle surface tint |

#### Map

| Token | Hex | State |
|---|---|---|
| `--map-unvisited` | `#d9e7f6` | Default region fill |
| `--map-hover` | `#bcdcff` | Hovered/focused region |
| `--map-visited` | `#2f80ed` → `#4a9af5` | Visited region (gradient) |
| `--map-stroke` | `#ffffff` | Region borders |
| `--map-selected` | `#1a55aa` | Selected region outline |

#### Usage ratio

Roughly **80% near-white**, **15% neutrals/text**, **5% blue accents**. The signature gradient is limited to small elements (≤ 3–4 visible at once): accent bars, avatar ring, progress bar, CV button, timeline dot, visited regions.

### 4.2 Typography

Keep the system font stack (fast, no external requests, good CJK coverage):

```css
font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', system-ui, sans-serif;
```

| Role | Size (desktop / mobile) | Weight | Line height | Letter spacing | Colour |
|---|---|---|---|---|---|
| Name (h1) | 34 / 28px | 700 | 1.3 | −0.6px | `--ink` |
| Section heading (h2) | 26 / 23px | 650 | 1.35 | −0.4px | `--ink` |
| Eyebrow | 12 / 11px | 600 | 1.4 | 0.18em, uppercase | `--blue-500` |
| Sub-heading (h3) | 17 / 16px | 600 | 1.4 | 0 | `--ink` |
| Body | 15 / 14px | 400 | 1.8 | 0 | `--text` |
| Small / meta | 13 / 12px | 400 | 1.6 | 0 | `--muted` |
| Caption | 12 / 11px | 400 | 1.6 | 0 | `--muted` |

Additional rules:

- `font-variant-numeric: tabular-nums` on dates, timeline periods, counters.
- `text-wrap: balance` on headings and the education degree line; `text-wrap: pretty` on paragraphs (progressive enhancement).
- English secondary name keeps wide tracking (1.4px) for contrast with the Chinese name.

### 4.3 Spacing scale

4px base: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 72, 96`.

| Context | Value |
|---|---|
| Between filled sections | 72px (mobile 52px) |
| After an empty-state section | 40px (mobile 32px) |
| Section heading → content | 24px |
| Card padding | 24–28px (mobile 18–20px) |
| Sidebar card padding | 28px |

### 4.4 Radius

| Token | Value | Usage |
|---|---|---|
| `--r-sm` | 8px | Inputs, small buttons, map controls |
| `--r-md` | 12px | Empty-state cards, tooltips |
| `--r-lg` | 18px | Content cards, dialogs |
| `--r-xl` | 24px | Sidebar card |
| `--r-avatar` | 28px | Avatar |
| `--r-pill` | 999px | Chips, tags, CV button, segmented controls |

### 4.5 Elevation

Blue-tinted, soft shadows only:

| Token | Value | Usage |
|---|---|---|
| `--shadow-1` | `0 1px 2px rgb(31 107 214 / 6%), 0 4px 16px rgb(31 107 214 / 6%)` | Cards at rest |
| `--shadow-2` | `0 2px 4px rgb(31 107 214 / 8%), 0 12px 32px rgb(31 107 214 / 12%)` | Cards on hover |
| `--shadow-3` | `0 28px 80px rgb(15 47 92 / 18%)` | Dialogs |
| `--glow` | `0 0 0 4px rgb(47 128 237 / 14%)` | Timeline dot halo, focus accents |

### 4.6 Motion tokens

| Token | Value |
|---|---|
| `--ease-out` | `cubic-bezier(.2, .7, .2, 1)` |
| `--ease-spring` | `cubic-bezier(.34, 1.4, .64, 1)` (small overshoot, used sparingly) |
| `--t-fast` | 150ms (hover colour, fills) |
| `--t-base` | 240ms (lift, slide indicators) |
| `--t-slow` | 400ms (reveal, dialog) |

### 4.7 Iconography

- Keep the existing inline SVG sprite and 1.65 stroke style.
- Add two symbols to the sprite: `icon-news` (newspaper) and `icon-flask` (research) for empty states; projects reuse `icon-file`, football reuses a simple ball outline.
- Icon colour defaults to `--blue-500`; muted contexts use `--muted`.

---

## 5. Layout and responsive grid

The overall structure is unchanged; values are retuned.

### 5.1 Breakpoints

| Name | Range | Layout |
|---|---|---|
| XL | ≥ 1450px | Two columns, page width 1320px, sidebar 284px, gap 88px |
| L | 1051–1449px | Two columns, page width 1230px, sidebar 268px, gap 72px |
| M | 761–1050px | Two columns, sidebar 228px, gap 44px, page padding 30px |
| S | 481–760px | Single column; compact profile card |
| XS | ≤ 480px | Single column; tighter paddings, stacked controls |

### 5.2 Desktop wireframe

```
┌───────────────────────────────────────────────────────────────┐
│ [header]              教育  动态  科研  项目  生活      (中|EN) │
│ ═══════════ scroll progress (gradient, 2px) ═══════════       │
├───────────────┬───────────────────────────────────────────────┤
│ ╭───────────╮ │ EDUCATION                                     │
│ │ ◯ avatar  │ │ 教育经历 ▬                                     │
│ │ 杨秉熹      │ │ 2023 ●──╭───────────────────────────────╮     │
│ │ Yang…     │ │ — 2027  │ [logo]            预计毕业 · 2027 │     │
│ │ role      │ │         │ 计算机科学与技术 · 工学学士（在读） │     │
│ │ intro     │ │         │ (Computer Science)              │     │
│ │ (A)(B)    │ │         ╰───────────────────────────────╯     │
│ │ ✉ email ⧉ │ │ NEWS                                          │
│ │ [ 简历 ↗ ] │ │ 近期动态 ▬                                     │
│ │ ◯ ◯ ◯ ◯   │ │ ┆ 📰 新的动态将在这里更新。          ┆            │
│ ╰───────────╯ │ RESEARCH … PROJECTS … (empty-state cards)     │
│  (sticky if   │ LIFE                                          │
│   it fits)    │ 生活 ▬   足球 ┆…┆   旅行 [国内|国外]  已到访 0    │
│               │ ┌──────────── light ice-blue map ──────────┐  │
│               │ └───────────────────────────────────────────┘  │
│               │ [选择…▾]                        (−)(↺)(+)       │
├───────────────┴───────────────────────────────────────────────┤
│ ───────── gradient hairline ─────────    保持好奇，持续探索。   │
└───────────────────────────────────────────────────────────────┘
                                                        (↑ ring)
```

### 5.3 Mobile wireframe (390px)

```
┌──────────────────────────────┐
│ [杨] 教育 动态 科研 项目 生活 (中|EN)│  ← monogram appears after profile scrolls away
│ ════ progress ════            │
├──────────────────────────────┤
│ ╭──────────────────────────╮ │
│ │ ◯avatar  杨秉熹            │ │
│ │          Yang Bingxi      │ │
│ │          role · note      │ │
│ │ intro…                    │ │
│ │ 研究兴趣 (A)(B)            │ │
│ │ ✉ email ⧉                 │ │
│ │ [ 简历 ↗ ]   ◯ ◯ ◯ ◯       │ │
│ ╰──────────────────────────╯ │
│ EDUCATION                    │
│ 教育经历 ▬                    │
│ 2023 ●  ╭──────────────────╮ │
│ —2027   │ [logo]            │ │
│         │ 预计毕业 · 2027    │ │
│         │ 计算机科学与技术 ·   │ │
│         │ 工学学士（在读）    │ │
│         ╰──────────────────╯ │
│ … empty-state cards …        │
│ map + controls (↑ hidden here)│
└──────────────────────────────┘
```

### 5.4 Background

- Base colour `--sky-25`.
- Three large, heavily blurred radial light shapes, fixed to the viewport, behind all content (`z-index: -1`, `pointer-events: none`):
  - top-left: `#dcecff` at 55% opacity, ~720px;
  - right, upper third: `#e3f9fd` (pale cyan) at 50%, ~560px;
  - bottom-left: `#e8f1ff` at 45%, ~640px.
- Slow drift: each shape translates ±24px and scales 1 → 1.06 over 50–70s, alternate, infinite. Disabled under reduced motion.
- A faint dot grid (`radial-gradient` 1px dots every 22px, `--sky-200` at 35% opacity) masked to fade out within the first ~480px of the page.
- Implemented with CSS pseudo-elements on `body`; no images.

---

## 6. Component specifications

Each component lists structure, states and responsive behaviour. Unless stated otherwise, transitions use `--t-fast`/`--t-base` with `--ease-out`.

### 6.1 Header

| Property | Spec |
|---|---|
| Position | Sticky, top 0, `z-index: 20` |
| Background | `--glass-strong` + `backdrop-filter: blur(var(--blur)) saturate(140%)` |
| Bottom border | 1px `--line`, **only after scrollY > 8px** (class `is-scrolled`) |
| Height | 72px desktop, 60px mobile (reduced from ~80px) |
| Progress bar | 2px bar at the bottom edge, `--gradient`, width = scroll progress (0–100%) |

**Navigation links**

- 15px (mobile 14px), colour `--text`, padding 6px 12px.
- A single absolutely positioned **active pill** (`--sky-100`, `--r-pill`) slides under the active link; its `transform` and `width` animate over `--t-base`.
- Active link colour `--blue-700`, weight 600. Hover: colour `--blue-600` (no underline).
- Mobile: horizontal scroll retained; the active link is scrolled into view automatically.

**Brand monogram (S/XS only)**

- 28px rounded square with `--gradient` background and white "杨" (EN: "Y"), derived from the existing name.
- Hidden while the profile card is visible; fades/slides in (`--t-base`) when the profile leaves the viewport (IntersectionObserver).
- Clicking it scrolls to top.

**Language switch**

- Segmented pill on `--sky-50`; a white thumb with `--shadow-1` slides between 中 and EN.
- Active label `--blue-700`, inactive `--muted`.

### 6.2 Profile sidebar card

| Property | Spec |
|---|---|
| Surface | `--glass`, 1px `--line` border, `--r-xl`, `--shadow-1`, `backdrop-filter: blur(12px)` |
| Padding | 28px (M: 22px; S/XS: 20px) |
| Sticky | `top: 96px` desktop **only when the card fits** (see §8.4) |
| Max content height target | ≤ 640px in ZH and EN at L breakpoint |

**Avatar**

- 176px (XL 188px, M 156px, S 104px, XS 92px), radius `--r-avatar`.
- Ring: 3px `--gradient` border with a 3px white inner gap (implemented with padding + background-clip).
- Hover: scale 1.03, ring rotates its gradient angle slightly (CSS `@property --angle`, progressive enhancement).
- The placeholder SVG (`assets/avatar.svg`) is redrawn in the new palette: `--sky-100` → `--sky-200` background, `--blue-400`/`--blue-500` figure, so it reads clearly against the card. When a real photo is set, the same ring applies.

**Identity block**

- Name: h1 per type scale.
- English name: 14px, `--muted`, tracking 1.4px.
- Role: 14px, `--text`.
- "部分资料待完善" note: rendered as a tiny pill (`--sky-50`, `--blue-700`, 11px) rather than plain grey text, so it looks intentional.

**Intro** — 15px, `--text`, line height 1.85, top margin 20px.

**Research interests**

- Label "研究兴趣" 13px, 600, `--ink`.
- Each interest is a pill chip: `--sky-50` fill, 1px `--sky-100` border, `--blue-700` text, 13px, padding 3px 12px. Hover: border `--sky-200`.

**Email row**

- Mail icon `--blue-500`; address in `--blue-700`.
- Copy button: 28px circle, hover fill `--sky-100`. On success the icon morphs to ✓ (`icon-check`, colour `--blue-500`) for 1.5s, then reverts; the toast still appears.

**CV button**

- Full-width at S/XS, auto-width otherwise; `--r-pill`; background `--gradient`; white text 14px/600; padding 9px 20px; `--shadow-1`.
- Hover: `--shadow-2`, translateY(−1px), arrow icon shifts 2px up-right. Active: translateY(0), shadow-1.
- Focus: 2px white inner ring + 2px `--blue-500` outer ring.

**Social icons**

- 40px circles, icon 22px, colour `--blue-700`, background transparent.
- Hover/focus: fill `--sky-100`, translateY(−2px), and a tooltip with the existing label (e.g. "GitHub", "文章与笔记").
- Links without a URL (Douyin, Xiaohongshu) keep current behaviour (toast) and show the same hover style; their icon uses 70% opacity to hint they are not active yet.

### 6.3 Section heading

Structure:

```html
<div class="section-heading">
  <p class="section-eyebrow" lang="en">EDUCATION</p>
  <h2>教育经历</h2>
</div>
```

- Eyebrow: per type scale. In ZH mode it shows the English section name (EDUCATION, NEWS, RESEARCH · PUBLICATIONS, PROJECTS, LIFE). In EN mode it shows the section index (`01`–`05`) to avoid repeating the heading.
- `h2::after`: inline 28×4px bar, `--gradient`, radius 2px, margin-left 12px, vertically centred. On reveal it grows from width 0 to 28px (`--t-slow`).
- The existing "Publications" label beside 科研 moves into the eyebrow.
- Eyebrow strings are derived from existing label keys; no new user-facing content.

### 6.4 Education timeline

**Timeline rail**

- Date column 64px (XS 48px), gap 36px (XS 30px).
- Period text: 13px, `--blue-700`, tabular numbers, right-aligned.
- Line: 2px, `linear-gradient(--blue-500, --sky-300 70%, transparent)`.
- Dot: 12px, `--gradient` fill, 3px `--sky-25` border, `--glow` halo. On first reveal, a single 900ms pulse ring expands and fades.

**Education card**

| Property | Spec |
|---|---|
| Surface | `--white` at 80% + `--gradient-soft` overlay at 40%, 1px `--line`, `--r-lg`, `--shadow-1` |
| Padding | 26px 28px (XS 20px 18px) |
| Hover | translateY(−2px), `--shadow-2`, border `--sky-200` |
| Spotlight | Radial highlight (`rgb(47 128 237 / 7%)`, 280px) following the pointer via `--mx/--my` CSS variables; pointer devices only |

Contents:

- Logo keeps official colours; max width 173px (XS 140px).
- Status "预计毕业 · 2027": pill, 12px, `--sky-50` fill, `--blue-700` text.
- Degree: 17px/600 (XS 15px), `text-wrap: balance`, "（在读）" wrapped in a `white-space: nowrap` span.
- Tag "Computer Science": filled pill, `--sky-100` fill, `--blue-700`, 12px.

### 6.5 Empty-state cards (News, Research, Projects, Football)

Shown **only** when the corresponding list or football fields are empty; they disappear automatically once content is added.

| Property | Spec |
|---|---|
| Size | Full column width, min-height 64px |
| Surface | `--sky-50` at 60%, 1px **dashed** `--sky-200`, `--r-md` |
| Layout | Icon (20px, `--blue-500`, in a 36px `--white` circle) + message, 16px gap, padding 14px 18px |
| Text | 14px, `--muted` |
| Hover | Border becomes solid `--sky-200`; icon circle gains `--shadow-1` (subtle, signals "alive" without implying a link) |

Messages (all already defined in `app.js` labels):

| Section | ZH | EN |
|---|---|---|
| News | 新的动态将在这里更新。 | New updates will appear here. |
| Research | 论文成果将在正式发表后更新。 | Publications will be added after publication. |
| Projects | 项目将在整理完成后更新。 | Projects will be added here. |
| Football | *(icon only, no text — keeps "no new content")* | *(icon only)* |

> For Football, the card shows only the football icon at reduced height (48px) to avoid introducing new copy. If preferred, it can be omitted entirely and the 足球 sub-heading kept alone with tightened spacing.

### 6.6 Work entries (publications, projects — for future content)

Not visible today, but restyled so they match when content arrives:

- Card-less row: image left (radius `--r-md`, `--shadow-1`), copy right.
- Image hover: scale 1.02 inside an overflow-hidden frame, `--shadow-2`.
- Title hover: `--blue-600`; link row uses pill buttons (`--sky-50`, `--blue-700`, 12px).
- Timeline dates styled identically to education.

### 6.7 Life section

**Football** — sub-heading + empty-state (§6.5). Future photo layout keeps radius `--r-lg` and hover zoom.

**Travel map**

| Element | Spec |
|---|---|
| Toolbar | Segmented control (国内 / 国外) with sliding white thumb on `--sky-50`; counter on the right |
| Counter | "已到访 **N** 个省级地区"; number 20px/700 `--blue-600`, tabular; counts up from 0 over 700ms when first visible and on tab switch |
| Legend | Dots 9px: visited `--blue-500`, unvisited `--map-unvisited` with 1px `--sky-200` border |
| Map surface | Sits on a very light `--gradient-soft` panel, `--r-lg`, 16px padding (XS 8px) — gives the map a frame without heaviness |
| Regions | Fill `--map-unvisited`, stroke white 0.8px (non-scaling); hover/focus fill `--map-hover` + stroke `--blue-500` 1.4px; visited fill `--blue-500` with lighter `--blue-400` on hover; selected stroke `--map-selected` 2px |
| Small-region markers | Same colours as regions |
| Tooltip (pointer devices) | Follows cursor with 12px offset; `--blue-900` at 92% background, white 12px text, `--r-sm`, padding 6px 10px; content: "浙江省 · 未到访" (existing names and status labels); fades in 120ms |
| Zoom | Transform transitions 240ms `--ease-out` for +, −, reset and wheel/pinch steps; drag remains immediate |
| Controls | Dropdown and zoom buttons on `--sky-50`, `--r-sm`; hover `--sky-100`; disabled 40% opacity |
| Status line | Unchanged text; colour `--muted`, selected region name in `--blue-700` |
| Credit | 11px `--faint`, link hover `--blue-600` |

Tab switch transition: the outgoing map fades to 0 and the incoming one fades in with a 6px upward shift (200ms).

### 6.8 Dialogs (CV, project, citation, image)

| Property | Spec |
|---|---|
| Container | `--glass-strong` on `--white`, `--r-lg`, `--shadow-3`, width `min(760px, 100% − 32px)` |
| Backdrop | `rgb(15 47 92 / 28%)` + `blur(6px)` |
| Open | Backdrop fades 200ms; dialog scales 0.96 → 1 and fades 0 → 1 over 240ms `--ease-out` |
| Close | Reverse in 160ms |
| Close button | 36px circle, `--sky-50`; hover `--sky-100` and icon rotates 90° |
| Header strip | 4px `--gradient` bar across the dialog's top edge |
| CV content | Section titles use the eyebrow + h3 pattern; entries separated by hairlines |
| Print button | Gradient pill matching the CV button |
| Print | Existing print stylesheet retained; gradients and shadows removed in print |

### 6.9 Footer

- Top hairline: 1px `linear-gradient(90deg, transparent, --sky-200, transparent)`.
- Motto 13px `--blue-700`; "更新于" note 11px `--faint`.
- Alignment unchanged (right-aligned under the content column on desktop, full width on mobile).

### 6.10 Back-to-top button

- 44px circle, `--glass-strong`, `--shadow-1`, arrow `--blue-600`.
- **Progress ring:** SVG circle stroke (`--blue-500`) around the button whose dash offset reflects scroll progress.
- Appears after 650px of scroll with fade + 8px rise; hover lifts 2px.
- Mobile: hidden while map controls (or any element marked `data-avoid-fab`) intersect the bottom 96px of the viewport (§8.1).
- Position respects `env(safe-area-inset-bottom)`.

### 6.11 Toast

- `--blue-900` background, white 13px, `--r-pill`, `--shadow-2`.
- Enters from 8px below with fade (200ms); copy-success toasts include a ✓ icon.

### 6.12 Focus styles (global)

- `:focus-visible`: 2px `--blue-500` outline, 3px offset, radius matching the element.
- Buttons on gradients use a double ring (white inner, blue outer) for visibility.

### 6.13 Blog (`/blog/`)

- `blog.css` imports the same token block (duplicated at the top of the file, since the blog is a separate stylesheet).
- Header bar: same frosted header, brand "杨秉熹的博客" in `--ink` with a gradient underline on hover.
- Blog intro: eyebrow "YANG BINGXI · BLOG" in the eyebrow style, title 34px.
- Empty state ("第一篇文章还在路上"): the §6.5 card style with the existing document icon.
- Post list items (future): cards with hover lift; tags as pills; archive years with timeline dots.
- Reading page: 68ch max width, 16px body, code blocks on `--sky-50` with `--r-md`.

---

## 7. Interaction and motion

### 7.1 Interaction inventory

| # | Interaction | Trigger | Behaviour | Duration | Reduced motion |
|---|---|---|---|---|---|
| I1 | Scroll progress bar | Scroll | Width tracks page progress | rAF | Kept (no animation, just state) |
| I2 | Header border | scrollY > 8 | Hairline fades in | 150ms | Instant |
| I3 | Nav active pill | Section enters reading zone / nav click | Pill slides to active link | 240ms | Instant jump |
| I4 | Language thumb | Click 中/EN | Thumb slides | 240ms | Instant |
| I5 | Mobile monogram | Profile leaves viewport | Fade + slide in | 240ms | Instant |
| I6 | Section reveal | Section enters viewport (once) | Fade in + 12px rise; children stagger 60ms | 400ms | None (always visible) |
| I7 | Heading bar grow | Heading revealed | Bar width 0 → 28px | 400ms | Static bar |
| I8 | Timeline dot pulse | Education revealed | One pulse ring | 900ms | None |
| I9 | Card hover lift | Pointer hover | −2px, shadow-2, border tint | 240ms | Colour only |
| I10 | Card spotlight | Pointer move over card | Radial highlight follows pointer | rAF | Disabled |
| I11 | Avatar hover | Pointer hover | Scale 1.03, ring angle shift | 240ms | None |
| I12 | Button hover/press | Hover/active | Lift −1px / settle; arrow nudge | 150ms | Colour only |
| I13 | Social tooltip | Hover/focus | Label bubble above icon | 150ms | Instant |
| I14 | Copy feedback | Copy email/BibTeX | Icon → ✓ for 1.5s + toast | 150ms | Instant swap |
| I15 | Map tooltip | Pointer over region | Follows cursor, shows name · status | 120ms | Instant |
| I16 | Map count-up | Map visible / tab switch | 0 → N | 700ms | Final value |
| I17 | Map zoom easing | +/−/reset/wheel | Eased transform | 240ms | Instant |
| I18 | Map tab switch | Click tab | Crossfade + 6px rise | 200ms | Instant |
| I19 | Dialog open/close | Open/close | Scale + fade | 240/160ms | Fade only |
| I20 | Back-to-top ring | Scroll | Ring fills with progress | rAF | Kept |
| I21 | Background drift | Always | Light shapes drift slowly | 50–70s loop | Static |

### 7.2 Motion rules

1. Only `transform` and `opacity` are animated (plus `width` for the tiny heading bar and progress bar).
2. Nothing loops except the background drift.
3. Reveal never hides content if JavaScript fails: elements receive the hidden pre-reveal state **only after** the script adds `html.js-reveal`; IntersectionObserver unsupported → everything visible.
4. All scroll-driven updates are throttled with `requestAnimationFrame` and use passive listeners.
5. `@media (prefers-reduced-motion: reduce)` disables I6–I8, I10, I11, I16–I19 animations and I21 drift; state changes still apply instantly.

### 7.3 Scrollspy (replacement)

- Use an IntersectionObserver with `rootMargin: "-40% 0px -55% 0px"` over the five main sections; the section crossing the reading line is active.
- Nested anchors (`#more`, `#travel-map`, any element inside a section) resolve to their parent section via `closest('.content-section')`.
- Nav clicks set the active section immediately and suspend observer updates until the smooth scroll ends (`scrollend` event, with a 900ms timeout fallback).
- At the bottom of the page the last section is forced active (preserves current behaviour).

---

## 8. Fixes for existing presentation issues

### 8.1 Back-to-top overlaps the map zoom button (mobile)

- **Cause:** fixed button at `right: 13px; bottom: 14px` sits over the right-aligned zoom controls.
- **Fix:**
  1. Mark `.map-bottom-controls` with `data-avoid-fab`.
  2. An IntersectionObserver whose root margin limits detection to the bottom 96px of the viewport (`rootMargin` top set to `-(innerHeight − 96)px`, recomputed on resize) hides the button (`.is-avoiding`, opacity 0, pointer-events none) while any marked element is inside that band.
  3. Fallback without JS: at ≤ 760px, `.map-bottom-controls { padding-right: 56px; }`.
- **Acceptance:** at 390×844 and 360×740, scrolling through the map never shows the button over any control.

### 8.2 Hollow middle from empty sections

- **Fix:** empty-state cards (§6.5) and reduced spacing after empty sections (§4.3).
- **Acceptance:** at 1440×900, the distance between the education card bottom and the 生活 heading reads as a continuous sequence of light cards; no two bare headings are adjacent.

### 8.3 Heavy dark map

- **Fix:** light map palette and framed light panel (§6.7).
- **Acceptance:** map unvisited fill luminance is close to the page background; the education card and sidebar remain the strongest focal points.

### 8.4 English sidebar clipping on shorter screens

- **Cause:** sidebar height (~715px ZH, ~780px EN) + sticky top (117px) exceeds a 900px viewport; the existing `max-height: 840px` query does not cover 841–900px.
- **Fix:**
  1. Reduce sidebar height to ≤ 640px via tighter spacing (§6.2) and a smaller header (§6.1).
  2. Replace the height media query with **"sticky only if it fits"**: on load, resize, language change and font load, compare `card.offsetHeight + stickyTop + 24` with `innerHeight`; toggle `.profile.is-sticky` accordingly.
  3. CSS default (no JS): `position: static`.
- **Acceptance:** at 1440×900, 1366×768 and 1280×720 in both languages, every sidebar element is reachable and nothing is cut off.

### 8.5 Sidebar slides under the header at page end

- **Cause:** the sticky track (`.page-shell`) ends before the footer, so the sidebar is pushed upward when the main column is shorter than `sidebar + top offset`.
- **Fix:** set `.main-content { min-height: calc(var(--profile-height) + 24px); }` where `--profile-height` is written by the same measurement script; additionally `padding-bottom: 24px` on `.page-shell`.
- **Acceptance:** scrolled to the very bottom at 1440×900, the sidebar's top edge stays at or below the header's bottom edge.

### 8.6 Mobile timeline halo touching the card; orphan "读）"

- **Fix:** XS timeline variables `--timeline-date-width: 48px; --timeline-gap: 30px` (axis now 15px from the card instead of 13px with a 6px dot + 4px halo); degree line `text-wrap: balance` and a nowrap span around "（在读）" / "(in progress)".
- **Acceptance:** at 390px and 360px, ≥ 4px clear space between halo and card; no single-character second line.

### 8.7 Scrollspy lag after jumping

- **Fix:** IntersectionObserver scrollspy and nested-anchor resolution (§7.3).
- **Acceptance:** jumping to any anchor (nav click, hash URL, in-page link) highlights the correct section within one frame of the scroll ending, on desktop and mobile.

### 8.8 Weak focal point in the sidebar

- **Fix:** redrawn avatar placeholder, gradient ring, glass card and gradient CV button (§6.2).
- **Acceptance:** in a squint test of the desktop screenshot, the avatar and CV button are the two most prominent elements in the sidebar.

---

## 9. Accessibility

- **Contrast:** all body text ≥ 4.5:1, large text ≥ 3:1. Key pairs: `--text` on `--sky-25` ≈ 9.2:1; `--blue-700` on `--sky-50` ≈ 6.6:1; white on `--blue-500` ≈ 3.9:1 → CV button text set at 14px/600 **and** the gradient start darkened to `#2b74db` where text overlays it to reach ≥ 4.5:1.
- **Colour independence:** visited/unvisited status is always available as text (tooltip, status line, dropdown), not only by colour.
- **Keyboard:** all interactive elements reachable in DOM order; map regions remain focusable; tooltip also appears on focus; dialog traps focus (native `<dialog>`), Escape closes.
- **Focus visibility:** §6.12 rings on every control, never removed.
- **Motion:** full `prefers-reduced-motion` support (§7.2).
- **Screen readers:** decorative elements (background shapes, heading bars, progress ring, monogram duplicate of the name) are `aria-hidden`; empty-state messages are plain text; nav keeps `aria-current="location"`; toast keeps `role="status"`.
- **Touch targets:** ≥ 40×40px for icons and map controls (44px on XS).
- **Language:** eyebrows carry `lang="en"` in ZH mode.

---

## 10. Performance and compatibility

| Topic | Approach |
|---|---|
| Dependencies | None added; plain CSS and vanilla JS |
| Fonts | System fonts only (no network requests, works in mainland China) |
| Images | No new raster images; avatar remains SVG |
| Background | CSS gradients + blur on 3 fixed layers; `will-change: transform` only on drifting layers |
| Backdrop blur | Used on header, sidebar card and dialogs only; fallback to opaque `--white` at 92% via `@supports not (backdrop-filter: blur(1px))` |
| JS cost | ~4–6 KB extra (observers, reveal, spotlight, tooltip, count-up); all listeners passive and rAF-throttled |
| Layout stability | Reveal uses transform/opacity only; no layout shift (CLS ≈ 0) |
| Browser support | Latest 2 versions of Chrome, Edge, Safari (macOS/iOS), Firefox; WeChat/QQ in-app browsers degrade gracefully (no blur, no `text-wrap`) |
| Progressive enhancement | `@property`, `text-wrap`, `scrollend` are enhancements with fallbacks |
| Cache busting | Bump `?v=` tags in `index.html` for `styles.css`, `app.js`, `travel.js`, `content.js` (unchanged) |

Housekeeping (recommended, separate commit): remove unused `dist/assets/campus.png` (3.5 MB) and `dist/assets/university.svg` from the published folder.

---

## 11. Implementation plan

### 11.1 File change list

| File | Change type | Summary |
|---|---|---|
| `dist/styles.css` | Major rewrite of tokens and components | Tokens (§4), background, header, sidebar card, headings, education, empty states, map, dialogs, footer, FAB, responsive rules, reduced motion, print |
| `dist/app.js` | Moderate | Eyebrow headings; empty-state rendering; IO scrollspy; nav pill; progress bar + ring; reveal; spotlight; copy ✓; sticky-if-fits + profile height variable; mobile monogram; FAB avoidance; dialog open/close classes |
| `dist/travel.js` | Moderate | Tooltip; count-up; eased zoom; tab crossfade; sliding tab thumb; CSS-class-based colours |
| `dist/index.html` | Minor | New sprite icons (`icon-news`, `icon-flask`, `icon-ball`); progress bar + ring markup; monogram slot; `?v=` bumps |
| `dist/assets/avatar.svg` | Redraw | New palette placeholder |
| `dist/blog/blog.css` | Moderate | Shared tokens and restyled components |
| `README.md` | Minor | Note new design tokens and where to tune colours |
| `dist/content.js` | **None** | — |
| `build-blog.mjs` | None (optional: add eyebrow class names) | — |

### 11.2 Phases

| Phase | Deliverable | Depends on |
|---|---|---|
| P1 Tokens & base | New `:root` tokens, background, typography, focus styles | — |
| P2 Structure & components | Header, sidebar card, headings, education, empty states, footer, toast, dialogs | P1 |
| P3 Map | Palette, panel, tooltip, count-up, zoom easing, tabs | P1 |
| P4 Interactions | Reveal, scrollspy, nav pill, progress, spotlight, copy ✓, monogram, FAB ring | P2 |
| P5 Fixes | §8.1–8.8, sticky-if-fits, min-height | P2, P4 |
| P6 Blog | `blog.css` alignment | P1 |
| P7 QA & release prep | Screenshots, checks, cache tags, README | All |

Each phase is reviewable on the local preview (`npm run dev`) before moving on. Commits follow the repository's Conventional Commits style, e.g. `style(site): introduce clear-sky design tokens`, `feat(site): add scroll reveal and section scrollspy`, `fix(profile): keep sidebar sticky only when it fits`.

---

## 12. Testing and acceptance criteria

### 12.1 Viewport matrix

Test in **both ZH and EN** at:

| Viewport | Device class |
|---|---|
| 1920×1080 | Large desktop |
| 1440×900 | Laptop |
| 1366×768 / 1280×720 | Short laptop |
| 1024×768 | Tablet landscape / small laptop |
| 768×1024 | Tablet portrait |
| 390×844 | Modern phone |
| 360×740 | Small Android phone |

### 12.2 Functional checks

- [ ] `npm run check` passes.
- [ ] Nav click, manual scroll, hash URL and back/forward all highlight the correct section.
- [ ] Language switch re-renders everything; thumb and nav pill reposition correctly.
- [ ] CV dialog opens/closes (button, ✕, backdrop click, Escape); print preview shows CV only, without gradients.
- [ ] Email copy shows ✓ and toast; failure path still shows the existing message.
- [ ] Social links: GitHub and blog open; Douyin/Xiaohongshu show the "link to be added" toast.
- [ ] Map: both tabs, hover tooltip, keyboard focus, dropdown selection, zoom in/out/reset, drag when zoomed, pinch on touch.
- [ ] Back-to-top appears after 650px, ring tracks progress, hides over map controls on mobile.
- [ ] Blog index renders with the new style and the empty state.

### 12.3 Visual acceptance

- [ ] All eight issues in §8 meet their acceptance criteria.
- [ ] No horizontal scrolling at any viewport.
- [ ] No text overlaps or clipped elements; sidebar fully reachable at 1280×720.
- [ ] Palette usage matches §4.1 (no stray legacy colours such as `#3679b8`, `#68798e`).

### 12.4 Accessibility and motion

- [ ] Keyboard-only walkthrough reaches every control with a visible focus ring.
- [ ] Reduced-motion mode: no reveal, drift, pulse or count-up; content visible immediately.
- [ ] Contrast spot checks per §9 pass.

### 12.5 Performance

- [ ] Lighthouse (mobile) Performance ≥ 90, Accessibility ≥ 95, CLS < 0.02.
- [ ] Scrolling stays smooth (no long tasks > 50ms during scroll in DevTools performance trace).

### 12.6 Deliverables for review

Before/after screenshot pairs for desktop (ZH, EN), short-laptop (EN), mobile (ZH), map (both tabs), CV dialog and blog index.

---

## 13. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Too much motion feels gimmicky | Undermines "clean" goal | Strict motion rules (§7.2), one-off animations, easy global switch via a single `--motion` flag/class |
| `backdrop-filter` performance on low-end phones | Janky scrolling | Limited to 3 surfaces; opaque fallback; disable blur at XS if traces show cost |
| Gradient text contrast | Accessibility failure | Text never placed on the cyan end; darkened gradient start under text (§9) |
| Sticky-if-fits measurement flicker on load | Layout jump | Measure before first paint of the sidebar (sync after render), re-measure on `document.fonts.ready` |
| Scrollspy regressions | Wrong nav highlight | Dedicated test cases in §12.2 |
| Cached old assets after deploy | Mixed old/new styles | Bump all `?v=` tags; `verify:live` already checks file hashes |
| Empty-state copy seen as "new content" | Conflicts with G4 | Uses only existing strings; Football shows icon only |

---

## 14. Design decisions and alternatives

| Decision | Chosen | Alternatives considered | Rationale |
|---|---|---|---|
| Theme | Light only | Light + dark toggle | Keeps scope focused on the fresh blue identity; dark mode can reuse tokens later |
| Background | Slow-drifting light shapes (static under reduced motion) | Fully static gradient | Adds life with negligible cost; respects user preferences |
| Sidebar | Frosted glass card | Frameless restyle | Creates a clear focal anchor and fixes the "plain" feel most directly |
| Empty sections | Light dashed cards with existing messages | Headings only with tighter spacing; hide empty sections | Removes the hollow look without adding content; auto-disappears when filled |
| Accent hue | Azure `#2f80ed` + cyan in gradient only | Navy-based palette; teal-based palette | Brighter and fresher than the current steel blue while staying academic |
| Fonts | System stack | Web fonts (e.g. Inter + Noto Sans SC) | Zero latency, reliable in China, already looks good |
| Map style | Light ice-blue regions on a soft panel | Keep dark slate; outline-only map | Removes visual weight while keeping regions legible and visited areas vivid |
| Scrollspy | IntersectionObserver | Improved scroll-position math | More robust for nested anchors and smooth-scroll timing |

---

## Appendix A: before/after token mapping

| Purpose | Before | After |
|---|---|---|
| Page background | `#fcfdff` | `--sky-25` `#f7fbff` + light shapes |
| Primary accent | `#3679b8` | `--blue-500` `#2f80ed` |
| Accent hover | `#205f9c` | `--blue-600` `#1f6bd6` |
| Soft fill | `#e8f2fc` | `--sky-50` `#eef6ff` / `--sky-100` `#dcecff` |
| Heading ink | `#25364b` | `--ink` `#16263d` |
| Body text | `#25364b` | `--text` `#34465e` |
| Muted text | `#73849b` | `--muted` `#7186a0` |
| Card border | `#e0eaf5` | `--line` `#e2ecf7` |
| Timeline line | `#3679b8 → #bed7ed` | `--blue-500 → --sky-300` |
| Map unvisited | `#68798e` | `--map-unvisited` `#d9e7f6` |
| Map visited | `#65a9e6` | `--blue-500 → --blue-400` |
| Toast | `#253c54` | `--blue-900` `#0f2f5c` |
| Card radius | 14px | 18px |
| Header height | ~80px | 72px (mobile 60px) |
| Sidebar width (L) | 258px | 268px |

## Appendix B: section-by-section summary of visible changes

| Section | Visible change |
|---|---|
| Header | Frosted bar, gradient progress line, sliding nav pill, sliding language thumb, mobile monogram |
| Profile | Glass card, gradient-ring avatar, interest chips, gradient CV button, circular social icons with tooltips, copy ✓ |
| Education | Eyebrow heading with gradient bar, gradient dot with one-off pulse, lifting card with pointer spotlight, pill status and tag, no orphan text |
| News / Research / Projects | Eyebrow headings and light dashed empty-state cards with existing messages |
| Life · Football | Sub-heading with icon-only empty card |
| Life · Travel | Sliding tabs, count-up counter, light framed map, hover tooltip, eased zoom, refined controls |
| Dialogs | Animated open/close, gradient top strip, rotating close button, gradient print button |
| Footer | Gradient hairline, blue motto |
| Back-to-top | Glass button with scroll progress ring; avoids map controls on mobile |
| Blog | Same tokens, header and empty-state style |
