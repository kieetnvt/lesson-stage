/* Starter course for lesson-stage. Replace everything below with your own course.
 *
 * Sample content: a short course on CDN caching, kept small so the format is easy to read.
 * Full format:   references/course-format.md
 * Layout rules:  references/diagram-layout.md
 * Check it:      node <skill-dir>/scripts/validate.mjs course.js
 */

// Helpers: N() makes a diagram node, pre() a code block, tbl() a table
//   N(x, y, label, small label, kind, width)   on a 1000 × 560 canvas
const {N, pre, tbl} = LessonKit;

const L = {};   // all lessons, keyed by id (the id is also the URL: index.html#cache-basics)


/* ------------------------------------------------------------------ */
/* Lesson 1: cache hit and miss                                        */
/* ------------------------------------------------------------------ */

L['cache-basics'] = {
  t: 'Why the second visit is fast',                    // lesson title
  d: 'Follow one image request through a CDN edge, ' +  // one-line description
     'then see what happens when the file changes.',
  min: 6,                                               // "6 min" chip
  lv: 'Beginner',                                       // or Intermediate, Advanced, All levels

  // Diagram boxes. Kinds: client, api, db, ext, exchange, queue, log, consumer, dlq, bin, note
  n: {
    user:   N(90,  300, 'Browser',  'visitor',     'client', 130),
    edge:   N(380, 300, 'CDN edge', 'cache',       'api'),
    origin: N(650, 300, 'Origin',   'your server', 'api'),
    db:     N(890, 300, 'Storage',  'S3 bucket',   'db'),
  },

  M: ['Edge', 'Origin', 'User waits'],   // metric cards above the diagram (last one highlighted)

  learn: [                               // "You'll learn" checklist
    'What a cache miss costs',
    'How Cache-Control decides what the edge keeps',
    'Why a changed file can stay stale',
    'Two ways to ship a new version safely',
  ],

  // Steps. on, e, q and m carry over to the next step until a step sets them again;
  // f (moving dots), bad, pill and k belong to their own step only.
  s: [
    {
      s: 'First visit',                  // label under the step dot (1–2 words)
      g: 'PROBLEM',                      // tag: PROBLEM, IDEA, FIX, DEMO or RECAP (or leave out)
      t: 'A cold cache misses',          // step title
      on: ['user', 'edge', 'origin', 'db'],   // visible boxes (null = all)
      e: [                               // arrows: [from, to, label]
        ['user', 'edge', 'GET /logo.png'],
        ['edge', 'origin', 'miss'],
        ['origin', 'db', 'read'],
      ],
      f: [                               // moving dots: [from, to, colour, delay in s, text]
        ['user', 'edge', 'req'],         //   colours: req orange, res green, evt violet, err red
        ['edge', 'origin', 'req', 1],
        ['origin', 'db', 'req', 2],
        ['db', 'origin', 'res', 3],
        ['origin', 'edge', 'res', 4],
        ['edge', 'user', 'res', 5],
      ],
      m: ['miss', '200 · 380 ms', '420 ms'],   // metric values, same order as M
      b: '<p>The first visitor asks for <code>/logo.png</code>. The edge has never seen it, ' +
         'so it forwards the request to your origin, which reads it from storage.</p>' +
         '<p>The visitor waits for the whole round trip.</p>',
      k: 'A miss costs a full trip to the origin.',   // "Key idea" box (optional)
    },
    {
      s: 'Store',
      t: 'The edge keeps a copy',
      pill: 'Cache-Control: public, max-age=3600',     // banner at the top of the stage
      f: [
        ['origin', 'edge', 'res', 0, '200 + headers'],
      ],
      m: ['stored', '—', '—'],
      b: '<p>The origin answers with <code>Cache-Control: public, max-age=3600</code>. ' +
         'The edge stores the response and may reuse it for an hour.</p>',
    },
    {
      s: 'Hit',
      g: 'FIX',
      t: 'The next visitor gets a hit',
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'user', 'res', 1, 'HIT'],
      ],
      m: ['hit', 'idle', '18 ms'],
      b: '<p>The next visitor in that region is served straight from the edge. ' +
         'The origin never hears about it.</p>',
      k: 'Hits are fast for users and free for your servers.',
    },
    {
      s: 'Deploy',
      g: 'PROBLEM',
      t: 'You ship a new logo',
      pill: 'logo.png changed on the origin',
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'user', 'res', 1, 'old logo'],
      ],
      m: ['stale', 'new file', '18 ms'],
      b: '<p>You upload a new <code>logo.png</code>. The edge still holds the old copy ' +
         'and keeps serving it until <code>max-age</code> runs out.</p>',
    },
    {
      s: 'Version',
      g: 'FIX',
      t: 'Version the URL',
      pill: 'GET /logo.3f9a1c.png',
      e: [
        ['user', 'edge', 'new URL'],
        ['edge', 'origin', 'miss'],
        ['origin', 'db', 'read'],
      ],
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'origin', 'req', 1],
        ['origin', 'edge', 'res', 2],
        ['edge', 'user', 'res', 3],
      ],
      m: ['miss → stored', '200', '420 ms once'],
      b: '<p>Put a content hash in the file name. A new file means a new URL, so there is ' +
         'nothing stale to purge, and old pages keep their old logo.</p>' +
         pre('Cache-Control: public, max-age=31536000, immutable'),
      k: 'Change the URL, not the cached bytes.',
    },
    {
      s: 'Recap',
      g: 'RECAP',
      t: 'Cache what is safe to reuse',
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'user', 'res', 1, 'HIT'],
      ],
      m: ['hit', 'idle', '18 ms'],
      b: '<ul>' +
         '<li>Misses go to the origin; hits never leave the edge.</li>' +
         '<li><code>Cache-Control</code> on the response decides what the edge may keep ' +
         'and for how long.</li>' +
         '<li>Hashed file names plus a long <code>max-age</code> give speed ' +
         'without stale assets.</li>' +
         '</ul>',
    },
  ],
};


/* ------------------------------------------------------------------ */
/* Lesson 2: when the origin goes down                                 */
/* ------------------------------------------------------------------ */

L['origin-down'] = {
  t: 'When the origin goes down',
  d: 'Keep serving pages while your server is unavailable.',
  min: 4,
  lv: 'Intermediate',

  n: {
    user:   N(90,  300, 'Browser',  'visitor',     'client', 130),
    edge:   N(380, 300, 'CDN edge', 'cache',       'api'),
    origin: N(650, 300, 'Origin',   'your server', 'api'),
  },

  M: ['Edge', 'Origin', 'User sees'],

  learn: [
    'What the edge does when the origin errors',
    'stale-if-error and stale-while-revalidate',
  ],

  s: [
    {
      s: 'Outage',
      g: 'PROBLEM',
      t: 'The origin returns 502',
      e: [
        ['user', 'edge', 'GET /'],
        ['edge', 'origin', 'revalidate'],
      ],
      bad: ['origin'],                   // drawn red with an ✕, this step only
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'origin', 'err', 1],    // err dots stop part way and fade
        ['edge', 'user', 'err', 2, '502'],
      ],
      m: ['expired', 'down', 'error page'],
      b: '<p>The cached homepage has expired, so the edge asks the origin for a fresh copy. ' +
         'The origin is down and the visitor gets an error.</p>',
    },
    {
      s: 'Serve stale',
      g: 'FIX',
      t: 'Serve the stale copy on error',
      pill: 'Cache-Control: max-age=60, stale-if-error=86400',
      bad: ['origin'],
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'origin', 'err', 1],
        ['edge', 'user', 'res', 2, 'stale'],
      ],
      m: ['stale', 'down', 'last good page'],
      b: '<p><code>stale-if-error</code> lets the edge keep serving the last good copy ' +
         'for a day while the origin is failing.</p>',
      k: 'A slightly old page beats an error page.',
    },
    {
      s: 'Recap',
      g: 'RECAP',
      t: 'Plan for the origin being down',
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'user', 'res', 1, 'stale'],
      ],
      m: ['stale', 'down', 'last good page'],
      b: '<ul>' +
         '<li>Add <code>stale-if-error</code> to pages that can be a little old.</li>' +
         '<li><code>stale-while-revalidate</code> hides slow origins the same way.</li>' +
         '<li>Alert on origin errors: users will not tell you.</li>' +
         '</ul>',
    },
  ],
};


/* ------------------------------------------------------------------ */
/* The course: header, languages, modules, extra pages                  */
/* ------------------------------------------------------------------ */

window.COURSE = {
  id: 'cdn-caching',                       // prefix for saved progress; change per course
  title: 'CDN caching',                    // browser tab title
  brand: {text: 'CDN', mark: 'Caching'},   // header text, 2nd word highlighted
  badge: {top: 'Sample course', bottom: '10 min · Beginner'},   // small header badge
  footer: 'Sample course built with lesson-stage',

  lang: 'en',                              // language the content is written in
  langs: ['en'],                           // add 'vi' (or any code) plus i18n below for a picker
  start: 'cache-basics',                   // lesson opened when the URL has no #id

  modules: [                               // course tree, in order
    // c = folder colour, ls = lesson ids
    {id: 'm1', t: 'Basics',     c: '#e8a33a', ls: ['cache-basics']},
    {id: 'm2', t: 'Resilience', c: '#2f86ce', ls: ['origin-down']},
  ],

  lessons: L,

  pages: [                                 // extra header tabs
    {
      id: 'cheatsheet',
      icon: 'sheet',                       // terminal, sheet, book, grid, link, flask
      label: 'Cheatsheet',
      title: 'Cheatsheet',
      intro: 'Headers you will set most often.',
      cards: [
        {
          t: 'Cache-Control',
          wide: 1,                         // span the full row
          b: tbl(['Directive', 'Effect'], [
            ['public, max-age=N', 'any cache may keep it for N seconds'],
            ['private', 'only the browser may keep it'],
            ['no-store', 'never store it'],
            ['immutable', 'never revalidate while fresh'],
            ['stale-if-error=N', 'serve stale for N seconds when the origin fails'],
            ['stale-while-revalidate=N', 'serve stale while fetching a fresh copy'],
          ]),
        },
        {
          n: '1',                          // number badge
          t: 'Check a response',
          sub: 'See what the edge decided',
          c: 'curl -sI https://example.com/logo.png | grep -i -E "cache-control|age|x-cache"',
          w: 'x-cache: HIT means the edge served it.',   // plain-text note
          lesson: 'cache-basics',          // adds a "Walk through it step by step" link
        },
      ],
    },
  ],

  /* Translations: add the language to langs, then override text per language.
   * Steps are matched by position, so translate them in order. The diagram is shared.
   *
   * i18n: {
   *   vi: {
   *     modules: {m1: 'Cơ bản', m2: 'Khả năng chịu lỗi'},
   *     lessons: {
   *       'cache-basics': {
   *         t: '…', d: '…', M: ['…', '…', '…'], learn: ['…'],
   *         s: [{s: '…', t: '…', b: '<p>…</p>', m: ['…', '…', '…']}, …],
   *       },
   *     },
   *     pages: {cheatsheet: {label: 'Tra cứu', title: '…', intro: '…', cards: [{t: '…'}]}},
   *   },
   * },
   */
};
