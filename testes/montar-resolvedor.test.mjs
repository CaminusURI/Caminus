import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { montarResolvedorNoEstagio } from '../build/montar-resolvedor.ts';
import { resolverRotaLiteral } from '../produto/src/resolver-rota.ts';

const perfil = JSON.parse(await readFile(new URL('../config/caminus.json', import.meta.url), 'utf8'));
const destino = 'https://example.org/guia?x=1&x=2#fim';

test('monta a partir de outro cwd e resolve o destino com um GET ao shard em disco', async t => {
  const raiz = await mkdtemp(join(tmpdir(), 'caminus-montagem-'));
  t.after(() => rm(raiz, { recursive: true, force: true }));
  const relativo = 'estágio privado';
  const estagio = join(raiz, relativo);
  await mkdir(estagio);
  const anterior = process.cwd();
  try {
    process.chdir(raiz);
    assert.equal(await montarResolvedorNoEstagio(relativo, [['~A', destino]]), 1);
  } finally {
    process.chdir(anterior);
  }
  const html = await readFile(join(estagio, '404.html'));
  assert.ok(html.subarray(0, 1024).includes(Buffer.from(perfil.resolvedor.marcador404)));
  const caminho = '/_s/p1/0/0.json';
  const corpo = await readFile(join(estagio, caminho.slice(1)));
  const pedidos = [];
  const servidor = createServer((req, res) => {
    pedidos.push([req.method, req.url]);
    if (req.url === caminho) res.writeHead(200, { 'Content-Type': 'application/octet-stream' }).end(corpo);
    else res.writeHead(404).end(html);
  });
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  t.after(() => new Promise(resolve => {
    servidor.close(resolve);
    servidor.closeAllConnections();
  }));
  const origem = 'http://127.0.0.1:' + servidor.address().port;
  assert.deepEqual(await resolverRotaLiteral('/~A', origem, new AbortController().signal, perfil),
    { estado: 'destino', destino });
  assert.deepEqual(pedidos, [['GET', caminho]]);
});

test('propaga falhas da compilação e do banco, preservando os arquivos preexistentes', async t => {
  const raiz = await mkdtemp(join(tmpdir(), 'caminus-falha-'));
  t.after(() => rm(raiz, { recursive: true, force: true }));
  const protegido = join(raiz, 'protegido');
  await mkdir(protegido);
  await writeFile(join(protegido, '404.html'), 'anterior');
  await assert.rejects(montarResolvedorNoEstagio(protegido, [['~A', destino]]), /EEXIST/);
  assert.deepEqual(await readdir(protegido), ['404.html']);
  assert.equal(await readFile(join(protegido, '404.html'), 'utf8'), 'anterior');

  const incompleto = join(raiz, 'incompleto');
  await mkdir(incompleto);
  await assert.rejects(montarResolvedorNoEstagio(incompleto, [['~A', destino], ['~B', destino]]),
    /Destino repetido/);
  assert.deepEqual(await readdir(incompleto), ['404.html']);
});
