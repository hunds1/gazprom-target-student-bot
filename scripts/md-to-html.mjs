// Простой конвертер Markdown → HTML для последующего сохранения в Word.
// Использование: node scripts/md-to-html.mjs <вход.md> <выход.html>
import { readFileSync, writeFileSync } from 'node:fs';

const [, , inPath, outPath] = process.argv;
if (!inPath || !outPath) {
  console.error('Usage: node scripts/md-to-html.mjs <input.md> <output.html>');
  process.exit(1);
}

const md = readFileSync(inPath, 'utf8');

const escapeHtml = (s) =>
  s.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');

const inline = (text) => {
  let t = escapeHtml(text);
  t = t.replace(/`([^`]+)`/g, (_m, c) => `<code>${c}</code>`);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return t;
};

const lines = md.split(/\r?\n/);
const out = [];
let i = 0;

const parseRow = (r) =>
  r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

while (i < lines.length) {
  const line = lines[i];

  // Блок кода ```
  if (/^```/.test(line)) {
    const buf = [];
    i++;
    while (i < lines.length && !/^```/.test(lines[i])) {
      buf.push(lines[i]);
      i++;
    }
    i++; // закрывающий ```
    out.push(`<pre><code>${escapeHtml(buf.join('\n'))}</code></pre>`);
    continue;
  }

  // Заголовки
  const h = line.match(/^(#{1,6})\s+(.*)$/);
  if (h) {
    const lvl = h[1].length;
    out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`);
    i++;
    continue;
  }

  // Горизонтальная линия
  if (/^\s*---+\s*$/.test(line)) {
    out.push('<hr/>');
    i++;
    continue;
  }

  // Цитата
  if (/^\s*>\s?/.test(line)) {
    const buf = [];
    while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
      buf.push(lines[i].replace(/^\s*>\s?/, ''));
      i++;
    }
    out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
    continue;
  }

  // Таблица
  if (
    /^\s*\|.*\|\s*$/.test(line) &&
    i + 1 < lines.length &&
    /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) &&
    lines[i + 1].includes('-')
  ) {
    const header = parseRow(line);
    i += 2;
    const rows = [];
    while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
      rows.push(parseRow(lines[i]));
      i++;
    }
    let t =
      '<table><thead><tr>' +
      header.map((c) => `<th>${inline(c)}</th>`).join('') +
      '</tr></thead><tbody>';
    for (const r of rows) {
      t += '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>';
    }
    t += '</tbody></table>';
    out.push(t);
    continue;
  }

  // Маркированный список
  if (/^\s*[-*]\s+/.test(line)) {
    const buf = [];
    while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
      buf.push(lines[i].replace(/^\s*[-*]\s+/, ''));
      i++;
    }
    out.push('<ul>' + buf.map((b) => `<li>${inline(b)}</li>`).join('') + '</ul>');
    continue;
  }

  // Нумерованный список
  if (/^\s*\d+\.\s+/.test(line)) {
    const buf = [];
    while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
      buf.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
      i++;
    }
    out.push('<ol>' + buf.map((b) => `<li>${inline(b)}</li>`).join('') + '</ol>');
    continue;
  }

  // Пустая строка
  if (/^\s*$/.test(line)) {
    i++;
    continue;
  }

  // Абзац
  const buf = [line];
  i++;
  while (
    i < lines.length &&
    !/^\s*$/.test(lines[i]) &&
    !/^(#{1,6}\s|```|\s*[-*]\s|\s*\d+\.\s|\s*>|\s*\|)/.test(lines[i]) &&
    !/^\s*---+\s*$/.test(lines[i])
  ) {
    buf.push(lines[i]);
    i++;
  }
  out.push(`<p>${inline(buf.join(' '))}</p>`);
}

const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>${escapeHtml(outPath)}</title>
<style>
  body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.4; }
  h1 { font-size: 18pt; }
  h2 { font-size: 15pt; }
  h3 { font-size: 13pt; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #000; padding: 4px 6px; font-size: 11pt; vertical-align: top; }
  th { background: #eeeeee; }
  code { font-family: Consolas, monospace; background: #f2f2f2; }
  pre { background: #f2f2f2; padding: 8px; font-family: Consolas, monospace; font-size: 10pt; }
  blockquote { border-left: 3px solid #999999; margin-left: 0; padding-left: 10px; color: #444444; }
</style>
</head>
<body>
${out.join('\n')}
</body>
</html>
`;

writeFileSync(outPath, html, 'utf8');
console.log(`OK: ${inPath} -> ${outPath}`);
