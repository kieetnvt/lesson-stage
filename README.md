# lesson-stage

A Claude skill that turns slides, docs or training notes into an **interactive, step-by-step course
website**: a course tree, a live diagram where requests and messages travel between nodes, and a step
card that explains each moment. Warm paper, monospace type, ink outlines with small pop shadows.

![Lesson view: course tree, animated diagram stage and step card](docs/preview-light.png)

<p>
  <img src="docs/preview-dark.png" alt="Dark theme" width="68%">
  <img src="docs/preview-mobile.png" alt="Phone layout" width="24%">
</p>

<img src="docs/preview-language.png" alt="Language picker with 22 languages in two columns" width="68%">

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

The skill tells Claude how to plan lessons from your material (problem → idea → fix → recap), how to lay
out diagrams so labels never collide, and how to check the result with a validator.

## Install

### Claude Code (plugin marketplace)

```text
/plugin marketplace add YOUR_GITHUB_USER/lesson-stage
/plugin install lesson-stage@lesson-stage
```

Restart Claude Code if the skill does not show up in `/skills` right away.

### Claude Code (copy the skill)

```bash
git clone https://github.com/YOUR_GITHUB_USER/lesson-stage.git
# for you, in every project
cp -R lesson-stage/skills/lesson-stage ~/.claude/skills/
# or only for one project
mkdir -p .claude/skills && cp -R lesson-stage/skills/lesson-stage .claude/skills/
```

### Claude apps (claude.ai, desktop)

Zip the skill folder and upload it where your Claude app manages skills (Settings → Capabilities →
Skills, if your plan and organisation allow custom skills):

```bash
cd lesson-stage/skills && zip -r lesson-stage.zip lesson-stage
```

**Requirements**: Node.js 18 or newer to run the validator and bundler. The course itself needs only a
browser (it loads JetBrains Mono from Google Fonts and falls back to the system monospace font offline).

## Use it

There are three ways to start the skill. All of them run the same workflow.

### 1. Call it by name (Claude Code)

Type the skill as a slash command, followed by what you want:

```text
/lesson-stage Turn @slides/eda-course.pdf and @demo/ into an interactive course, English and Vietnamese
```

The command name depends on how you installed it:

| Installed with | Command |
|---|---|
| copy to `~/.claude/skills/` or `.claude/skills/` | `/lesson-stage` |
| `/plugin install` | `/lesson-stage:lesson-stage` (plugin skills are prefixed with the plugin name) |

Type `/lesson` and pick it from the autocomplete list if you are not sure which one you have. Running
`/skills` lists every installed skill.

### 2. Just describe the task (Claude Code and Claude apps)

You don't have to name the skill. Claude loads it on its own when a request fits, for example:

> Turn `eda-course.pdf` and the `demo/` folder into an interactive course site, English and
> Vietnamese.

> Make an interactive explainer of how our checkout talks to the payment provider, with a lesson on
> retries and one on webhooks.

> I'm running a 2-hour workshop on Kafka consumer groups. Build the step-by-step lesson site from
> these notes.

### 3. Name it in the Claude apps

In claude.ai or the desktop app (after uploading the zip), attach your files and say
"Use the lesson-stage skill to …".

### What to include in your request

| Tell Claude | Why |
|---|---|
| The source: `@file.pdf`, `@docs/`, `@demo/`, pasted notes | Lessons, numbers and demo commands come from it |
| The audience and level | Sets the depth and the step tags (beginner vs advanced) |
| Languages, such as "English and Vietnamese" | Adds the language picker and translations |
| Where to put it, such as "in `./course/`" | Default is a new folder named after the course |
| Header facts: organisation, date, duration | Shown in the badge and footer |
| Extra pages: demos, cheatsheet, links | Each becomes a tab in the header |

### What happens

1. Claude reads all of the material and proposes modules → lessons → steps (it asks before building
   when the course is large).
2. It copies the template into the course folder and writes `course.js`.
3. It runs the validator and fixes errors and layout warnings.
4. It checks the page in a browser when one is available.
5. It tells you where `index.html` is. Open it straight from disk; no server needed.

### Follow-ups that work well

```text
/lesson-stage add a lesson on retries with exponential backoff to module 5
/lesson-stage translate the course into Japanese
/lesson-stage bundle the course into one HTML file I can email
/lesson-stage the "Fanout" step is too dense, split it into two steps
/lesson-stage change the header badge to "Platform team · 12 Dec 2026"
```

## Write or edit a course by hand

A course is two files:

```text
my-course/
├── index.html   # the engine (copied from skills/lesson-stage/assets/template), don't edit for content
└── course.js    # everything about your course
```

A lesson in `course.js`:

```js
const {N,pre,tbl}=LessonKit;
const L={};
L['cache-basics']={t:'Why the second visit is fast', d:'Follow one image request through a CDN edge.',
 min:6, lv:'Beginner',
 n:{user:N(90,300,'Browser','visitor','client',130), edge:N(380,300,'CDN edge','cache','api'),
    origin:N(650,300,'Origin','your server','api')},
 M:['Edge','Origin','User waits'],
 learn:['What a cache miss costs','What a hit saves'],
 s:[
  {s:'Miss', g:'PROBLEM', t:'A cold cache misses', e:[['user','edge','GET /logo.png'],['edge','origin','miss']],
   f:[['user','edge','req'],['edge','origin','req',1],['origin','edge','res',2],['edge','user','res',3]],
   m:['miss','200 · 380 ms','420 ms'], b:'<p>The edge has never seen the file, so it asks the origin.</p>'},
  {s:'Hit', g:'FIX', t:'The next visitor gets a hit', f:[['user','edge','req'],['edge','user','res',1,'HIT']],
   m:['hit','idle','18 ms'], b:'<p>Served from the edge.</p>', k:'Hits are fast for users and free for your servers.'}
 ]};
window.COURSE={id:'cdn', title:'CDN caching', brand:{text:'CDN',mark:'Caching'}, lang:'en', langs:['en'],
 modules:[{id:'m1', t:'Basics', c:'#e8a33a', ls:['cache-basics']}], lessons:L};
```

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
.claude-plugin/              plugin + marketplace manifests (for /plugin install)
skills/lesson-stage/
├── SKILL.md                 what Claude reads: workflow, lesson planning, quality bar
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

**lesson-stage** là một skill cho Claude, biến slide, tài liệu hay ghi chú training thành **website khoá
học tương tác từng bước**. Trang có danh sách bài học, sơ đồ động thể hiện request và message chạy giữa
các thành phần, và thẻ giải thích cho từng bước. Giao diện nền giấy, font monospace, viền mực và bóng đổ
lệch.

**Cài đặt trong Claude Code**

```text
/plugin marketplace add YOUR_GITHUB_USER/lesson-stage
/plugin install lesson-stage@lesson-stage
```

Hoặc chép thư mục skill vào máy:

```bash
git clone https://github.com/YOUR_GITHUB_USER/lesson-stage.git
cp -R lesson-stage/skills/lesson-stage ~/.claude/skills/
```

**Cách dùng**

1. **Gọi trực tiếp bằng lệnh slash** trong Claude Code, kèm yêu cầu:

   ```text
   /lesson-stage Biến @slides/course.pdf và @demo/ thành trang khoá học tương tác, có tiếng Anh và tiếng Việt
   ```

   Nếu cài bằng `/plugin install` thì lệnh là `/lesson-stage:lesson-stage`, vì skill của plugin có tiền
   tố là tên plugin. Gõ `/lesson` rồi chọn trong danh sách gợi ý nếu không chắc; `/skills` liệt kê mọi
   skill đã cài.

2. **Chỉ cần mô tả việc cần làm**, không cần gọi tên skill. Ví dụ: *"Làm trang giải thích tương tác cách
   hệ thống checkout gọi payment provider, có một bài về retry và một bài về webhook."* Claude tự nạp
   skill khi yêu cầu phù hợp.

3. **Trong app Claude** (claude.ai, desktop) sau khi upload file zip: đính kèm tài liệu và nói *"Dùng
   skill lesson-stage để …"*.

Nên nói rõ trong yêu cầu: tài liệu nguồn (`@file.pdf`, `@demo/`), đối tượng và trình độ người học, các
ngôn ngữ cần có, thư mục lưu kết quả, thông tin cho header (tên đơn vị, ngày, thời lượng) và các trang
phụ (demo, tra cứu nhanh).

Claude sẽ đọc toàn bộ tài liệu, đề xuất dàn ý module → bài → bước, tạo thư mục khoá học, viết
`course.js`, chạy validator, kiểm tra trên trình duyệt nếu có, rồi báo đường dẫn file.

Một số lệnh tiếp theo hay dùng:

```text
/lesson-stage thêm bài về retry với exponential backoff vào module 5
/lesson-stage dịch khoá học sang tiếng Nhật
/lesson-stage gộp khoá học thành một file HTML để gửi email
/lesson-stage bước "Fanout" dài quá, tách thành hai bước
```

Mỗi khoá học gồm hai file: `index.html` (engine, không cần sửa) và `course.js` (toàn bộ nội dung). Mở
`index.html` trực tiếp bằng trình duyệt là chạy được, không cần server. Ví dụ đầy đủ nằm trong
`examples/eda-rabbitmq/`.
