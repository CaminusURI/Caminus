/**
 * Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
 * https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md, Idiomas do README e do RCF.
 * Sem argumentos, verifica o checkout. --registrar grava o aceite após revisão editorial.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';
import { verificarIdiomas } from './idiomas.ts';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const arquivo = join(raiz, '_i.caminus/config/idiomas.json');
const opcoes = process.argv.slice(2);
if (opcoes.length && (opcoes.length !== 1 || opcoes[0] !== '--registrar'))
  throw Error('Uso: npm run verificar:idiomas -- [--registrar]');
const nomes = ['README.md', 'RCF.md', 'LICENSE.md'];
for (const pasta of ['_i.rcf', '_i.caminus/docs']) {
  for (const item of readdirSync(join(raiz, pasta), { recursive: true, withFileTypes: true })) {
    if (item.isSymbolicLink()) throw Error('Link na documentação: ' + item.name);
    if (item.isFile() && item.name.endsWith('.md'))
      nomes.push(relative(raiz, join(item.parentPath, item.name)).split(sep).join('/'));
  }
}
const fontes = new Map(nomes.map(n => [n, readFileSync(join(raiz, n))]));
const registro = verificarIdiomas(fontes, readFileSync(arquivo), opcoes.length === 1);
if (opcoes.length) writeFileSync(arquivo, registro);
console.log('README e RCF conferidos em pt-BR, en-US e es.');
