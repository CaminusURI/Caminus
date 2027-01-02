// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planejarComplementos, versaoEstavel } from './plano-release.ts';
import { lerReleaseAnterior } from './release-anterior.ts';

// Atualizar no Git após as provas de conformidade. Só o ensaio local pode
// incluir uma plataforma ainda em validação. O aceite final inclui as Issues.
const entrega: {
  anterior: string;
  impacto: 'major' | 'minor' | 'patch';
  publicadas: string[];
  aceitas: string[];
  emValidacao: string | null;
  aceiteFinal: boolean;
  patchSeguranca: boolean;
  patchDocumental: boolean;
} = {
  anterior: '0.3.0',
  impacto: 'patch',
  publicadas: ['jekyll'],
  patchSeguranca: false,
  patchDocumental: true,
  aceitas: ['jekyll'],
  emValidacao: null,
  aceiteFinal: false,
};

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const repo = 'CaminusURI/Caminus';
const [acao, versao, destino, ...extras] = process.argv.slice(2);
if (!['preparar', 'publicar'].includes(acao) || !versaoEstavel(versao) ||
    !destino || extras.length) {
  throw Error('Uso: npm run release -- preparar|publicar X.Y.Z <diretório dos ZIPs>');
}
function ler(comando: string, args: string[], cwd = raiz) {
  return execFileSync(comando, args, { cwd, encoding:'utf8', timeout:120000, windowsHide:true }).trim();
}
function executar(comando: string, args: string[], cwd: string) {
  execFileSync(comando, args, { cwd, stdio:'inherit', timeout:120000, windowsHide:true });
}
if (acao === 'publicar' && entrega.emValidacao !== null) {
  throw Error('Integração em validação. A publicação exige o aceite registrado na revisão.');
}
const selecao = entrega.emValidacao === null ? entrega.aceitas : [...entrega.aceitas, entrega.emValidacao];
const modos = planejarComplementos(entrega.anterior, versao, entrega.publicadas, selecao, entrega.aceiteFinal,
  entrega.patchSeguranca, entrega.patchDocumental, entrega.impacto);
const revisao = ler('git',['rev-parse','HEAD']);
if (ler('git',['status','--porcelain'])) throw Error('Há alterações no checkout. Use a revisão exata do produto.');
if (entrega.patchDocumental) {
  const base = 'refs/tags/v' + entrega.anterior;
  const mudancas = ler('git', ['diff', '--name-only', '--no-renames', base, revisao, '--', '_i.caminus']);
  // Os guias Markdown entram apenas no ZIP de documentação, assim como o RCF.
  const permitido = /^_i\.caminus\/(?:docs\/.+\.md|build\/(?:arquivo-zip|verificar-idiomas|idiomas|plano-release|release)\.ts|config\/idiomas\.json)$/;
  if (mudancas && mudancas.split('\n').some(nome => !permitido.test(nome)))
    throw Error('Entrega documental com alteração nas fontes do produto ou das integrações.');
}
const saida = resolve(destino);
const complementos = modos.map(modo => ({
  modo, nome: 'caminus-' + modo + '-' + versao + '.zip',
}));
const produto = 'caminus-' + versao + '.zip';
const nomes = [produto, ...complementos.map(item => item.nome)];

/** Recusa arquivos estranhos, ausências e links antes de entregar o conjunto. */
function conferirPasta(pasta: string) {
  const itens = readdirSync(pasta, { withFileTypes: true });
  if (itens.length !== nomes.length || itens.some(item => !item.isFile() || !nomes.includes(item.name))) {
    throw Error('A pasta deve conter exclusivamente os ZIPs da entrega.');
  }
}

/** Confere a base e a seleção contra o upstream antes de cada efeito público. */
function conferirOrigem() {
  if (ler('gh',['api','repos/'+repo+'/commits/main','--jq','.sha']) !== revisao) {
    throw Error('A revisão local precisa coincidir com main no upstream.');
  }
  const dados = JSON.parse(ler('gh',['api','repos/'+repo+'/releases/latest']));
  const atual = lerReleaseAnterior(dados);
  if (atual.versao !== entrega.anterior || atual.publicadas.length !== entrega.publicadas.length ||
      atual.publicadas.some(id => !entrega.publicadas.includes(id))) {
    throw Error('A versão ou os pacotes da base publicada divergiram. Revise o plano de entrega.');
  }
  if (entrega.patchDocumental) {
    const anterior = dados.assets.find((item: { name: string }) => item.name === 'caminus-' + atual.versao + '.zip');
    if (anterior?.digest !== 'sha256:' + hash(saida, produto))
      throw Error('Uma entrega documental não pode alterar o ZIP instalável.');
  }
  planejarComplementos(atual.versao, versao, atual.publicadas, entrega.aceitas, entrega.aceiteFinal,
    entrega.patchSeguranca, entrega.patchDocumental, entrega.impacto);
}

function hash(pasta: string, nome: string) {
  return createHash('sha256').update(readFileSync(join(pasta,nome))).digest('hex');
}

/** Materializa apenas a revisão selecionada em estágio limpo, sem criar outra raiz Git. */
function preparar(pasta: string, trabalho: string) {
  const fonte = join(trabalho,'fonte');
  const env = { ...process.env, GIT_INDEX_FILE: join(trabalho, 'indice') };
  const opcoes = { cwd: raiz, env, windowsHide: true };
  execFileSync('git', ['read-tree', revisao], opcoes);
  execFileSync('git', ['-c','core.autocrlf=false','checkout-index','--all',
    '--prefix=' + fonte.replaceAll('\\', '/') + '/'], opcoes);
  for (const modulo of ['produto','prototipos/interfaces']) {
    const cwd = join(fonte,'_i.caminus',modulo);
    if (process.platform === 'win32') executar('cmd.exe',['/d','/c','npm ci --no-audit --no-fund'],cwd);
    else executar('npm',['ci','--no-audit','--no-fund'],cwd);
  }
  executar(process.execPath,['_i.caminus/build/montar-produto.ts','--pacote',join(pasta,produto)],fonte);
  // O empacotador do estágio consulta os blobs da revisão na única raiz Git.
  for (const {modo, nome} of complementos) {
    executar(process.execPath, [join(fonte,'_i.caminus/build/arquivo-zip.ts'),modo,join(pasta,nome),versao,revisao],raiz);
  }
}

const dist = join(raiz, '_i.caminus', 'dist');
mkdirSync(dist, { recursive: true });
const trabalho = mkdtempSync(join(dist,'caminus-release-'));
try {
  if (acao === 'preparar') {
    if (existsSync(saida)) throw Error('Escolha um diretório de saída novo.');
    mkdirSync(dirname(saida),{recursive:true});
    const estagio = mkdtempSync(join(dirname(saida),'.' + basename(saida) + '-'));
    try {
      preparar(estagio,trabalho);
      conferirPasta(estagio);
      renameSync(estagio,saida);
    } finally { rmSync(estagio,{recursive:true,force:true}); }
  } else {
    const gh = (args: string[]) => ler('gh', [...args, '--repo', repo]);
    conferirPasta(saida);
    conferirOrigem();
    const distribuicoes: unknown = JSON.parse(gh(['release','list','--limit','1000','--json','tagName,isLatest,isDraft']));
    if (!Array.isArray(distribuicoes) || distribuicoes.some(r => typeof r?.tagName !== 'string' ||
        !r.tagName || typeof r.isLatest !== 'boolean' || typeof r.isDraft !== 'boolean'))
      throw Error('Resposta inválida ao consultar as versões publicadas.');
    const tag = 'v' + versao;
    const existeTag = () => ler('git',['ls-remote','https://github.com/' + repo + '.git','refs/tags/' + tag]);
    if (distribuicoes.some(r => r.tagName === tag) || existeTag())
      throw Error('A versão já existe. Preserve os releases e as tags anteriores.');
    const latest = distribuicoes.find(r => r.isLatest);
    if (!latest || latest.isDraft || latest.tagName !== 'v' + entrega.anterior)
      throw Error('Não foi possível confirmar a versão estável de origem.');
    const referencia = join(trabalho,'referencia');
    mkdirSync(referencia);
    preparar(referencia,trabalho);
    conferirPasta(referencia);
    for (const nome of nomes) if (hash(referencia,nome) !== hash(saida,nome))
      throw Error('O arquivo difere da revisão canônica: ' + nome);
    const notas = join(trabalho,'notas.md');
    writeFileSync(notas,['Caminus ' + tag,'','Revisão Git: ' + revisao,'Base: v' + entrega.anterior,
      'SemVer 2.0.0 · ' + entrega.impacto, '',
      ...(versao === '0.3.0' ? [
      'FT-011 e FT-012',
      'O Jekyll pode consultar códigos e URLs HTTPS por domínio com os filtros caminus_codigo e caminus_url.',
      'Atualize o complemento e os dois workflows. A gestão fornece caminus-links.json. Confira o deploy antes de importar o mapa.',
      'A configuração é opcional. O resolvedor estático permanece independente de domínios.',
      'Eleventy e Astro seguem em desenvolvimento, sem pacote nesta versão.', '',
      ] : []),
      ...(entrega.patchDocumental ? [
        'FT-014 e FT-015 · Correção do guia do Eleventy',
        'O guia distingue a configuração em dois repositórios do modelo Jekyll e mostra como usar o mapa de links.',
        'O Eleventy segue em validação, sem ZIP oficial. Jekyll continua sendo o único complemento publicado.',
        'O produto e o código do complemento Jekyll permanecem inalterados. Não é preciso reinstalar.', ''
      ] : []),
      ...(entrega.patchSeguranca ? ['#4 · FT-006 e FT-007 — Permissões por canal, operação e instalação.',
        'Por padrão, só a gestão manual está ativa. Ao atualizar, migre _i.actions/politica.json e autorize explicitamente as operações necessárias. Consulte o guia de instalação antes de reativar a gestão.', ''] : []),
      'Integrações: ' + entrega.aceitas.join(', '),'','SHA-256','','~~~',
      ...nomes.map(n=>hash(referencia,n)+'  '+n),'~~~',''].join('\n'));
    conferirOrigem();
    if (existeTag()) throw Error('A tag surgiu durante a preparação. Confira o upstream.');
    gh(['release','create',tag,...nomes.map(n=>join(referencia,n)),'--draft','--target',revisao,
      '--title','Caminus ' + tag,'--notes-file',notas]);
    const rascunho = JSON.parse(gh(['release','view',tag,'--json','tagName,isDraft,isPrerelease,targetCommitish,assets']));
    const arquivos: unknown = rascunho?.assets;
    if (rascunho?.tagName !== tag || rascunho.isDraft !== true || rascunho.isPrerelease !== false ||
        rascunho.targetCommitish !== revisao || !Array.isArray(arquivos) || arquivos.length !== nomes.length ||
        nomes.some(n=>!arquivos.some(a=>a?.name===n && a.digest==='sha256:'+hash(referencia,n))))
      throw Error('Falha na conferência do rascunho ou dos assets. Verifique a versão no GitHub.');
    conferirOrigem();
    if (existeTag()) throw Error('A tag surgiu antes da promoção. Confira o rascunho.');
    gh(['release','edit',tag,'--draft=false','--latest']);
  }
  console.log(revisao, ...nomes.map(n=>n+' '+hash(saida,n)));
} finally { rmSync(trabalho,{recursive:true,force:true}); }
