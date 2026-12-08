import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, serializeOuter } from 'parse5';
import * as sass from 'sass';
import { buildSync } from 'esbuild';
import ts from 'typescript';
import { prepararModelo } from './modelo-produto.mjs';
import { validarArvorePublica, validarNamespaces } from '../../build/blindagem.ts';

const local = name => new URL(name, import.meta.url);
const read = name => readFile(local(name), 'utf8');
const attr = (node, name) => node.attrs?.find(attribute => attribute.name === name)?.value;
const argumentos = process.argv.slice(2);
const [modo, opcao, estagio] = argumentos;
const produto = modo === '--produto';
if (produto) validarNamespaces();
const previa = argumentos.length === 0;
const produtoPadrao = produto && argumentos.length === 1;
const produtoNoEstagio = produto && opcao === '--estagio' && argumentos.length === 3 &&
  estagio.length > 0 && !estagio.startsWith('-');
if (!previa && !produtoPadrao && !produtoNoEstagio) {
  throw new Error('Uso: node compilar.mjs [--produto [--estagio <diretório>]]');
}
const entrada = local(produto ? '../../produto/src/pagina.ts' : 'previa.ts');

function elements(node) {
  return (node.childNodes ?? []).flatMap(child => [child, ...elements(child)]);
}

function unique(nodes, description) {
  if (nodes.length !== 1) throw new Error('Esperado um único elemento: ' + description);
  return nodes[0];
}

function source(name, html, page) {
  const doc = parse(html, { onParseError(error) {
    throw new Error(name + ':' + error.startLine + ' ' + error.code);
  } });
  const nodes = elements(doc);
  const fragment = unique(nodes.filter(node => attr(node, 'data-interface') === page), name);
  if (fragment.parentNode.tagName !== 'body') throw new Error('Fragmento fora do corpo em ' + name);
  const contents = elements(fragment);
  const forbidden = ['html', 'head', 'body', 'meta', 'title', 'base', 'link', 'style', 'script', 'noscript'];
  if (contents.some(node => forbidden.includes(node.tagName) || node.tagName === 'template')) {
    throw new Error('Elemento de documento ou recurso dentro do fragmento em ' + name);
  }
  unique(contents.filter(node => node.tagName === 'main'), name + ' main');
  return fragment;
}

const configPath = fileURLToPath(local('tsconfig.json'));
const config = ts.readConfigFile(configPath, ts.sys.readFile);
const options = ts.parseJsonConfigFileContent(config.config, ts.sys, fileURLToPath(local('.')));
const program = ts.createProgram([fileURLToPath(entrada)], { ...options.options, allowImportingTsExtensions: true });
const diagnostics = [config.error, ...options.errors, ...ts.getPreEmitDiagnostics(program)].filter(Boolean);
if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCanonicalFileName: path => path, getCurrentDirectory: ts.sys.getCurrentDirectory, getNewLine: () => '\n'
}));

const [modelHtml, noScriptHtml] = await Promise.all([
  read('404.model.html'), read('noscript.html')
]);
const model = source('404.model.html', modelHtml, 'erro');
const fallback = source('noscript.html', noScriptHtml, 'noscript');
let marcador = '';
if (produto) {
  const processamento = source('processamento.html', await read('processamento.html'), 'processamento');
  prepararModelo(model, processamento, elements);
  for (const no of [...elements(model), ...elements(fallback)]) {
    if (['art', 'landscape', 'matrix', 'sign', 'progress'].includes(attr(no, 'class'))) {
      no.childNodes = no.childNodes.filter(filho => filho.nodeName !== '#text' || filho.value.trim());
    }
  }
  marcador = JSON.parse(await read('../../config/caminus.json')).resolvedor.marcador404;
  if (!/^<meta name="[a-z0-9-]+" content="[a-zA-Z0-9_.:-]+">$/.test(marcador)) {
    throw new Error('Marcador da 404 inválido.');
  }
}
const ids = new Set();
for (const node of [model, fallback].flatMap(fragment => [fragment, ...elements(fragment)])) {
  const id = attr(node, 'id');
  if (id && ids.has(id)) throw new Error('ID duplicado no bundle: ' + id);
  if (id) ids.add(id);
  if (produto && node.attrs?.some(a => /^(?:src|srcset|style|on.*)$/i.test(a.name) ||
      (a.name === 'href' && !a.value.startsWith('#')))) throw new Error('Recurso externo ou ativo no fragmento.');
}
const scss = produto ? '../../produto/src/pagina.scss' : 'visual.scss';
const css = sass.compile(fileURLToPath(local(scss)), { style: 'compressed', charset: false }).css;
if (produto && /@import\b|url\(\s*["']?(?!data:)[^\s"')]/i.test(css)) throw new Error('Recurso CSS externo.');
const avisosPako = produto ? await Promise.all([
  read('../../produto/node_modules/pako/LICENSE'), read('../../produto/licencas/pako-zlib.txt'),
]) : [];
const js = buildSync({
  entryPoints: [fileURLToPath(entrada)], bundle: true, write: false,
  format: 'iife', target: 'es2023', minify: true, legalComments: 'none'
}).outputFiles[0].text;
if (/<\/style/i.test(css) || /<\/script/i.test(js)) throw new Error('Fechamento HTML em recurso inline');
const licencas = avisosPako.map(texto => texto.trim().replace(/\s+/gu, ' ')
  .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')).join(' ');
const bundle = [
  '<!doctype html><html lang=pt-BR><head><meta charset=utf-8>',
  marcador,
  '<meta name=viewport content="width=device-width,initial-scale=1">',
  '<meta name=robots content=noindex><link rel=icon href=data:,><title>Caminus</title>',
  licencas ? `<meta name=license content="${licencas}">` : '',
  `<style>${css}</style></head><body data-page=erro>`,
  `<template data-modelo>${serializeOuter(model)}</template>`,
  `<noscript>${serializeOuter(fallback)}</noscript>`,
  `<script>${js.trimEnd()}</script></body></html>`,
].join(produto ? '' : '\n');
if (produto) {
  if (!Buffer.from(bundle).subarray(0, 1024).includes(Buffer.from(marcador))) throw new Error('Marcador fora do prefixo.');
  for (const scriptingEnabled of [true, false]) {
    parse(bundle, { scriptingEnabled, onParseError: erro => { throw new Error('404: ' + erro.code); } });
  }
  if (estagio) {
    await writeFile(join(estagio, '404.html'), bundle, { flag: 'wx', encoding: 'utf8' });
  } else {
    const pasta = local('../../dist/produto/');
    await mkdir(pasta, { recursive: true });
    await writeFile(new URL('404.html', pasta), bundle, 'utf8');
    await validarArvorePublica(fileURLToPath(pasta), ['404.html']);
  }
} else {
  await Promise.all([['visual.css', css + '\n'], ['previa.js', js], ['404.html', bundle], ['erro.html', modelHtml]].map(
    ([name, value]) => writeFile(local(name), value, 'utf8')
  ));
}
