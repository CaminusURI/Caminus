import { watch } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('.', import.meta.url));
const sources = new Set(['404.model.html', 'noscript.html', 'visual.scss', 'previa.ts', 'tsconfig.json', 'compilar.mjs']);
function build() {
  const result = spawnSync(process.execPath, ['compilar.mjs'], { cwd: directory, stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  if (result.status === 0) console.log('Prévias recompiladas.');
}

let timer;
function agendar() {
  clearTimeout(timer);
  timer = setTimeout(build, 160);
}
watch(directory, (_event, name) => {
  if (!name || sources.has(name)) agendar();
});
watch(new URL('../../produto/src/idiomas/', import.meta.url), (_event, name) => {
  if (!name || name === 'catalogo.json') agendar();
});
build();
