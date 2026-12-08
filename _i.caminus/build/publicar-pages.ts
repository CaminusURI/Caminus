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
