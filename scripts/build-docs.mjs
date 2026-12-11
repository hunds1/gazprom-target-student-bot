// Запускает конвертацию обоих документов из Markdown в HTML.
// Использование: node scripts/build-docs.mjs
// (Пути заданы внутри, чтобы избежать проблем с кодировкой кириллицы в аргументах.)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const converter = join(here, 'md-to-html.mjs');

const pairs = [
  ['docs/02-отчет-практика-чат-бот.md', 'docs/02-отчет-практика-чат-бот.html'],
  ['docs/03-руководство-заказчика.md', 'docs/03-руководство-заказчика.html'],
];

for (const [md, html] of pairs) {
  execFileSync(process.execPath, [converter, join(root, md), join(root, html)], {
    stdio: 'inherit',
  });
}
