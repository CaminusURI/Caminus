import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const dependencias = createRequire(new URL('../produto/package.json', import.meta.url));
const { zipSync, unzipSync } = dependencias('fflate');
const git = (...args: string[]): Buffer => execFileSync('git', args);

function validarVersao(versao: string): void {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao)) throw Error('Versão inválida.');
}

function jekyll(versao: string, revisao: string): Map<string, Buffer> {
  validarVersao(versao);
  if (!/^[0-9a-f]{40}$/.test(revisao)) throw Error('Informe o SHA completo da revisão.');

  const nomes = ['LICENSE.md', 'captura.rb', 'compilar.rb', 'inventario.rb', 'caminus.rb', 'entrega.rb',
    'caminus-editorial.yml', 'caminus-gestao.yml'];
  const arquivos = new Map<string, Buffer>();

  for (const nome of nomes) {
    const caminho = nome === 'LICENSE.md' ? nome : '_i.caminus/integracoes/jekyll/' + nome;
    const tree = git('ls-tree', '-z', revisao, '--', caminho).toString();
    if (!tree) throw Error('Arquivo ausente: ' + caminho);
    const entrada = /^100644 blob [0-9a-f]{40}\t([^\0]+)\0$/.exec(tree);
    if (entrada?.[1] !== caminho) {
      throw Error('Entrada Git inválida para ' + caminho);
    }
    arquivos.set(nome, git('show', revisao + ':' + caminho));
  }

  arquivos.set('VERSION', Buffer.from(versao + '\n'));
  arquivos.set('REVISION', Buffer.from(revisao + '\n'));
  return arquivos;
}

function documentos(versao: string, revisao: string): Map<string, Buffer> {
  validarVersao(versao);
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
} else if (modo === 'jekyll' && args.length === 2) {
  arquivos = jekyll(args[0], args[1]);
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
