// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire, isBuiltin } from 'node:module';
import { join, posix } from 'node:path';
import { pacoteEleventy, fontesLinks } from './pacote-eleventy.ts';
import { versaoEstavel } from './plano-release.ts';
import { verificarIdiomas } from './idiomas.ts';
import type { PluginBuild } from '../prototipos/interfaces/node_modules/esbuild/lib/main.js';

const dependencias = createRequire(new URL('../produto/package.json', import.meta.url));
const { zipSync, unzipSync } = dependencias('fflate');
const git = (...args: string[]): Buffer => execFileSync('git', args);

function validarVersao(versao: string): void {
  if (!versaoEstavel(versao)) throw Error('Versão inválida.');
}

function lerArquivo(revisao: string, caminho: string): Buffer {
  const tree = git('ls-tree', '-z', revisao, '--', caminho).toString();
  const entrada = /^100644 blob ([0-9a-f]{40})\t([^\0]+)\0$/.exec(tree);
  if (entrada?.[2] !== caminho) throw Error('Entrada Git ausente ou inválida para ' + caminho);
  return git('cat-file', 'blob', entrada[1]);
}

// O compilador só enxerga os blobs da revisão escolhida, mesmo com um checkout diferente.
async function compilar(fontes: Map<string, Buffer>, entrada = '_i.caminus/integracoes/compilar-eleventy.ts'): Promise<Buffer> {
  const compilador = createRequire(new URL('../prototipos/interfaces/package.json', import.meta.url));

  const lidas = new Set<string>();
  const { outputFiles } = await compilador('esbuild').build({
    entryPoints: [entrada], bundle: true, platform: 'node', format: 'esm', target: 'node24',
    banner: { js: '// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 · https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md' },
    write: false, tsconfigRaw: {}, logLevel: 'silent',
    plugins: [{
      name: 'fontes-git',
      setup(build: PluginBuild) {
        build.onResolve({ filter: /.*/ }, ({ path, importer, kind }) => {
          if (path.startsWith('node:') && isBuiltin(path)) return { path, external: true };
          if (kind !== 'entry-point' && !/^\.\.?\//.test(path)) throw Error('Import externo: ' + path);
          const nome = posix.join(posix.dirname(importer), path);
          if (!fontes.has(nome)) throw Error('Fonte fora do pacote: ' + nome);
          return { path: nome, namespace: 'git' };
        });
        build.onLoad({ filter: /.*/, namespace: 'git' }, ({ path }) => {
          const contents = fontes.get(path);
          if (!contents) throw Error('Fonte ausente: ' + path);
          lidas.add(path);
          return { contents, loader: path.endsWith('.json') ? 'json' : 'ts' };
        });
      },
    }],
  });
  if (outputFiles.length !== 1 || lidas.size !== fontes.size) throw Error('Grafo de fontes divergente.');
  return Buffer.from(outputFiles[0].contents);
}

/** Entrega a projeção executável junto com o adaptador Liquid, sem dependências npm no site. */
async function jekyll(versao: string, revisao: string): Promise<Map<string, Buffer>> {
  validarVersao(versao);
  if (!/^[0-9a-f]{40}$/.test(revisao)) throw Error('Informe o SHA completo da revisão.');

  const nomes = ['LICENSE.md', 'captura.rb', 'compilar.rb', 'inventario.rb', 'caminus.rb', 'entrega.rb', 'links.rb',
    'caminus-editorial.yml', 'caminus-gestao.yml'];
  const arquivos = new Map<string, Buffer>();

  for (const nome of nomes) {
    const caminho = nome === 'LICENSE.md' ? nome : '_i.caminus/integracoes/jekyll/' + nome;
    arquivos.set(nome, lerArquivo(revisao, caminho));
  }

  const entrada = '_i.caminus/integracoes/links-cli.ts';
  const fontes = new Map([...fontesLinks, entrada].map(nome => [nome, lerArquivo(revisao, nome)]));
  arquivos.set('links.mjs', await compilar(fontes, entrada));
  arquivos.set('VERSION', Buffer.from(versao + '\n'));
  arquivos.set('REVISION', Buffer.from(revisao + '\n'));
  return arquivos;
}

/** Verifica os textos e o aceite da própria revisão antes de gerar o ZIP documental. */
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
  const arquivos = new Map(nomes.map(nome => [nome, lerArquivo(sha, nome)] as const));
  verificarIdiomas(arquivos, lerArquivo(sha, '_i.caminus/config/idiomas.json'));
  arquivos.set('VERSION', Buffer.from(versao + '\n'));
  return arquivos;
}

const [modo, saida, ...args] = process.argv.slice(2);
let arquivos: Map<string, Buffer>;
if (modo === 'docs' && args.length === 2) {
  arquivos = documentos(args[0], args[1]);
} else if (modo === 'jekyll' && args.length === 2) {
  arquivos = await jekyll(args[0], args[1]);
} else if (modo === 'eleventy' && args.length === 2) {
  const [versao, revisao] = args;
  arquivos = await pacoteEleventy(versao, revisao, nome => lerArquivo(revisao, nome), compilar);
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
