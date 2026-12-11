# lesson-stage

An [Agent Skill](https://agentskills.io/) that turns slides, docs or training notes into an
**interactive, step-by-step course website**: a course tree, a live diagram where requests and messages
travel between nodes, and a step card that explains each moment. Warm paper, monospace type, ink
outlines with small pop shadows.

Works with any agent that reads the open `SKILL.md` format: **Claude Code, OpenAI Codex, GitHub Copilot
(VS Code), Cursor, Gemini CLI** and others. Nothing in the skill is tied to one vendor: the instructions
are plain Markdown, the course engine is plain HTML and JavaScript, and the helper scripts need only
Node.js.

![Lesson view: course tree, animated diagram stage with metric cards, step card and checklist](docs/preview-light.png)

<table>
  <tr>
    <td width="72%"><img src="docs/preview-dark.png" alt="Dark theme: exchanges lesson, fanout step"></td>
    <td width="28%"><img src="docs/preview-mobile.png" alt="Phone layout"></td>
  </tr>
  <tr>
    <td><sub>Dark theme</sub></td>
    <td><sub>Phone</sub></td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="docs/preview-vi.png" alt="Vietnamese: failure-mode lesson with a crashed consumer" width="49%">
      <img src="docs/preview-language.png" alt="Language picker open" width="49%">
    </td>
  </tr>
  <tr>
    <td colspan="2"><sub>Translated course (Vietnamese) · language picker</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/preview-demos.png" alt="Demos page: runnable commands with Copy buttons"></td>
  </tr>
  <tr>
    <td colspan="2"><sub>Extra page: runnable demo commands with Copy buttons</sub></td>
  </tr>
</table>

Open the example course locally: [`examples/eda-rabbitmq/index.html`](examples/eda-rabbitmq/index.html)
(11 lessons on event-driven architecture with RabbitMQ, English and Vietnamese).

## What you get

- **Lesson stage**: an SVG diagram per lesson. Each step switches nodes on, draws arrows, sends animated
  packets (request, response, event, failure), fills queue slots, marks broken nodes and updates metric
  cards such as latency or queue depth.
- **Step card**: Problem / Idea / Fix / Demo / Recap tags, a short explanation, a key idea, and Back /
  Next with keyboard shortcuts (← → step, R replay, Space pause).
- **Course tree** with modules, progress and a "You'll learn" checklist per lesson, saved in the browser.
- **Extra pages** as header tabs: runnable demo commands with Copy buttons, cheatsheets, links.
- **Languages**: a language picker (native name + English name, two columns when there are many) with
  English and Vietnamese UI built in; any BCP 47 language can be added.
- **Light and dark themes**, search (⌘K), deep links (`#lesson-id`), responsive down to phones,
  reduced-motion support.
- **No build step**: `index.html` + `course.js` open straight from disk. A bundler makes one
  self-contained HTML file to share.

The skill tells your agent how to plan lessons from your material (problem → idea → fix → recap), how
to lay out diagrams so labels never collide, and how to check the result with a validator.

## Install

**Requirements**: Node.js 18 or newer for the validator and bundler. The finished course needs only a
browser (it loads JetBrains Mono from Google Fonts and falls back to the system monospace font
offline).

### Any agent, one command

The [`skills` CLI](https://github.com/vercel-labs/skills) installs a skill from GitHub into the right
folder for the agents it finds on your machine:

```bash
npx skills add kieetnvt/lesson-stage            # into the current project
npx skills add kieetnvt/lesson-stage -g         # for your user, in every project
npx skills add kieetnvt/lesson-stage -a codex   # only for one agent
```

### Claude Code plugin

Inside the Claude Code terminal app:

```text
/plugin marketplace add kieetnvt/lesson-stage
/plugin install lesson-stage@lesson-stage
```

If you see "`/plugin` isn't available in this environment" (for example in the VS Code or JetBrains
extension), run the same two steps from your shell instead, then restart the extension's Claude
session:

```bash
claude plugin marketplace add kieetnvt/lesson-stage
claude plugin install lesson-stage@lesson-stage
claude plugin list          # check that lesson-stage is installed and enabled
```

Update later with `claude plugin marketplace update lesson-stage` and
`claude plugin update lesson-stage@lesson-stage`.

### Copy the folder by hand

A skill is just the `skills/lesson-stage/` folder. Clone the repository once:

```bash
git clone https://github.com/kieetnvt/lesson-stage.git
```

then copy that folder to where your agent looks for skills:

| Agent | For you (every project) | For one project |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| OpenAI Codex | `~/.codex/skills/` | `.agents/skills/` |
| GitHub Copilot (VS Code, CLI) | `~/.copilot/skills/` | `.github/skills/` (also reads `.claude/skills/`, `.agents/skills/`) |
| Cursor | `~/.cursor/skills/` | `.cursor/skills/` or `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/skills/` |
| Other Agent Skills clients | see the client's docs | usually `.agents/skills/` |

For example, for Codex:

```bash
mkdir -p ~/.codex/skills && cp -R lesson-stage/skills/lesson-stage ~/.codex/skills/
```

Restart the agent after copying if it does not pick the skill up. Skill folders are a young convention
and tools still move them now and then; if a path above stops working, check your tool's skills docs.

### Claude apps (claude.ai, desktop)

Zip the skill folder and upload it where your Claude app manages skills (Settings → Capabilities →
Skills, if your plan and organisation allow custom skills):

```bash
cd lesson-stage/skills && zip -r lesson-stage.zip lesson-stage
```

### Agents without skill support

Point the agent at the instructions directly. They are self-contained:

> Read `path/to/lesson-stage/skills/lesson-stage/SKILL.md` and follow it to turn `slides.pdf` into an
> interactive course.

Or add one line to your project's `AGENTS.md`: *"To build interactive course sites, follow
`tools/lesson-stage/skills/lesson-stage/SKILL.md`."*

## Use it

### 1. Just describe the task (every agent)

You don't have to name the skill. Agents that support skills load it when a request fits:

> Turn `eda-course.pdf` and the `demo/` folder into an interactive course site, English and
> Vietnamese.

> Make an interactive explainer of how our checkout talks to the payment provider, with a lesson on
> retries and one on webhooks.

> I'm running a 2-hour workshop on Kafka consumer groups. Build the step-by-step lesson site from
> these notes.

### 2. Call it by name

When you want to be sure the skill is used, name it:

| Agent | How to call it |
|---|---|
| Claude Code (copied skill) | `/lesson-stage <request>` |
| Claude Code (plugin) | `/lesson-stage:lesson-stage <request>` (plugin skills are prefixed with the plugin name) |
| OpenAI Codex | `$lesson-stage <request>` |
| GitHub Copilot in VS Code | `/lesson-stage <request>` in chat |
| Cursor, Gemini CLI, others | "Use the lesson-stage skill to …" |
| Claude apps | attach your files and say "Use the lesson-stage skill to …" |

Not sure what is installed? `/skills` lists skills in Claude Code, Copilot and Gemini CLI.

Example:

```text
/lesson-stage Turn @slides/eda-course.pdf and @demo/ into an interactive course, English and Vietnamese
```

### What to include in your request

| Tell the agent | Why |
|---|---|
| The source: `@file.pdf`, `@docs/`, `@demo/`, pasted notes | Lessons, numbers and demo commands come from it |
| The audience and level | Sets the depth and the step tags (beginner vs advanced) |
| Languages, such as "English and Vietnamese" | Adds the language picker and translations |
| Where to put it, such as "in `./course/`" | Default is a new folder named after the course |
| Header facts: organisation, date, duration | Shown in the badge and footer |
| Extra pages: demos, cheatsheet, links | Each becomes a tab in the header |

### What happens

1. The agent reads all of the material and proposes modules → lessons → steps (it asks before
   building when the course is large).
2. It copies the template into the course folder and writes `course.js`.
3. It runs the validator and fixes errors and layout warnings.
4. It checks the page in a browser when it has one.
5. It tells you where `index.html` is. Open it straight from disk; no server needed.

### Follow-ups that work well

```text
add a lesson on retries with exponential backoff to module 5
translate the course into Japanese
bundle the course into one HTML file I can email
the "Fanout" step is too dense, split it into two steps
change the header badge to "Platform team · 12 Dec 2026"
```

## Write or edit a course by hand

A course is two files:

```text
my-course/
├── index.html   # the engine (copied from skills/lesson-stage/assets/template), don't edit for content
└── course.js    # everything about your course
```

Here is one complete lesson. It draws three boxes (browser → CDN edge → origin), shows three metric
cards, and has two steps: a cache **miss** (slow) and then a cache **hit** (fast). The comments say which
part of the page each key controls.

```js
// Helpers: N() makes a diagram node, pre() a code block, tbl() a table
const {N, pre, tbl} = LessonKit;
const L = {};   // all lessons, keyed by id (also the URL: #cache-basics)

L['cache-basics'] = {
  t: 'Why the second visit is fast',                  // lesson title
  d: 'Follow one image request through a CDN edge.',  // one-line description
  min: 6,                                             // "6 min" chip
  lv: 'Beginner',                                     // level chip

  // Diagram boxes on a 1000 × 560 canvas:
  //   N(x, y, label, small label, kind, width)
  n: {
    user:   N(90,  300, 'Browser',  'visitor',     'client', 130),
    edge:   N(380, 300, 'CDN edge', 'cache',       'api'),
    origin: N(650, 300, 'Origin',   'your server', 'api'),
  },

  M: ['Edge', 'Origin', 'User waits'],     // metric cards above the diagram
  learn: ['What a cache miss costs',       // "You'll learn" checklist
          'What a hit saves'],

  s: [                                     // the steps, shown one at a time
    {
      s: 'Miss',                           // label under the step dot
      g: 'PROBLEM',                        // PROBLEM IDEA FIX DEMO RECAP
      t: 'A cold cache misses',            // step title in the card
      e: [                                 // arrows: [from, to, label]
        ['user', 'edge', 'GET /logo.png'],
        ['edge', 'origin', 'miss'],
      ],
      f: [                        // moving dots: [from, to, colour, delay s]
        ['user', 'edge', 'req'],
        ['edge', 'origin', 'req', 1],
        ['origin', 'edge', 'res', 2],
        ['edge', 'user', 'res', 3],
      ],
      m: ['miss', '200 · 380 ms', '420 ms'],   // values for the metric cards
      // explanation in the step card (HTML)
      b: '<p>The edge has never seen the file, so it asks the origin.</p>',
    },
    {
      s: 'Hit',
      g: 'FIX',
      t: 'The next visitor gets a hit',
      // boxes and arrows carry over from the last step; only dots change
      f: [
        ['user', 'edge', 'req'],
        ['edge', 'user', 'res', 1, 'HIT'],   // 5th value: text on the dot
      ],
      m: ['hit', 'idle', '18 ms'],
      b: '<p>Served from the edge.</p>',
      // "Key idea" box
      k: 'Hits are fast for users and free for your servers.',
    },
  ],
};

// The course itself: header, language, module list
window.COURSE = {
  id: 'cdn',                               // prefix for saved progress
  title: 'CDN caching',                    // browser tab title
  brand: {text: 'CDN', mark: 'Caching'},   // header, 2nd word highlighted
  lang: 'en',
  langs: ['en'],
  modules: [
    // c = folder colour, ls = lesson ids in order
    {id: 'm1', t: 'Basics', c: '#e8a33a', ls: ['cache-basics']},
  ],
  lessons: L,
};
```

Dot colours: `req` orange (request), `res` green (response or ack), `evt` violet (event), `err` red
(failure: the dot stops part way and fades). Node kinds include `client`, `api`, `db`, `ext`,
`exchange`, `queue`, `log`, `consumer` and `dlq`; each has its own shape and colour.

Full reference: [course format](skills/lesson-stage/references/course-format.md) ·
[diagram layout](skills/lesson-stage/references/diagram-layout.md) ·
[design language](skills/lesson-stage/references/design-language.md).

Check it and package it:

```bash
node skills/lesson-stage/scripts/validate.mjs my-course/course.js   # errors + layout warnings
node skills/lesson-stage/scripts/bundle.mjs my-course               # → my-course/dist/my-course.html
```

The validator catches unknown nodes, mismatched metric counts and missing translations, and warns about
labels wider than their node, edge labels with no room, overlapping nodes and a banner covering a node.

## Repository layout

```text
.claude-plugin/              Claude Code plugin + marketplace manifests (for /plugin install)
skills/lesson-stage/
├── SKILL.md                 what the agent reads: workflow, lesson planning, quality bar
├── references/              course format, diagram layout, design language
├── assets/template/         engine (index.html) + starter course.js
└── scripts/                 validate.mjs, bundle.mjs
examples/eda-rabbitmq/       full example course (course.js + bundled index.html)
docs/                        screenshots
```

To rebuild the example after changing the engine:

```bash
node skills/lesson-stage/scripts/bundle.mjs examples/eda-rabbitmq examples/eda-rabbitmq/index.html
```

## Credits

The visual language is inspired by the interactive "System Design" course at
[designed-to-scale.vercel.app](https://designed-to-scale.vercel.app/). lesson-stage reimplements the look
with its own engine, diagrams and content and does not include code, illustrations or text from that
site.

## License

[MIT](LICENSE)

---

## Tiếng Việt

**lesson-stage** là một [Agent Skill](https://agentskills.io/) biến slide, tài liệu hay ghi chú training
thành **website khoá học tương tác từng bước**. Trang có danh sách bài học, sơ đồ động thể hiện request
và message chạy giữa các thành phần, và thẻ giải thích cho từng bước. Giao diện nền giấy, font
monospace, viền mực và bóng đổ lệch.

Skill dùng được với mọi agent đọc định dạng mở `SKILL.md`: **Claude Code, OpenAI Codex, GitHub Copilot
(VS Code), Cursor, Gemini CLI** và các agent khác. Phần hướng dẫn là Markdown thuần, engine là HTML và
JavaScript thuần, script chỉ cần Node.js, nên không phụ thuộc nhà cung cấp nào.

![Khoá học ở chế độ tiếng Việt](docs/preview-vi.png)

**Cài đặt**

Cách nhanh nhất, dùng cho mọi agent (CLI [`skills`](https://github.com/vercel-labs/skills) tự chép vào
đúng thư mục của các agent có trên máy):

```bash
npx skills add kieetnvt/lesson-stage        # cho dự án hiện tại
npx skills add kieetnvt/lesson-stage -g     # cho mọi dự án của bạn
```

Claude Code còn có thể cài dạng plugin, gõ trong Claude Code ở terminal:

```text
/plugin marketplace add kieetnvt/lesson-stage
/plugin install lesson-stage@lesson-stage
```

Nếu gặp lỗi "`/plugin` isn't available in this environment" (ví dụ trong extension VS Code hoặc
JetBrains), chạy hai bước đó bằng lệnh shell trong terminal, rồi mở lại phiên Claude trong extension:

```bash
claude plugin marketplace add kieetnvt/lesson-stage
claude plugin install lesson-stage@lesson-stage
claude plugin list          # kiểm tra lesson-stage đã được cài và bật
```

Hoặc tự chép thư mục `skills/lesson-stage/` vào nơi agent tìm skill:

| Agent | Dùng chung mọi dự án | Chỉ một dự án |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| OpenAI Codex | `~/.codex/skills/` | `.agents/skills/` |
| GitHub Copilot | `~/.copilot/skills/` | `.github/skills/` |
| Cursor | `~/.cursor/skills/` | `.cursor/skills/` hoặc `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/skills/` |

Agent chưa hỗ trợ skill: bảo agent đọc `skills/lesson-stage/SKILL.md` và làm theo, hoặc thêm một dòng
trỏ tới file đó vào `AGENTS.md` của dự án.

**Cách dùng**

1. **Chỉ cần mô tả việc cần làm**, không cần gọi tên skill. Ví dụ: *"Làm trang giải thích tương tác cách
   hệ thống checkout gọi payment provider, có một bài về retry và một bài về webhook."* Agent tự nạp
   skill khi yêu cầu phù hợp.

2. **Gọi đích danh** khi muốn chắc chắn skill được dùng:

   | Agent | Cách gọi |
   |---|---|
   | Claude Code (chép thư mục) | `/lesson-stage <yêu cầu>` |
   | Claude Code (cài plugin) | `/lesson-stage:lesson-stage <yêu cầu>` |
   | OpenAI Codex | `$lesson-stage <yêu cầu>` |
   | GitHub Copilot trong VS Code | `/lesson-stage <yêu cầu>` |
   | Cursor, Gemini CLI, agent khác, app Claude | *"Dùng skill lesson-stage để …"* |

   Ví dụ:

   ```text
   /lesson-stage Biến @slides/course.pdf và @demo/ thành trang khoá học tương tác, có tiếng Anh và tiếng Việt
   ```

Nên nói rõ trong yêu cầu: tài liệu nguồn (`@file.pdf`, `@demo/`), đối tượng và trình độ người học, các
ngôn ngữ cần có, thư mục lưu kết quả, thông tin cho header (tên đơn vị, ngày, thời lượng) và các trang
phụ (demo, tra cứu nhanh).

Agent sẽ đọc toàn bộ tài liệu, đề xuất dàn ý module → bài → bước, tạo thư mục khoá học, viết
`course.js`, chạy validator, kiểm tra trên trình duyệt nếu có, rồi báo đường dẫn file.

Một số yêu cầu tiếp theo hay dùng:

```text
thêm bài về retry với exponential backoff vào module 5
dịch khoá học sang tiếng Nhật
gộp khoá học thành một file HTML để gửi email
bước "Fanout" dài quá, tách thành hai bước
```

Mỗi khoá học gồm hai file: `index.html` (engine, không cần sửa) và `course.js` (toàn bộ nội dung). Mở
`index.html` trực tiếp bằng trình duyệt là chạy được, không cần server. Ví dụ đầy đủ nằm trong
`examples/eda-rabbitmq/`.
