import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

type GithubCli = (args: string[]) => Promise<string>;

/** Devolve o ID do despacho recebido pelo GitHub para a revisão solicitada. */
export async function despacharPages(revisao: string, branch: string, gh: GithubCli): Promise<number> {
  if (!/^[0-9a-f]{40}$/.test(revisao) || !branch) throw new Error('Revisão ou branch ausente ou inválido.');
  const resposta = await gh([
    'api', '--method', 'POST', 'repos/{owner}/{repo}/actions/workflows/publicar.yml/dispatches',
    '-H', 'X-GitHub-Api-Version: 2026-03-10', '-f', 'ref=' + branch, '-f', 'inputs[revisao]=' + revisao,
  ]);
  const id = JSON.parse(resposta).workflow_run_id;
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error('O GitHub não identificou a execução do Pages.');
  return id;
}

export async function publicarPages(revisao: string, branch: string, gh: GithubCli): Promise<number> {
  const id = await despacharPages(revisao, branch, gh);
  console.log('Despacho do Pages ' + id + ' para ' + revisao);
  await gh(['run', 'watch', String(id), '--exit-status']);
  const dados = await gh(['run', 'view', String(id), '--json', 'headSha,status,conclusion']);
  const estado = JSON.parse(dados);
  if (estado.headSha !== revisao || estado.status !== 'completed' || estado.conclusion !== 'success') {
    throw new Error('A execução ' + id + ' não confirmou a publicação da revisão ' + revisao);
  }
  return id;
}

export async function publicarCheckout(raiz: string): Promise<void> {
  const executar = promisify(execFile);
  const opcoes = { cwd: raiz, windowsHide: true, timeout: 900_000 };
  const gh: GithubCli = async args => (await executar('gh', args, opcoes)).stdout.trim();
  const revisao = (await executar('git', ['rev-parse', 'HEAD'], opcoes)).stdout.trim();
  const branch = await gh(['repo', 'view', '--json', 'defaultBranchRef', '--jq', '.defaultBranchRef.name']);
  const id = await publicarPages(revisao, branch, gh);
  console.log('Publicação confirmada para ' + revisao + ' pela execução ' + id);
}
