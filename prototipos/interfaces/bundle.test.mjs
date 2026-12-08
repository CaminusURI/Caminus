import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse, serializeOuter } from 'parse5';

const ler = nome => readFileSync(new URL(nome, import.meta.url), 'utf8');
const html = ler('../../dist/produto/404.html');
const perfil = JSON.parse(ler('../../config/caminus.json'));
const atributo = (no, nome) => no.attrs?.find(a => a.name === nome)?.value;
function elementos(no) {
  return [no, ...(no.content?.childNodes ?? no.childNodes ?? []).flatMap(elementos)];
}
function unico(lista, predicado) {
  const encontrados = lista.filter(predicado);
  assert.equal(encontrados.length, 1);
  return encontrados[0];
}

test('o bundle tem um documento, um modelo e recursos inline, com o marcador no prefixo', () => {
  const nos = elementos(parse(html, { scriptingEnabled: false }));
  for (const tag of ['html', 'head', 'body', 'template', 'noscript', 'style', 'script']) {
    unico(nos, no => no.tagName === tag);
  }
  assert.ok(Buffer.from(html).subarray(0, 1024).includes(Buffer.from(perfil.resolvedor.marcador404)));
  const ids = nos.map(no => atributo(no, 'id')).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.includes('scenario'), false);
  for (const no of nos) {
    assert.equal(atributo(no, 'src'), undefined);
    const href = atributo(no, 'href');
    if (href !== undefined) assert.ok(href === 'data:,' || href.startsWith('#'));
  }
});

test('incorpora no documento os avisos do leitor zlib', () => {
  for (const aviso of ['../../produto/node_modules/pako/LICENSE', '../../produto/licencas/pako-zlib.txt']) {
    assert.ok(html.includes(ler(aviso).trim().replace(/\r\n/g, '\n')));
  }
});

test('preserva os textos e controles nativos do NOSCRIPT editável e as duas artes aprovadas', () => {
  const nos = elementos(parse(html, { scriptingEnabled: false }));
  const ns = elementos(unico(nos, no => no.tagName === 'noscript'));
  const original = elementos(parse(ler('noscript.html')));
  const originalNs = elementos(unico(original, no => atributo(no, 'data-interface') === 'noscript'));
  for (const tag of ['h1', 'p', 'details']) {
    const conteudo = lista => lista.filter(no => no.tagName === tag).map(serializeOuter);
    assert.deepEqual(conteudo(ns), conteudo(originalNs));
  }
  for (const [arquivo, cena] of [['404.model.html', 'erro'], ['processamento.html', 'processamento']]) {
    const modelo = elementos(parse(ler(arquivo)));
    const matriz = unico(modelo, no => atributo(no, 'class') === 'matrix');
    const final = unico(nos, no => atributo(no, 'class') === 'matrix' && atributo(no, 'data-cena') === cena);
    const pontos = no => no.childNodes.filter(filho => filho.tagName === 'i').map(filho => filho.attrs);
    assert.deepEqual(pontos(final), pontos(matriz));
  }
});
