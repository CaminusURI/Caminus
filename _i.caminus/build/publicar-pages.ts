import { execFile } from 'node:child_process';
import { setTimeout as aguardar } from 'node:timers/promises';
import { promisify } from 'node:util';

type GithubCli = (args: string[]) => Promise<string>;

/** Devolve o ID do despacho recebido pelo GitHub para a revisão solicitada. */
async function despachar(revisao: string, branch: string, gh: GithubCli, versao?: string): Promise<number> {
  if (!/^[0-9a-f]{40}$/.test(revisao) || !branch) throw new Error('Revisão ou branch ausente ou inválido.');
  const workflow = versao === undefined ? 'publicar.yml' : 'release-produto.yml';
  const resposta = await gh([
    'api', '--method', 'POST', 'repos/{owner}/{repo}/actions/workflows/' + workflow + '/dispatches',
    '-H', 'X-GitHub-Api-Version: 2026-03-10', '-f', 'ref=' + branch, '-f', 'inputs[revisao]=' + revisao,
    ...(versao === undefined ? [] : ['-f', 'inputs[versao]=' + versao]),
  ]);
  const id = JSON.parse(resposta).workflow_run_id;
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('O GitHub não identificou a execução de ' + workflow);
  return id;
}

export function despacharPages(revisao: string, branch: string, gh: GithubCli): Promise<number> {
  return despachar(revisao, branch, gh);
}

async function acompanhar(id: number, revisao: string, gh: GithubCli): Promise<number> {
  console.log('Execução ' + id + ' para ' + revisao);
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      await gh(['run', 'watch', String(id), '--exit-status']);
      break;
    } catch (erro) {
      if (tentativa === 3 || !(erro instanceof Error) || !erro.message.includes('failed to get run: HTTP 404')) throw erro;
      await aguardar(1000);
    }
  }
  const dados = await gh(['run', 'view', String(id), '--json', 'headSha,status,conclusion']);
  const estado = JSON.parse(dados);
  if (estado.headSha !== revisao || estado.status !== 'completed' || estado.conclusion !== 'success') {
    throw new Error('A execução ' + id + ' não confirmou a publicação da revisão ' + revisao);
  }
  return id;
}

export async function publicarPages(revisao: string, branch: string, gh: GithubCli): Promise<number> {
  return acompanhar(await despacharPages(revisao, branch, gh), revisao, gh);
}

export function validarVersaoProduto(versao: string): void {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao)) {
    throw new Error('A versão estável do produto deve ter o formato X.Y.Z.');
  }
}

export async function publicarRelease(revisao: string, branch: string, gh: GithubCli, versao: string): Promise<number> {
  validarVersaoProduto(versao);
  return acompanhar(await despachar(revisao, branch, gh, versao), revisao, gh);
}

export async function publicarCheckout(raiz: string, versao?: string): Promise<void> {
  const executar = promisify(execFile);
  const opcoes = { cwd: raiz, windowsHide: true, timeout: 900_000 };
  if (versao !== undefined && (await executar('git', ['status', '--porcelain'], opcoes)).stdout.trim()) {
    throw new Error('O release do produto requer uma árvore Git limpa.');
  }
  const gh: GithubCli = async args => (await executar('gh', args, opcoes)).stdout.trim();
  const revisao = (await executar('git', ['rev-parse', 'HEAD'], opcoes)).stdout.trim();
  const branch = await gh(['repo', 'view', '--json', 'defaultBranchRef', '--jq', '.defaultBranchRef.name']);
  const id = versao === undefined ? await publicarPages(revisao, branch, gh) : await publicarRelease(revisao, branch, gh, versao);
  console.log('Publicação confirmada para ' + revisao + ' pela execução ' + id);
}
