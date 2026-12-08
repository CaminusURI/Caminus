import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const executar = promisify(execFile);
const cli = fileURLToPath(new URL('../build/montar-produto.ts', import.meta.url));

test('monta a revisão configurada fora do checkout e protege um estágio ocupado', async t => {
  const raiz = await mkdtemp(join(tmpdir(), 'caminus-entrega-'));
  t.after(() => rm(raiz, { recursive: true, force: true }));
  const estagio = join(raiz, 'produto');
  await mkdir(estagio);
  const montar = () => executar(process.execPath, [cli, 'produto'], { cwd: raiz });
  await writeFile(join(estagio, 'anterior'), 'preservar');
  await assert.rejects(montar);
  assert.deepEqual(await readdir(estagio), ['anterior']);
  assert.equal(await readFile(join(estagio, 'anterior'), 'utf8'), 'preservar');
  await rm(join(estagio, 'anterior'));
  await montar();
  const arquivo = await readFile(join(estagio, '404.html'), 'utf8');
  assert.ok(arquivo.includes('<template data-modelo>'));
  assert.doesNotMatch(arquivo, /[\r\n\t]/);
  assert.deepEqual(await readFile(join(estagio, 'index.html')),
    await readFile(new URL('../produto/src/index.html', import.meta.url)));
});
