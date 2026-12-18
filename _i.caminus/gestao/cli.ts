import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import perfil from '../config/caminus.json' with { type:'json' };
import { arquivoDoCodigoBanco, perfisDePublicacao } from '../produto/src/rotas.ts';
import { projetarDados } from './publicacao.ts';
import { exigirIssue, lerGestao } from './permissoes.ts';
import { aplicarIssue, interpretarPedido } from './operacoes.ts';
import { basePages, carregarEstado, inventariar, montar } from './instalacao.ts';
import { gravarEstado } from './gravar.ts';
import { serializarDestinoManual } from '../produto/src/dados-manual.ts';
import { canalGitHub, selecionarCanalGitHub } from './canal-github.ts';

function env(nome: string) {
  const valor = process.env[nome];
  if (!valor) throw Error('Variável obrigatória ausente: ' + nome);
  return valor;
}
async function api(caminho: string, verificarVinculo = false) {
  const resposta = await fetch('https://api.github.com/repos/' + env('GITHUB_REPOSITORY') + caminho, {
    headers:{Authorization:'Bearer ' + env('GH_TOKEN'), Accept:'application/vnd.github+json'}, redirect:'error',
    signal:AbortSignal.timeout(15000)
  });
  if (!resposta.ok) throw Error('Consulta autenticada ao GitHub falhou (HTTP ' + resposta.status + ').');
  if (verificarVinculo) return resposta.status === 204;
  return resposta.json();
}
function id(valor: unknown) {
  if (!Number.isSafeInteger(valor) || Number(valor) <= 0) throw Error('ID da conta ou da Issue sem representação exata.');
  return String(valor);
}
async function evento() {
  const e = JSON.parse(await readFile(env('GITHUB_EVENT_PATH'), 'utf8'));
  if (!['opened','edited','reopened'].includes(e.action) || e.repository.full_name !== env('GITHUB_REPOSITORY') ||
      !Number.isSafeInteger(e.issue.number) || e.issue.number < 1) throw Error('Evento de Issue incompatível.');
  return e;
}
async function solicitar(gravar:boolean) {
  const e = await evento();
  async function conferirIssue() {
    const issue = await api('/issues/' + e.issue.number);
    if (issue.pull_request || issue.state !== 'open' || issue.number !== e.issue.number ||
        id(issue.id) !== id(e.issue.id) || id(issue.user.id) !== id(e.issue.user.id) ||
        issue.title !== e.issue.title || (issue.body ?? '') !== (e.issue.body ?? ''))
      throw Error('A Issue mudou. Confirme o pedido em uma nova edição.');
    return issue;
  }
  const atual = await conferirIssue();
  const titulo = atual.title, corpo = atual.body ?? '';
  const politica = await lerGestao();
  const estado = await carregarEstado(true);
  const anterior = estado.operacoes.find(op=>op.issue === id(atual.id));
  // Comentários automáticos também avançam updated_at. A reexecução de operação já aceita apenas acompanha a publicação.
  if (!anterior && atual.updated_at !== e.issue.updated_at) throw Error('Revisão da Issue superada. Edite o pedido para confirmar.');
  const ator = id(e.sender.id);
  const pedido = interpretarPedido(titulo, corpo.replace('<!-- Escreva um único pedido abaixo. Exemplo: Criar <https://example.org/guia> -->','').trim());
  const alvo = pedido.tipo === 'criar' ? undefined : pedido.seletor;
  const registro = alvo && estado.registros.find(r=>'codigo' in alvo ? r.codigo === alvo.codigo : r.destino === alvo.atual);
  async function verificarAcesso() {
    const nivel = politica.issues[pedido.tipo];
    const login = e.sender.login;
    if (!politica.issues.ativa || nivel === 'nenhum' || e.sender.type !== 'User' ||
        typeof login !== 'string' || !/^[a-zA-Z0-9-]+$/.test(login))
      throw Error('Operação desabilitada ou conta não autorizada.');
    const caminho = '/collaborators/' + encodeURIComponent(login);
    let proprietario = false, colaborador = false, mantenedor = false;
    if (nivel === 'proprietario') {
      const repo = await api('');
      proprietario = id(repo.id) === id(e.repository.id) &&
        repo.owner.type === 'User' && id(repo.owner.id) === ator;
    }
    // A leitura pública não comprova vínculo. Vincule a consulta pelo login
    // ao ID do evento e confirme a associação separadamente da escrita.
    if (nivel === 'colaborador' || (!anterior && registro && registro.titular !== ator)) {
      const permissao = await api(caminho + '/permission');
      if (id(permissao.user.id) !== ator) throw Error('Identidade do colaborador divergente.');
      colaborador = await api(caminho, true);
      mantenedor = colaborador && (permissao.user.permissions?.push === true ||
        ['admin','write'].includes(permissao.permission));
    }
    const acesso = { ator, autenticado:true, colaborador, proprietario };
    exigirIssue(politica, pedido.tipo, ator, acesso);
    return { acesso, mantenedor };
  }
  const prova = await verificarAcesso();
  const base = basePages(env('PAGES_URL')).href;
  const inventario = await inventariar();
  const {ocupados,manuais} = inventario;
  const novo = await aplicarIssue(estado,pedido,{repo:e.repository.full_name,issue:id(atual.id),numero:atual.number,
    titular:id(atual.user.id),ator,...prova,revisao:e.issue.updated_at,
    politica,
    ocupados,manuais,base});
  const op = novo.operacoes.find(o=>o.issue === id(atual.id));
  if (!op) throw Error('Operação ausente após a validação do pedido.');
  if (gravar && !anterior) {
    await gravarEstado(estado,novo,async () => {
      const revista = await conferirIssue();
      return revista.updated_at === e.issue.updated_at && isDeepStrictEqual(await verificarAcesso(), prova) &&
        isDeepStrictEqual(await lerGestao(), politica) &&
        isDeepStrictEqual(await inventariar(),inventario);
    });
  }
  console.log('Pedido verificado para ' + op.codigo + '.');
}
async function confirmar(base:string) {
  const e = await evento();
  const atual = await api('/issues/' + e.issue.number);
  if (atual.state !== 'open' || atual.title !== e.issue.title || (atual.body ?? '') !== (e.issue.body ?? ''))
    throw Error('A solicitação mudou antes da confirmação. Confira a revisão atual.');
  const estado = await carregarEstado(true);
  const op = estado.operacoes.find(o=>o.issue === id(e.issue.id) && o.repo === e.repository.full_name);
  if (!op) throw Error('O pedido ainda não foi integrado ao branch publicado.');
  const corrente = estado.registros.find(r=>r.codigo === op.codigo);
  if ((corrente?.destino ?? null) !== op.destino) throw Error('Uma revisão posterior modificou o cadastro.');
  const raiz = basePages(base);
  const { shards } = await projetarDados(estado, await inventariar(), raiz.href);
  const revisao = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const projecoes = perfisDePublicacao(perfil.banco).map(banco => {
    const caminho = arquivoDoCodigoBanco(op.codigo,banco);
    if (!caminho) throw Error('Código sem caminho de publicação.');
    const esperado = shards.get(caminho);
    if (corrente && !esperado) throw Error('O cadastro ativo não possui shard de publicação.');
    const url = new URL(caminho,raiz);
    url.searchParams.set('revisao',revisao);
    return {url,esperado};
  });
  // Não combine respostas de revisões diferentes durante a propagação no Pages.
  for (let i=0;i<12;i++) {
    let completa = true;
    for (const {url,esperado} of projecoes) {
      try {
        const resposta = await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000)});
        completa = esperado
          ? resposta.status === 200 && Buffer.from(await resposta.arrayBuffer()).equals(esperado)
          : [404,410].includes(resposta.status);
        if (!resposta.bodyUsed) await resposta.body?.cancel().catch(()=>{});
      } catch (erro) {
        if (!(erro instanceof TypeError || (erro instanceof DOMException && erro.name === 'TimeoutError'))) throw erro;
        completa = false;
      }
      if (!completa) break;
    }
    if (completa) {
      const destino = new URL(op.codigo,raiz);
      await writeFile(join(env('RUNNER_TEMP'),'resposta-caminus.md'),
        (corrente ? 'Link publicado: ' : 'Remoção publicada: ') + destino.href + '\n');
      return;
    }
    if (i < 11) await esperar(4000);
  }
  throw Error('O Pages ainda não confirmou o shard esperado. Reexecute todos os jobs.');
}
const [acao,...args] = process.argv.slice(2);
try {
  if (acao === 'montar' && args.length >= 1 && args.length <= 2) await montar(args[0],args[1]);
  else if (acao === 'validar' || acao === 'aplicar') await solicitar(acao === 'aplicar');
  else if (acao === 'confirmar' && args.length === 1) await confirmar(args[0]);
  else if (acao === 'selecionar-github' && args.length === 0) {
    console.log(JSON.stringify(await selecionarCanalGitHub(process.env)));
  } else if (acao === 'lote-github' && args.length === 0) {
    const resposta = await canalGitHub(process.stdin, process.env);
    console.log(JSON.stringify(resposta));
    if (resposta.publicacao === 'nao_aplicavel') process.exitCode = 1;
  } else if (acao === 'formatar-manual' && (args.length === 1 || (args.length === 2 && args[1] === '--a1'))) {
    console.log(serializarDestinoManual(args[0], perfil.dados, args[1] === '--a1'));
  } else throw Error('Uso: caminus.mjs montar <estágio> [URL Pages] | validar | aplicar | confirmar <URL Pages> | selecionar-github | lote-github | formatar-manual <URL> [--a1]');
} catch (erro) {
  // No comentário público, exponha apenas diagnóstico sem dados da Issue, credenciais ou destinos.
  const msg = erro instanceof Error ? erro.message.replace(/https?:\/\/\S+/gi,'[URL]') : 'Falha na operação.';
  console.error(msg);
  process.exitCode = 1;
}
