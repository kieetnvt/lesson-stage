#!/usr/bin/env node
// Inline course.js into the engine to get one self-contained HTML file (easy to email, host or open offline).
// Usage: node bundle.mjs <course.js | course-folder> [out.html]
//   Engine: the index.html next to course.js when it still loads course.js, otherwise the skill's
//   assets/template/index.html. Default output: <course-folder>/dist/<folder-name>.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = process.argv[2];
if (!arg) { console.error('usage: node bundle.mjs <course.js | course-folder> [out.html]'); process.exit(2); }
const coursePath = fs.statSync(arg).isDirectory() ? path.join(arg, 'course.js') : arg;
const dir = path.dirname(path.resolve(coursePath));
const tag = '<script src="course.js"></script>';
const local = path.join(dir, 'index.html');
const template = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'template', 'index.html');
const enginePath = fs.existsSync(local) && fs.readFileSync(local, 'utf8').includes(tag) ? local : template;
const html = fs.readFileSync(enginePath, 'utf8');
if (!html.includes(tag)) { console.error(`${enginePath} must contain ${tag}`); process.exit(1); }
const course = fs.readFileSync(coursePath, 'utf8').replace(/<\/script/gi, '<\\/script');
const out = process.argv[3] || path.join(dir, 'dist', path.basename(dir) + '.html');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, html.replace(tag, () => '<script>\n' + course + '\n</script>'));
console.log(`✔ wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB) using engine ${path.relative(process.cwd(), enginePath)}`);
