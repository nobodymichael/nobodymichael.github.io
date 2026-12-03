/* Kontrola statyczna — bez dodatkowych zależności npm. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
const root = fileURLToPath(new URL('../', import.meta.url));
const pages = ['index.html', 'pulse/index.html', 'qrgen/index.html', 'exif/index.html',
  'label-studio/index.html', 'pulse/kalkulatory/index.html', 'tools/grafik/index.html',
  'tools/lab/index.html', 'tools/paper/index.html', 'tools/trail/index.html', 'tools/verify/index.html', 'tools/pixel/index.html', 'tools/match/index.html', 'tools/cipher/index.html', 'pulse/alloy/index.html'];
const errors = [];
let references = 0, scripts = 0;
for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  // Sprawdzamy zasoby, nie odnośniki do zewnętrznych aplikacji.
  for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    const url = new URL(match[1], 'https://nobodymichael.github.io/' + page);
    if (url.hostname !== 'nobodymichael.github.io' || !/\.(css|js|mjs|png|svg|ico|webmanifest|webp)$/.test(url.pathname)) continue;
    references++;
    if (!existsSync(join(root, url.pathname.slice(1)))) errors.push(page + ': brak ' + url.pathname);
  }
}
function checkScripts(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) checkScripts(path);
    else if (item.name.endsWith('.js')) {
      scripts++;
      try { new Script(readFileSync(path, 'utf8'), { filename: relative(root, path) }); }
      catch (error) { errors.push(error.message + ' — ' + relative(root, path)); }
    }
  }
}
checkScripts(join(root, 'assets/modules'));
checkScripts(join(root, 'assets/shared'));
checkScripts(join(root, 'assets/lab'));
console.log('Sprawdzone zasoby:', references, '| Skrypty:', scripts);
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Kontrola statyczna zakończona pomyślnie.');
