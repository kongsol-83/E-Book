---
name: "종이 위의 빌드 — Editorial Monograph System"
description: "Tactile warm-vellum, Prussian blueprint indigo, and burnt sienna digital book design system for long-form Korean craft memoirs."
---

## Overview

**종이 위의 빌드** is a commercial Korean digital book (web e-book) design system crafted for long-form literary essays and craft memoirs. Inspired by physical drafting tables, archival monographs, and quiet early-aviation hex-grid cartography, the system pairs generous paper whitespace with disciplined typographic hierarchy.

- **Brand Personality:** Calm, honest, warm, tactile, and literary—never gamified, never arcade-like, and free of SaaS dashboard clutter.
- **Target Audience:** Game developers, indie board game creators, and product makers reading 90,000-character long-form Korean prose on desktop and tablet web browsers.
- **Design Style:** Refined Editorial Minimalism blended with Subtle Tactile Paper Layering—soft rounded paper cards, hairline drafting rules, and calm indigo-and-sienna ink accents.

## Colors

The palette anchors on **Warm Vellum** (`#FDF9F1`) to evoke archival print paper without harsh screen glare, paired with **Prussian Blueprint Indigo** (`#031F41` / `#1D3557`) for primary ink and structural anchors, and **Burnt Sienna** (`#B5533C`) as a restrained editorial accent for active reading markers, pull-quote rules, and footnote highlights. Dedicated **Sepia** tokens support extended warm-paper reading sessions alongside full Light and Dark reading modes.

- **Primary:** Prussian Blueprint Indigo represents drafting-table rigor and print authority.
- **Secondary & Accent:** Burnt Sienna provides warm, tactile emphasis for reading paths, section markers, and interactive footnotes.
- **Sepia Mode Tokens:** Warm parchment (`#F3E9D2`) and deep sepia ink (`#3A2B1C`) reduce eye strain during long-form reading.

```yaml
colors:
  accent: "#B5533C"
  sepia-surface: "#F3E9D2"
  sepia-surface-container: "#EADDC0"
  sepia-surface-container-high: "#E2D2B0"
  sepia-on-surface: "#3A2B1C"
  sepia-on-surface-variant: "#66523C"
  sepia-primary: "#7E2B17"
  sepia-outline-variant: "#D0BF9C"
  light:
    primary: "#031F41"
    on-primary: "#FFFFFF"
    primary-container: "#1D3557"
    on-primary-container: "#D5E3FF"
    secondary: "#9E422C"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE9"
    on-secondary-container: "#601404"
    tertiary: "#5D4210"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEEDA"
    on-tertiary-container: "#281900"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FDF9F1"
    on-background: "#1C1C17"
    surface: "#FDF9F1"
    surface-dim: "#DDDAD2"
    surface-bright: "#FDF9F1"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F3EB"
    surface-container: "#F1EDE6"
    surface-container-high: "#ECE8E0"
    surface-container-highest: "#E6E2DA"
    on-surface: "#1C1C17"
    surface-variant: "#E0E2EB"
    on-surface-variant: "#44474E"
    outline: "#74777F"
    outline-variant: "#C4C6CF"
    inverse-surface: "#31302B"
    inverse-on-surface: "#F4F0E8"
    inverse-primary: "#B0C7F1"
  dark:
    primary: "#B0C7F1"
    on-primary: "#183153"
    primary-container: "#1D3557"
    on-primary-container: "#D5E3FF"
    secondary: "#FFB4A3"
    on-secondary: "#601404"
    secondary-container: "#812D19"
    on-secondary-container: "#FFDAD2"
    tertiary: "#E9C083"
    on-tertiary: "#432C00"
    tertiary-container: "#493000"
    on-tertiary-container: "#FFEEDA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#14130F"
    on-background: "#E6E2DA"
    surface: "#14130F"
    surface-dim: "#14130F"
    surface-bright: "#3A3934"
    surface-container-lowest: "#0F0E0A"
    surface-container-low: "#1C1C17"
    surface-container: "#20201B"
    surface-container-high: "#2B2A25"
    surface-container-highest: "#363530"
    on-surface: "#E6E2DA"
    surface-variant: "#44474E"
    on-surface-variant: "#C4C6CF"
    outline: "#8E9099"
    outline-variant: "#44474E"
    inverse-surface: "#E6E2DA"
    inverse-on-surface: "#31302B"
    inverse-primary: "#485F84"
```

## Typography

The typography system pairs **Hahmlet**—a contemporary Korean editorial serif with crisp ink traps and literary poise—for book titles, chapter headings, and long-form reading prose, with **Noto Sans KR** for navigation, reading-path cards, and UI controls, and **Space Mono** for chapter indices, reading progress percentages, and footnote markers (`[^log]`). Long-form Korean prose uses a generous `1.85` line-height and `0px` letter-spacing for effortless sustained reading.

```yaml
typography:
  display-lg:
    fontFamily: "Hahmlet"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 68px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Hahmlet"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Hahmlet"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 50px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Hahmlet"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Hahmlet"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Hahmlet"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Hahmlet"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Hahmlet"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

Desktop screens (`1440px` target viewport) use a **Fixed-Max-Width Editorial Grid** (`max-w-6xl` / `1152px` for cover and index spreads; `68ch` centered prose measure for long-form reading views) with generous outer margins to preserve quiet museum-monograph breathing room. A strict `4px` / `8px` rhythmic spacing scale governs all padding and gaps.

- **Desktop (1280px–1440px):** Multi-column spreads for Cover & TOC, collapsible 280px left rail in Chapter Reading View.
- **Tablet & Mobile (<1024px):** Sidebars collapse behind a clean drawer toggle; multi-column reading-path grids stack to 1–2 columns; prose remains centered with `24px` horizontal gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  spread: 64px
  page-margin: 32px
```

## Elevation & Depth

Depth is conveyed through **Tonal Paper Layering** (`surface` → `surface-container-low` → `surface-container`) and subtle `1px` drafting-table hairlines (`outline-variant`), rather than heavy drop shadows. Only floating interactive popovers (such as inline footnote popovers `[^log]` and the docked reading-path strip) use a gentle, warm ambient paper shadow.

## Shapes

The shape language favors **Soft Modern Reader Radii** (`6px`–`8px`) for cards, reading-path tiles, and footnote popovers, paired with `9999px` pill controls for theme switchers (Light / Sepia / Dark) and reading-progress indicators.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is quiet and unhurried, like turning a heavy cotton page. State transitions on theme switchers and footnote popovers settle smoothly without bounce or decorative loops. Respect `prefers-reduced-motion` across all views.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Honest, reflective, warm, and craftsman-like. Copy speaks directly from a maker's desk ("바닥에서 테이블까지", "빌드도 로그도 없는 바닥") without marketing hype or buzzwords.
- **Terminology:** Consistent Korean book terminology throughout: `프롤로그`, `기록 01`–`기록 14`, `에필로그`, `차례`, `읽는 경로`.
- **Numbers & Indices:** Use `tabular-nums` and `Space Mono` for chapter numbers (`01`, `02`), reading time estimates, and progress percentages.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
