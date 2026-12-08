import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse, serializeOuter } from 'parse5';
import * as sass from 'sass';
import { buildSync } from 'esbuild';
import ts from 'typescript';

const local = name => new URL(name, import.meta.url);
const read = name => readFile(local(name), 'utf8');
const attr = (node, name) => node.attrs?.find(attribute => attribute.name === name)?.value;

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
const program = ts.createProgram(options.fileNames, options.options);
const diagnostics = [config.error, ...options.errors, ...ts.getPreEmitDiagnostics(program)].filter(Boolean);
if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCanonicalFileName: path => path, getCurrentDirectory: ts.sys.getCurrentDirectory, getNewLine: () => '\n'
}));

const [modelHtml, noScriptHtml] = await Promise.all([
  read('404.model.html'), read('noscript.html')
]);
const model = source('404.model.html', modelHtml, 'erro');
const fallback = source('noscript.html', noScriptHtml, 'noscript');
const ids = new Set();
for (const node of [model, fallback].flatMap(fragment => [fragment, ...elements(fragment)])) {
  const id = attr(node, 'id');
  if (id && ids.has(id)) throw new Error('ID duplicado no bundle: ' + id);
  if (id) ids.add(id);
}
const css = sass.compile(fileURLToPath(local('visual.scss')), { style: 'compressed', charset: false }).css;
const js = buildSync({
  entryPoints: [fileURLToPath(local('previa.ts'))], bundle: true, write: false,
  format: 'iife', target: 'es2023', minify: true, legalComments: 'none'
}).outputFiles[0].text;
if (/<\/style/i.test(css) || /<\/script/i.test(js)) throw new Error('Fechamento HTML em recurso inline');
const bundle = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><link rel="icon" href="data:,">
<title>Caminus</title>
<style>${css}</style>
</head>
<body data-page="erro">
<template data-modelo>${serializeOuter(model)}</template>
<noscript>${serializeOuter(fallback)}</noscript>
<script>${js}</script>
</body>
</html>
`;
await Promise.all([['visual.css', css + '\n'], ['previa.js', js], ['404.html', bundle], ['erro.html', modelHtml]].map(
  ([name, value]) => writeFile(local(name), value, 'utf8')
));
