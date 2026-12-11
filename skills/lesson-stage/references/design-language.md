# Design language

Read this before changing the engine's look or building a page in the same style by hand. The
template already implements all of it; course content never needs CSS.

## The idea

An interactive lesson notebook. Warm paper, ink outlines and small offset shadows make every control
feel like a printed card you can press. The middle of the screen is a stage where the system runs:
nodes light up, packets travel, queues fill. Everything else (course tree, step card, checklist)
supports watching that stage one step at a time.

## Colour tokens

Defined once on `:root` with `light-dark()`, switched by `data-theme="light|dark"` on `<html>` or by
the system setting.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#f4ebe0` | `#0b0c11` | page ground |
| `--sheet` | `#f9f2e8` | `#111318` | panels |
| `--card` | `#f8f0e6` | `#14161c` | cards, stage, inputs |
| `--card2` | `#f2e8db` | `#0f1015` | code, table heads |
| `--line` / `--line2` | `#ddd3c5` / `#c6bbac` | `#262931` / `#3a3e48` | hairlines, input borders |
| `--grid` | `#e7ddcf` | `#181a20` | isometric grid on the stage |
| `--ink` / `--ink2` | `#1d1b18` / `#34302b` | `#f2f3f5` / `#d3d6dc` | text, outlines, arrows |
| `--muted` | `#6f6961` | `#9a9da7` | secondary text |
| `--drop` | `#1d1b18` | `#000` | offset "pop" shadow |
| `--green` | `#cfe3b2` | `#21401f` | active nav, primary button, service nodes |
| `--violet` | `#e7ddf5` | `#2b2442` | key idea box, queues, steps chip |
| `--orange` | `#fcdcbd` | `#432a16` | exchange / router nodes, time chip |
| `--mint` | `#dff0de` | `#163120` | consumers, completed step dots |
| `--sky` | `#d6e5f6` | `#172a40` | third-party nodes |
| `--sand` | `#f6e6c9` | `#352a19` | databases |
| `--rose` / `--red` | `#f8d5cf` / `#b8342a` | `#43201c` / `#f0857a` | failure state, PROBLEM tag |
| `--p-req` `--p-res` `--p-evt` `--p-err` | orange, green, violet, red | brighter | packet colours |

Pastels are fills only. Text on them is always `--ink` (or the matching `-ink` shade for tags), so
contrast holds in both themes.

## Type

JetBrains Mono everywhere (Google Fonts, weights 400/500/700/800), fallback `ui-monospace, Menlo`.
Base 14 px / 1.6. Lesson title 24–32 px, 800, letter-spacing −0.02em, `text-wrap: balance`. Step
title 21 px 800. Small labels 12–13 px, never below 12. Sentence case everywhere; no all-caps
eyebrows.

## Components

- **Pop shadow**: `box-shadow: 1.5px 2.5px 0 var(--drop)` on anything pressable or "current":
  active nav tab, buttons, chips, tags, the current step dot, the active lesson. Pressing a button
  moves it by the shadow offset and drops the shadow.
- **Outline**: 1.3 px `--ink` border on pressable things; 1.2 px `--line` on passive panels.
- **Radius**: 14 px panels, 12 px stage and cards, 9 px buttons and inputs, 999 px chips.
- **Header**: sticky, translucent paper with blur, brand with a highlighted word (`mark` in
  `--green`), tabs (Learn + one per page), search (⌘K), language picker, theme toggle, badge.
- **Language picker**: a button with a globe, the current code and a chevron that flips when open.
  It opens a paper panel (1.5 px ink outline, 3 × 5 px drop shadow, 14 px radius) titled "Language"
  in small tracked capitals over a hairline. Options sit in one column, or two columns filled top to
  bottom when there are more than six; each has a 40 px code square, the language's own name in
  uppercase and its English name in muted text. The current one has a green tint, an ink outline, the
  pop shadow and a check mark in place of its code. Arrow keys move between options, Esc and outside
  clicks close it, focus returns to the button.
- **Course tree**: modules as coloured folders with done/total counts, lessons as file rows, the
  active one in green with the pop shadow, a progress bar at the bottom.
- **Stage**: metric cards on top (last one emphasised), Replay and Pause, the SVG diagram on an
  isometric grid (two `repeating-linear-gradient`s at ±30°), legend underneath.
- **Step track**: numbered circles joined by a line, short labels below; past steps mint, current
  green with shadow.
- **Step card**: "Step n / N", a tag (Problem rose, Idea violet, Fix green, Demo orange, Recap mint,
  Concept plain), title, body, the violet Key idea box, Back and a wide green "Next: …" button,
  keyboard hints.
- **You'll learn**: a checklist that ticks itself when the lesson is finished.
- **Pages**: a grid of cards (`auto-fit, minmax(360px, 1fr)`), numbered badge squares in rotating
  pastels, code blocks with a Copy button.

## Diagram

- Nodes have a hard `--drop` shadow offset (2.5, 3.5) and a 1.6 px ink outline; shapes by role
  (pill consumer, hexagon router, slotted queue, celled log).
- Arrows are 1.6 px `--ink2` with small filled heads; labels sit above the midpoint with a
  `--card` halo (`paint-order: stroke`) so the grid never cuts through them.
- Packets are 9 px circles in the flow colour with an ink outline, eased along the edge; failure
  packets stop and fade.
- A node that appears in this step pops in (scale 0.8 → 1, slight overshoot).

## Layout and breakpoints

- Over 1240 px: three columns, `250px | 1fr | 330px`, 16 px gaps; tree and step card are sticky.
- 900–1240 px: tree + stage; the step card and checklist sit under the stage side by side.
- Under 900 px: one column in the order stage, step card, course tree (collapsed); the search and
  badge hide; nav wraps under the brand.
- Under 600 px: panels go edge to edge, metric cards form a 2-column grid, controls fill a row, the
  diagram scrolls sideways at a 660 px minimum.

## Motion

One purposeful motion: packets travelling the diagram, looping per step, plus the node pop-in. Both
stop under `prefers-reduced-motion` (packets are drawn mid-way, nodes appear without animation).

## Voice

Plain, specific and short. Step titles state what happens ("The email provider goes down"). Key
ideas are one sentence. No emoji, no slogans, no exclamation marks. Technical terms stay in the form
engineers use at work, in every language.

## Credits

Inspired by the interactive "System Design" course at designed-to-scale.vercel.app (warm paper,
monospace, pop shadows, three-column lesson layout). The palette values follow that site's light
theme; the engine, diagrams and content here are original.
