import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const repo = 'CaminusURI/Caminus';
const [acao, versao, destino, ...extras] = process.argv.slice(2);
if (!['preparar', 'publicar'].includes(acao) || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao ?? '') ||
    !destino || extras.length) {
  throw Error('Uso: npm run release -- preparar|publicar X.Y.Z <diretório dos ZIPs>');
}
function ler(comando: string, args: string[], cwd = raiz) {
  return execFileSync(comando, args, { cwd, encoding:'utf8', windowsHide:true }).trim();
}
function executar(comando: string, args: string[], cwd: string) {
  execFileSync(comando, args, { cwd, stdio:'inherit', windowsHide:true });
}
const revisao = ler('git',['rev-parse','HEAD']);
if (ler('git',['status','--porcelain'])) throw Error('Há alterações no checkout. Use a revisão exata do produto.');
const saida = resolve(destino);
const complementos = ['docs', 'jekyll', 'eleventy'].map(modo => ({
  modo, nome: 'caminus-' + modo + '-' + versao + '.zip',
}));
const produto = 'caminus-' + versao + '.zip';
const nomes = [produto, ...complementos.map(item => item.nome)];
function hash(pasta: string, nome: string) {
  return createHash('sha256').update(readFileSync(join(pasta,nome))).digest('hex');
}

function preparar(pasta: string, trabalho: string) {
  const fonte = join(trabalho,'fonte');
  executar('git',['clone','--quiet','--no-checkout','--no-local',raiz,fonte],trabalho);
  executar('git',['-c','core.autocrlf=false','checkout','--quiet','--detach',revisao],fonte);
  for (const modulo of ['produto','prototipos/interfaces']) {
    const cwd = join(fonte,'_i.caminus',modulo);
    if (process.platform === 'win32') executar('cmd.exe',['/d','/c','npm ci --no-audit --no-fund'],cwd);
    else executar('npm',['ci','--no-audit','--no-fund'],cwd);
  }
  executar(process.execPath,['_i.caminus/build/montar-produto.ts','--pacote',join(pasta,produto)],fonte);
  for (const {modo, nome} of complementos) {
    executar(process.execPath, ['_i.caminus/build/arquivo-zip.ts',modo,join(pasta,nome),versao,revisao],fonte);
  }
}

const trabalho = mkdtempSync(join(tmpdir(),'caminus-release-'));
try {
  if (acao === 'preparar') {
    if (existsSync(saida)) throw Error('Escolha um diretório de saída novo.');
    mkdirSync(dirname(saida),{recursive:true});
    const estagio = mkdtempSync(join(dirname(saida),'.' + basename(saida) + '-'));
    try {
      preparar(estagio,trabalho);
      renameSync(estagio,saida);
    } finally { rmSync(estagio,{recursive:true,force:true}); }
  } else {
    const gh = (args: string[]) => ler('gh', [...args, '--repo', repo]);
    if (ler('gh',['api','repos/'+repo+'/commits/main','--jq','.sha']) !== revisao)
      throw Error('A revisão local precisa coincidir com main no upstream.');
    const distribuicoes: unknown = JSON.parse(gh(['release','list','--limit','1000','--json','tagName,isLatest,isDraft']));
    if (!Array.isArray(distribuicoes) || distribuicoes.some(r => typeof r?.tagName !== 'string' ||
        !r.tagName || typeof r.isLatest !== 'boolean' || typeof r.isDraft !== 'boolean'))
      throw Error('Resposta inválida ao consultar as versões publicadas.');
    const tag = 'v' + versao;
    if (distribuicoes.some(r => r.tagName === tag) ||
        ler('git',['ls-remote','https://github.com/' + repo + '.git','refs/tags/' + tag]))
      throw Error('A versão já existe. Preserve os releases e as tags anteriores.');
    const latest = distribuicoes.find(r => r.isLatest);
    if (latest && versao.localeCompare(latest.tagName.replace(/^v/,''),'en',{numeric:true}) <= 0)
      throw Error('A nova versão deve ser posterior à versão estável mais recente.');
    const referencia = join(trabalho,'referencia');
    mkdirSync(referencia);
    preparar(referencia,trabalho);
    for (const nome of nomes) if (hash(referencia,nome) !== hash(saida,nome))
      throw Error('O arquivo difere da revisão canônica: ' + nome);
    const notas = join(trabalho,'notas.md');
    writeFileSync(notas,['Caminus ' + tag,'','Revisão Git: ' + revisao,'','SHA-256','','~~~',
      ...nomes.map(n=>hash(saida,n)+'  '+n),'~~~',''].join('\n'));
    gh(['release','create',tag,...nomes.map(n=>join(saida,n)),'--draft','--target',revisao,
      '--title','Caminus ' + tag,'--notes-file',notas]);
    const arquivos: unknown = JSON.parse(gh(['release','view',tag,'--json','assets']))?.assets;
    if (!Array.isArray(arquivos) || arquivos.length !== nomes.length ||
        nomes.some(n=>!arquivos.some(a=>a?.name===n && a.digest==='sha256:'+hash(saida,n))))
      throw Error('Falha na conferência dos assets. O release permanece em rascunho.');
    gh(['release','edit',tag,'--draft=false','--latest']);
  }
  console.log(revisao, ...nomes.map(n=>n+' '+hash(saida,n)));
} finally { rmSync(trabalho,{recursive:true,force:true}); }
