import { execFileSync } from 'node:child_process';
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import Slugger from 'github-slugger';
import * as sass from 'sass';
import { escapar, inicio, pagina, repositorio } from './pagina.ts';
import perfil from '../config/caminus.json' with { type: 'json' };
import estrutura from '../config/estrutura.json' with { type: 'json' };
import { classificarRota } from '../produto/src/rotas.ts';
import { validarCadastroManual } from '../build/validar-cadastro-manual.ts';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const site = fileURLToPath(new URL('.', import.meta.url));
const alvoPages = process.argv[2];
const saida = alvoPages
  ? join(alvoPages, estrutura.site.montagem)
  : join(raiz, '_i.caminus/dist/site');
if (alvoPages) {
  const montagem = estrutura.site.montagem;
  if (
    !/^[a-z0-9_-]+\.[a-z0-9-]+$/.test(montagem) ||
    !perfil.prefixosInternos.some((prefixo) => montagem.startsWith(prefixo)) ||
    [perfil.banco.shard.raiz, ...estrutura.raizesInternas].includes(montagem)
  ) {
    throw Error('Montagem institucional inválida.');
  }
  if (!(await stat(join(alvoPages, '404.html'))).isFile())
    throw Error('Monte primeiro o produto no estágio do Pages.');
  const rota = classificarRota(estrutura.site.demo, perfil);
  if (rota?.modalidade !== 'manual') throw Error('A demo exige um cadastro manual válido.');
  const arquivo = rota.arquivo.slice(1);
  const [, destino] = validarCadastroManual(arquivo, await readFile(join(alvoPages, arquivo)), perfil);
  if (destino !== repositorio) throw Error('O cadastro da demo deve apontar para o repositório apresentado na página.');
}
const md = new MarkdownIt({ html: false });
const revisao = execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: raiz,
  encoding: 'utf8',
}).trim();
type Documento = {
  fonte: string;
  caminho: string;
  titulo: string;
  grupo: string;
  ids: Set<string>;
  tokens: ReturnType<typeof md.parse>;
};
const documentos = new Map<string, Documento>();
async function adicionar(fonte: string, caminho: string, grupo: string) {
  const tokens = md.parse(await readFile(join(raiz, fonte), 'utf8'), {});
  const slug = new Slugger();
  const ids = new Set<string>();
  let titulo = '';
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'heading_open') continue;
    const nome = tokens[i + 1].children
      .filter((t) => t.type === 'text' || t.type === 'code_inline')
      .map((t) => t.content)
      .join('');
    const id = slug.slug(nome);
    tokens[i].attrSet('id', id);
    ids.add(id);
    if (tokens[i].tag === 'h1' && !titulo) titulo = nome;
  }
  if (!titulo) throw Error('Título ausente em ' + fonte);
  documentos.set(fonte, { fonte, caminho, grupo, titulo, ids, tokens });
}
async function pasta(fonte: string, destino: string, grupo: string) {
  const entradas = await readdir(join(raiz, fonte), { withFileTypes: true });
  for (const item of entradas.sort((a, b) =>
    a.name.localeCompare(b.name, 'en'),
  )) {
    const path = posix.join(fonte, item.name),
      web = posix.join(destino, item.name);
    if (item.isDirectory()) await pasta(path, web, grupo);
    else if (item.isFile() && item.name.endsWith('.md'))
      await adicionar(path, web.replace(/\.md$/, '.html'), grupo);
  }
}
await pasta('_i.caminus/docs/uso', 'uso', 'Uso');
await adicionar('_i.caminus/produto/dados/manual/README.md', 'uso/cadastros-manuais.html', 'Uso');
await pasta('_i.caminus/docs/tecnica', 'tecnica', 'Técnica');
await adicionar('RCF.md', 'rcf/index.html', 'RCF');
await pasta('_i.rcf', 'rcf', 'RCF');
const nomesSaida = new Set<string>();
for (const doc of documentos.values()) {
  const chave = doc.caminho.toLowerCase();
  if (nomesSaida.has(chave)) throw Error('Colisão de páginas: ' + doc.caminho);
  nomesSaida.add(chave);
}
function relativo(atual: string, alvo: string) {
  return posix.relative(posix.dirname(atual), alvo) || posix.basename(alvo);
}
for (const doc of documentos.values()) {
  for (const bloco of doc.tokens)
    for (const item of bloco.children ?? []) {
      if (item.type !== 'link_open' && item.type !== 'image') continue;
      const attr = item.type === 'image' ? 'src' : 'href',
        href = item.attrGet(attr);
      if (/^(https?:\/\/|mailto:)/i.test(href)) continue;
      if (/^\/|^[a-z][a-z0-9+.-]*:/i.test(href))
        throw Error('URL não prevista: ' + href);
      const [nome, ancora] = href.split('#');
      const fonte = nome
        ? posix.normalize(
            posix.join(posix.dirname(doc.fonte), decodeURIComponent(nome)),
          )
        : doc.fonte;
      if (fonte.startsWith('../') || !(await stat(join(raiz, fonte))).isFile())
        throw Error('Referência inválida: ' + fonte);
      const alvo = documentos.get(fonte);
      if (alvo && ancora && !alvo.ids.has(decodeURIComponent(ancora)))
        throw Error('Âncora ausente em ' + doc.fonte + ': ' + href);
      const novo = alvo
        ? nome
          ? relativo(doc.caminho, alvo.caminho)
          : ''
        : repositorio +
          '/blob/' +
          revisao +
          '/' +
          fonte.split('/').map(encodeURIComponent).join('/');
      item.attrSet(attr, novo + (ancora ? '#' + ancora : ''));
    }
}
md.renderer.rules.table_open = () => '<div class="table-scroll"><table>';
md.renderer.rules.table_close = () => '</table></div>';
function render(doc: Documento) {
  const nav = ['Uso', 'Técnica', 'RCF']
    .map((grupo) => {
      const links = [...documentos.values()]
        .filter((p) => p.grupo === grupo)
        .map(
          (p) =>
            `<a href="${escapar(relativo(doc.caminho, p.caminho))}"${doc === p ? ' aria-current="page"' : ''}>${escapar(p.titulo)}</a>`,
        )
        .join('');
      return `<details${grupo === doc.grupo ? ' open' : ''}><summary>${grupo}</summary><nav aria-label="${grupo}">${links}</nav></details>`;
    })
    .join('');
  const corpo = md.renderer.render(doc.tokens, md.options, {});
  return pagina(
    doc.titulo,
    posix.relative(posix.dirname(doc.caminho), '.') || '.',
    `<main class="layout" id="conteudo"><aside aria-label="Documentação"><strong>Documentação</strong>${nav}</aside><article class="article">${corpo}</article></main>`,
    doc.titulo,
  );
}
type Asset = {
  name: string;
  size: number;
  state: string;
  browser_download_url: string;
};
type Release = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  html_url: string;
  assets: Asset[];
};
const releases: Release[] = JSON.parse(
  execFileSync(
    'gh',
    ['api', '--paginate', '--slurp', 'repos/JeanCarloEM/Caminus/releases'],
    { cwd: raiz, encoding: 'utf8' },
  ),
).flat();
const downloads: string[] = [];
for (const release of releases) {
  if (
    release.draft ||
    !/^v\d+\.\d+\.\d+$/.test(release.tag_name) ||
    release.prerelease
  )
    continue;
  if (release.html_url !== repositorio + '/releases/tag/' + release.tag_name)
    throw Error('Origem do release inválida.');
  for (const asset of release.assets) {
    if (asset.state !== 'uploaded') continue;
    if (
      asset.browser_download_url !==
      repositorio +
        '/releases/download/' +
        release.tag_name +
        '/' +
        encodeURIComponent(asset.name)
    )
      throw Error('Origem do download inválida.');
    downloads.push(
      `<li><div><a href="${escapar(release.html_url)}">Caminus ${release.tag_name}</a><br><small>${asset.size.toLocaleString('pt-BR')} bytes</small></div><a class="button" href="${escapar(asset.browser_download_url)}">Baixar ${escapar(asset.name)}</a></li>`,
    );
  }
}
if (!downloads.length) throw Error('Nenhum arquivo de release disponível.');
await mkdir(dirname(saida), { recursive: true });
const estagio = await mkdtemp(join(dirname(saida), 'site-'));
try {
  for (const doc of documentos.values()) {
    await mkdir(dirname(join(estagio, doc.caminho)), { recursive: true });
    await writeFile(join(estagio, doc.caminho), render(doc), { flag: 'wx' });
  }
  await writeFile(
    join(estagio, 'index.html'),
    inicio(downloads.join(''), estrutura.site.demo),
    { flag: 'wx' },
  );
  await writeFile(
    join(estagio, 'site.css'),
    sass.compile(join(site, 'site.scss'), { style: 'compressed' }).css,
  );
  await copyFile(join(site, 'paisagem.webp'), join(estagio, 'paisagem.webp'));
  if (!alvoPages) await rm(saida, { force: true, recursive: true });
  else if (
    await stat(saida).then(
      () => true,
      (erro) => {
        if (erro.code === 'ENOENT') return false;
        throw erro;
      },
    )
  )
    throw Error('A montagem do site já está ocupada.');
  await rename(estagio, saida);
} finally {
  await rm(estagio, { force: true, recursive: true });
}
console.log(
  documentos.size +
    ' documentos e ' +
    downloads.length +
    ' download(s) em ' +
    saida,
);
