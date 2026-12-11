---
name: lesson-stage
description: Turn a technical topic or training material (slides, PDFs, docs, demo code, notes) into an interactive, step-by-step course website with an animated diagram "stage", a course tree, step cards with key ideas, demo and cheatsheet pages, optional multiple languages, in a warm-paper, monospace, neo-brutalist style. Use this whenever the user wants an interactive lesson, course, workshop or training site, a visual explainer that walks through how a system works (requests, queues, caches, pipelines, protocols, architectures), a "designed-to-scale" style learning page, or asks to make slides or a training deck into something people can click through and learn from, even if they don't say "course" or name this skill.
---

# Lesson Stage

Build a self-contained course site: a course tree on the left, a live diagram in the middle where
messages travel between nodes, and a step card on the right that explains each step. The engine is
done; your job is the course content in one file, `course.js`, written so each step teaches one thing
and the diagram shows it happening.

Paths below are relative to this skill's base directory.

| File | Read it when |
|---|---|
| `references/course-format.md` | Always, before writing `course.js`: the data format and how steps inherit state |
| `references/diagram-layout.md` | Before placing nodes: canvas, columns, sizes, label spacing, layout recipes |
| `references/design-language.md` | Only if you change the look (colours, type, components) or build a page by hand |
| `assets/template/` | The engine (`index.html`) and a small starter `course.js` to copy |
| `../../examples/eda-rabbitmq/course.js` (repository checkout only) | A complete 11-lesson course in two languages, to copy patterns from |
| `scripts/validate.mjs` | After every edit of `course.js` |
| `scripts/bundle.mjs` | When the user wants one HTML file to share |

## Workflow

### 1. Read the source material completely

Read every slide, page and demo README you were given before planning. Training material hides the
best lesson ideas in its warm-up story, its comparison tables and its "common mistakes" slide. Note the
facts that belong in the header and footer: title, date, duration, level, audience. Ask only for facts
you cannot find (for example, which language the audience reads).

### 2. Plan modules, lessons and steps

Write the outline before any code, and show it to the user when the course is large or the material is
ambiguous.

- **Module** = a section of the source (usually one per slide section). 3 to 7 modules.
- **Lesson** = one mechanism the learner can watch. 1 to 3 lessons per module. If a slide is only a
  comparison table with nothing moving, make it a cheatsheet card or the RECAP step of a related lesson
  rather than a lesson of its own.
- **Step** = one change on the diagram plus one idea in the card. 5 to 9 steps per lesson.

Give each lesson a story arc, because a learner remembers a fix only when they have felt the problem:

1. Start with the familiar situation or the **PROBLEM** (a slow request, a lost message, a stale cache).
2. Show the mechanism step by step, one node or one flow added at a time.
3. Introduce the **IDEA**, then the **FIX**, each visibly changing the diagram and the metric cards.
4. End with a **RECAP** step: three bullets or a small table. The last step marks the lesson done.

Use the metric cards (`M` / `m`) for the numbers that change across the story (latency, queue depth,
messages delivered). Watching a number move is what makes a step click.

### 3. Scaffold the course folder

Copy the template into the folder where the user wants the course (default: a new folder in the
current project, named after the course, such as `./eda-course/`):

```bash
cp -R <skill-dir>/assets/template ./my-course
```

Do not edit `index.html` for content: everything course-specific lives in `course.js`. Only touch the
engine when the user asks for a new capability or a different look, and keep the design language
(see `references/design-language.md`) when you do.

### 4. Write course.js

Follow `references/course-format.md`. In short:

- `window.COURSE` holds metadata (`id`, `title`, `brand`, `badge`, `footer`, `langs`), `modules`,
  `lessons`, optional `pages` (demos, cheatsheet, resources) and optional `i18n`.
- Each lesson declares its nodes once (`n`), then steps that switch nodes on, draw edges, send animated
  packets (`f`), fill queues (`q`), mark failures (`bad`), show a banner (`pill`) and update metrics (`m`).
  `on`, `e`, `q` and `m` carry forward to later steps until a step sets them again, so later steps
  stay short.
- Lay nodes out with `references/diagram-layout.md`: left-to-right flow, four columns, labels that fit.

Writing the step card:

- `s` is the label under the step dot: 1 or 2 words ("Hit order", "Outage").
- `t` is the step title, a short sentence stating what happens ("The email provider goes down").
- `b` is 1 or 2 short paragraphs of HTML, about 25 to 60 words. Put code in `pre()`, comparisons in
  `tbl()`. Explain why, not only what.
- `k` (key idea) is one sentence the learner should remember. Use it on about half the steps, not all.
- `g` tags the step: PROBLEM, IDEA, FIX, DEMO or RECAP; leave it out for a plain concept step.
- Write in the audience's language and keep the source's technical terms (event, queue, cache key) in
  the form the audience uses at work.

### 5. Extra pages

Add `pages` for material that is reference rather than story: runnable demo commands (cards with `c`,
which get a Copy button, and `lesson` to link back to the walkthrough), cheatsheets (cards with `b`
tables), limitations, links. Each page becomes a tab in the header.

### 6. Translations (when asked, or when the audience reads more than one language)

Author in the base language, then add `langs:['en','vi']` and `i18n.vi` overrides: module titles,
lesson `t/d/M/learn`, and per-step `s/t/b/k`, plus `m` and `pill` wherever their values are words.
Step overrides are matched by index, so translate every step in order. The engine already ships UI
strings for English and Vietnamese; for another language add `i18n.<lang>.ui` (keys are listed in
`references/course-format.md`).

### 7. Validate, then look at it

```bash
node <skill-dir>/scripts/validate.mjs ./my-course/course.js
```

Fix every error. Treat warnings as layout bugs you would otherwise see in the browser (labels wider
than nodes, edge labels with no room, nodes overlapping, a pill over a node), and fix them by moving or
widening nodes or shortening labels, then run it again.

Then open `index.html` in a browser (`file://` works; no server needed). If you have a browser tool,
step through every lesson in each language: check that packets travel the right edges, nothing
overlaps, the console has no errors, and the page has no horizontal scroll at about 1440 px and 390 px
wide. Without a browser tool, at least load the page in headless Chrome
(`--headless=new --dump-dom`) to confirm it renders.

### 8. Deliver

Keep the course as local files and tell the user where they are: `index.html` + `course.js`
(editable). For a single file to email or host, bundle it:

```bash
node <skill-dir>/scripts/bundle.mjs ./my-course            # → ./my-course/dist/my-course.html
```

Mention anything you left out or could not verify.

## Quality bar

- Every lesson has at least one step where something fails or is slow, and one where it is fixed.
- No step adds more than two new nodes; at most 8 nodes are visible at once.
- Every flow (`f`) runs along an edge the learner can see, except return trips (ack, response).
- Metric values change between steps; a metric that never changes should be removed.
- Titles and labels are in sentence case and plain words; there are no emoji in the content.
- Numbers and claims come from the source material. If you add a typical value, say "about" or
  "typically", and never invent results or quotes.

## Credits

The visual language is inspired by the interactive "System Design" course at
designed-to-scale.vercel.app. This skill reimplements the look with its own engine and content; it does
not copy that site's code, illustrations or text.
