import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import estrutura from '../config/estrutura.json' with { type: 'json' };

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

test('empacota somente a árvore montada e preserva um pacote anterior', async t => {
  const raiz = await mkdtemp(join(tmpdir(), 'caminus-release-'));
  t.after(() => rm(raiz, { recursive: true, force: true }));
  const estagio = join(raiz, 'estágio');
  const extraido = join(raiz, 'extraído');
  await Promise.all([mkdir(estagio), mkdir(extraido)]);
  const pacote = 'produto final.tar.gz';
  const empacotar = () => executar(process.execPath, [cli, '--pacote', pacote], { cwd: raiz });
  await executar(process.execPath, [cli, estagio], { cwd: raiz });
  await empacotar();
  await executar('tar', ['-xzf', pacote, '-C', extraido], { cwd: raiz });

  const caminhos = async dir => (await readdir(dir, { recursive: true })).sort();
  assert.deepEqual(await caminhos(extraido), await caminhos(estagio));
  async function comparar(pasta) {
    for (const item of await readdir(join(estagio, pasta), { withFileTypes: true })) {
      const relativo = join(pasta, item.name);
      if (item.isDirectory()) await comparar(relativo);
      else assert.deepEqual(await readFile(join(extraido, relativo)), await readFile(join(estagio, relativo)), relativo);
    }
  }
  await comparar('');
  assert.ok(!(await readdir(extraido)).includes(estrutura.site.montagem), 'Recursos institucionais no pacote');
  assert.deepEqual(await readFile(join(extraido, 'index.html')),
    await readFile(new URL('../produto/src/index.html', import.meta.url)), 'O pacote deve conter o índice mínimo');
  const anterior = await readFile(join(raiz, pacote));
  await assert.rejects(empacotar);
  assert.deepEqual(await readFile(join(raiz, pacote)), anterior);
  assert.deepEqual((await readdir(raiz)).sort(), ['estágio', 'extraído', pacote]);
});
