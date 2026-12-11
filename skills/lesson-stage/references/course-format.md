# course.js format

`course.js` is a plain script loaded by `index.html` before the engine. It must assign
`window.COURSE`. It can use three helpers from `LessonKit`:

```js
const {N,pre,tbl}=LessonKit;
N(x, y, label, sub, kind, width)   // a diagram node; sub and width are optional ('' for no sub)
pre(code)                          // <pre><code> block with the text escaped
tbl(headers, rows)                 // a scrollable HTML table: tbl(['A','B'], [['1','2'], ['3','4']])
```

Contents

1. Top level
2. Modules
3. Lessons
4. Steps and inheritance
5. Nodes
6. Edges, flows, queues, failures, pill
7. Pages
8. Translations (i18n)
9. UI string keys
10. A complete minimal lesson

## 1. Top level

```js
window.COURSE = {
  id: 'eda-rabbitmq',            // prefix for localStorage keys (progress, theme, language). Unique per course.
  title: 'EDA Training',         // browser tab title
  brand: {text: 'EDA', mark: 'Training'},   // header: plain word + highlighted word
  badge: {top: 'Engineering training', bottom: '3 hours · Node.js'},  // small header badge; omit to hide
  footer: 'One line about the course',
  lang: 'en',                    // language the content is written in
  langs: ['en', 'vi'],           // languages offered; a language picker appears when there are two or more
  langNames: {vi: {native: 'Tiếng Việt', english: 'Vietnamese', badge: 'VI'}},  // optional, rarely needed
  start: 'why-async',            // lesson opened when the URL has no hash (default: first lesson)
  modules: [...],
  lessons: {...},
  pages: [...],                  // optional
  ui: {...},                     // optional: override UI strings of the base language
  i18n: {vi: {...}}              // optional: overrides per extra language
};
```

Language codes are BCP 47 (`en`, `vi`, `ja`, `zh-Hans`, `pt-BR`…). The picker shows each language's own
name (uppercase) with its English name below, both from `Intl.DisplayNames`; `langNames` overrides
either name or the 2-letter badge when the browser's name is not the one your audience uses.

URLs: `index.html#<lesson-id>` opens a lesson, `index.html#<page-id>` opens a page. Ids are lowercase
letters, digits and hyphens, and a page id must not equal a lesson id.

## 2. Modules

```js
modules: [
  {id: 'm1', t: 'Foundations', c: '#e8a33a', ls: ['why-async', 'events']},
  {id: 'm2', t: 'Message queues', c: '#5fae57', ls: ['queue-vs-pubsub']}
]
```

`c` is the folder colour in the course tree. Good set, in order: `#e8a33a` amber, `#5fae57` green,
`#7c63d0` violet, `#e8834d` orange, `#2f86ce` blue, `#2a9d8f` teal, `#d9577a` pink, `#626d26` olive.
Every lesson appears in exactly one module; the tree order is the course order (Next moves through it).

## 3. Lessons

```js
lessons: {
  'why-async': {
    t: 'Why POST /orders takes 2.4 s',        // title
    d: 'Follow one checkout call, see where the time goes, then move the slow work off the request path.',
    min: 10,                                   // minutes (chip)
    lv: 'Beginner',                            // Beginner | Intermediate | Advanced | All levels (translated by the UI)
    n: { client: N(80,280,'Client','web / mobile','client',130), api: N(335,280,'Order API','','api',160), ... },
    M: ['Database', 'Email', 'Push', 'User waits'],   // metric card labels; the last one is highlighted
    learn: ['Why a synchronous endpoint is as slow as everything it calls', ...],  // "You'll learn" checklist
    s: [ /* steps */ ]
  }
}
```

## 4. Steps and inheritance

| Key | Type | Meaning |
|---|---|---|
| `s` | string | 1–2 word label under the step dot, also used in "Next: …" |
| `t` | string | step title (a short sentence) |
| `g` | `'PROBLEM' \| 'IDEA' \| 'FIX' \| 'DEMO' \| 'RECAP'` | tag; omit for a plain concept step |
| `b` | HTML string | body: `<p>`, `<ul>`, `<ol>`, `<code>`, `<strong>`, `pre()`, `tbl()` |
| `k` | HTML string | optional key idea (one sentence) |
| `on` | array of node ids, or `null` | visible nodes; `null` means all nodes of the lesson |
| `e` | array of edges | edges drawn this step (see 6) |
| `f` | array of flows | animated packets this step (see 6) |
| `q` | `{nodeId: count}` | filled slots in `queue` / `log` nodes |
| `m` | array of strings | metric values, same length as `M` |
| `bad` | array of node ids | nodes drawn in the failure state (red with an ✕) |
| `pill` | string | banner at the top of the stage, e.g. the command or the routing key |

Inheritance: `on`, `e`, `q` (merged) and `m` carry over from the previous step until a step sets them
again. `f`, `bad`, `pill`, `g` and `k` belong to their own step only. So a typical lesson sets `on`, `e`
and `m` in step 1, and later steps only add what changes:

```js
s: [
  {s:'Buffer', t:'A queue is a durable buffer', on:['P','Q','W1'], e:[['P','Q',''],['Q','W1','']], q:{Q:4},
   f:[['P','Q','req'],['Q','W1','req',1]], m:['—','—','4'], b:'<p>…</p>'},
  {s:'Compete', g:'IDEA', t:'Add workers to go faster', on:['P','Q','W1','W2'],
   e:[['P','Q',''],['Q','W1',''],['Q','W2','']], q:{Q:2},
   f:[['Q','W1','req',0,'msg 1'],['Q','W2','req',.6,'msg 2']], m:['4','4','0'], b:'<p>…</p>', k:'…'},
  {s:'Recap', g:'RECAP', t:'Ask one question', b:'<p>…</p>'}     // inherits on, e, q, m
]
```

Reaching the last step marks the lesson done (sidebar tick, progress bar).

## 5. Nodes

`N(x, y, label, sub, kind, width)`. `x, y` is the centre on a 1000 × 560 canvas. See
`diagram-layout.md` for placement and sizes.

| kind | Looks like | Use for |
|---|---|---|
| `client` | rounded card, paper | a person, browser, mobile app, CLI |
| `api` | rounded rect, green | your service, producer, API, edge server |
| `ext` | rounded rect, sky blue | third-party service (email provider, payment gateway) |
| `db` | rounded rect, sand | database, object storage, cache store |
| `exchange` | orange hexagon | router, broker, exchange, load balancer, gateway |
| `queue` | violet box with 8 slots | queue or buffer; slots filled from `q` |
| `log` | wide violet box with 10 cells | append-only log, stream, topic partition; cells from `q` |
| `consumer` | mint pill | worker, consumer, subscriber |
| `dlq` | rose rect | dead-letter queue, error sink |
| `bin` | rose rect | "dropped", trash |
| `note` | dashed paper rect | an annotation inside the diagram |

Aliases: `service`→api, `worker`→consumer, `router`/`hub`→exchange, `store`→db, `actor`→client,
`buffer`→queue, `stream`→log, `sink`→bin.

For `queue`, `sub` is drawn under the box (keep it short or empty). For other kinds `sub` is a muted
second line inside the node.

A lesson may declare nodes that only some steps show; nodes that are never visible together may even
share a position (for example a `direct` and a `fanout` exchange at the same spot).

## 6. Edges, flows, queues, failures, pill

Edge: `[from, to, label, dashed]`. Drawn as an arrow from node edge to node edge, with the label above
its middle. Leave the label `''` when the arrow speaks for itself. `dashed` truthy draws a dashed line
(use it for optional or later paths).

Flow (animated packet): `[from, to, colour, delay, label]`.

- `colour`: `req` orange (request, command, job), `res` green (response, ack, success), `evt` violet
  (event, message copy), `err` red (failure: the packet stops part way and fades).
- `delay`: seconds after the step starts (default 0). A packet takes about 1 s to travel, so chain hops
  with delays of 0, 1, 2… and stagger parallel copies by the same delay. The whole step loops after the
  last packet arrives.
- `label`: optional text that rides above the packet ('201', 'ack', 'msg 1').

A flow may go backwards along an edge (ack, response) without an edge of its own.

`q: {Q: 3}` fills 3 slots of queue `Q`. Counts above 8 (queue) or 10 (log) show as full.

`bad: ['email']` draws the node red with an ✕ for that step only.

`pill: 'node emit_order_event.js order.created'` shows a banner centred at the top of the stage. Keep it
under about 60 characters and keep nodes near the top centre below it (see `diagram-layout.md`).

## 7. Pages

Each page is a header tab with a grid of cards.

```js
pages: [
  {id: 'demos', icon: 'terminal', label: 'Demos', title: 'Run the demos', intro: 'HTML allowed',
   cards: [
     {n: '1', t: 'Work queue', sub: 'basic_demo · default exchange', c: 'node send.js\nnode receive.js',
      w: 'What to watch for (plain text)', lesson: 'queue-vs-pubsub'},
     {t: 'Honest limitations', b: '<ul><li>…</li></ul>', wide: 1}
   ]},
  {id: 'cheatsheet', icon: 'sheet', label: 'Cheatsheet', title: 'Cheatsheet', intro: '…',
   cards: [{t: 'Exchange types', b: tbl([...], [...])}]}
]
```

Card keys: `n` badge (number or letter), `t` title, `sub` muted line, `c` code with a Copy button,
`b` HTML body, `w` plain-text note, `lesson` adds a "Walk through it step by step" link, `wide` spans
the full row. Icons: `terminal`, `sheet`, `book`, `grid`, `link`, `flask`.

## 8. Translations (i18n)

Write the content in `lang`, then add one object per extra language. Anything left out falls back to
the base language.

```js
i18n: {
  vi: {
    title: '…', brand: {…}, badge: {…}, footer: '…',       // optional
    ui: {…},                                                 // optional UI string overrides
    modules: {m1: 'Nền tảng', m2: 'Message queue'},
    lessons: {
      'why-async': {
        t: 'Vì sao POST /orders mất 2.4 s', d: '…', M: ['Database','Email','Push','User chờ'], learn: [ … ],
        s: [ {s:'Đặt hàng', t:'Checkout bị chậm', b:'<p>…</p>', k:'…', m:['—','—','—','đang chờ…']}, … ]
      }
    },
    pages: {demos: {label: 'Demo', title: 'Chạy các demo', intro: '…', cards: [{t:'…', sub:'…', w:'…'}, …]}}
  }
}
```

Step overrides are merged into the base step with the same index, so translate steps in order and
include `m` and `pill` when their values are words. Do not repeat `on`, `e`, `f` or `q`: the diagram is
shared across languages. Card overrides are matched by index the same way (override `c` only to
translate comments in code).

## 9. UI string keys

Built in for `en` and `vi`. For another language, provide them in `i18n.<lang>.ui` (missing keys fall
back to English).

`learn search course lessons progress replay pause play lgReq lgRes lgEvt lgErr inLesson stepOf stepN
key back next nextLesson finish hint learnH crumb min steps Beginner Intermediate Advanced "All levels"
tagSTEP tagPROBLEM tagIDEA tagFIX tagDEMO tagRECAP language noMatch copy copied copyFail walk theme`

`{a}` and `{b}` are placeholders (e.g. `stepOf: 'Step {a} of {b}'`). `hint` may contain `<kbd>`.

## 10. A complete minimal lesson

```js
L['cache-basics'] = {t:'Why the second visit is fast', d:'Follow one image request through a CDN edge.',
 min:6, lv:'Beginner',
 n:{user:N(90,300,'Browser','visitor','client',130), edge:N(380,300,'CDN edge','cache','api'),
    origin:N(650,300,'Origin','your server','api')},
 M:['Edge','Origin','User waits'],
 learn:['What a cache miss costs','What a hit saves'],
 s:[
  {s:'Miss', g:'PROBLEM', t:'A cold cache misses', on:null,
   e:[['user','edge','GET /logo.png'],['edge','origin','miss']],
   f:[['user','edge','req'],['edge','origin','req',1],['origin','edge','res',2],['edge','user','res',3]],
   m:['miss','200 · 380 ms','420 ms'], b:'<p>The edge has never seen the file, so it asks the origin.</p>'},
  {s:'Hit', g:'FIX', t:'The next visitor gets a hit', f:[['user','edge','req'],['edge','user','res',1,'HIT']],
   m:['hit','idle','18 ms'], b:'<p>Served from the edge; the origin never hears about it.</p>',
   k:'Hits are fast for users and free for your servers.'},
  {s:'Recap', g:'RECAP', t:'Cache what is safe to reuse', b:'<ul><li>…</li></ul>'}
 ]};
```
