import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const dependencias = createRequire(new URL('../produto/package.json', import.meta.url));
const { zipSync, unzipSync } = dependencias('fflate');
const git = (...args: string[]): Buffer => execFileSync('git', args);

function documentos(versao: string, revisao: string): Map<string, Buffer> {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao)) throw Error('Versão inválida.');
  const sha = git('rev-parse', '--verify', revisao + '^{commit}').toString().trim();
  const nomes = ['LICENSE.md', 'README.md', 'RCF.md'];
  for (const raiz of ['_i.rcf', '_i.caminus/docs']) {
    const markdown = git('ls-tree', '-r', '--name-only', '-z', sha, '--', raiz)
      .toString().split('\0').filter(nome => nome.endsWith('.md'));
    if (!markdown.length) throw Error('Documentação ausente em ' + raiz);
    nomes.push(...markdown);
  }
  const arquivos = new Map(nomes.map(nome => [nome, git('show', sha + ':' + nome)] as const));
  arquivos.set('VERSION', Buffer.from(versao + '\n'));
  return arquivos;
}

const [modo, saida, ...args] = process.argv.slice(2);
let arquivos: Map<string, Buffer>;
if (modo === 'docs' && args.length === 2) {
  arquivos = documentos(args[0], args[1]);
} else if (modo === 'produto' && args.length >= 2) {
  const [estagio, ...nomes] = args;
  arquivos = new Map(nomes.map(nome => [nome, readFileSync(join(estagio, nome))]));
} else {
  throw Error('Modo ou argumentos de empacotamento inválidos.');
}
if (!saida.endsWith('.zip')) throw Error('Informe um arquivo .zip de saída.');
const nomes = [...arquivos.keys()].sort();
// ZIP armazena data e hora locais. Fixar os componentes evita diferenças de fuso.
const zip = zipSync(Object.fromEntries(nomes.map(nome => [nome, arquivos.get(nome)])), {
  level: 9, mtime: new Date(1980, 0, 1), os: 3, attrs: 0o100644 << 16,
});
writeFileSync(saida, zip, { flag: 'wx' });
const extraido = unzipSync(readFileSync(saida));
if (Object.keys(extraido).length !== nomes.length ||
    nomes.some(nome => !extraido[nome] || !arquivos.get(nome)!.equals(extraido[nome]))) {
  throw Error('Divergência no conteúdo extraído do ZIP.');
}
