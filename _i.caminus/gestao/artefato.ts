import { identificador } from "../nucleo/campos.ts";

/** Respostas REST podem ter campos adicionais. Os exigidos precisam ser dados próprios. */
export function exigirCamposGitHub(dado: unknown, chaves: readonly string[]): asserts dado is Record<string, unknown> {
  if (typeof dado !== "object" || dado === null || Array.isArray(dado)) throw new Error("recusado");
  for (const chave of chaves) {
    const campo = Object.getOwnPropertyDescriptor(dado, chave);
    if (!campo?.enumerable || !Object.hasOwn(campo, "value")) throw new Error("recusado");
  }
}

/** Não arredondar IDs recebidos em texto nem recuperar números já imprecisos. */
export function idGitHub(valor: unknown): string {
  if (typeof valor === "string" && /^[1-9][0-9]*$/.test(valor)) return valor;
  if (inteiroSeguroPositivo(valor)) return String(valor);
  throw new Error("recusado");
}

function hex40(valor: unknown): valor is string {
  return typeof valor === "string" && /^[a-f0-9]{40}$/.test(valor);
}

function sha256digest(valor: unknown): valor is string {
  return typeof valor === "string" && /^sha256:[a-f0-9]{64}$/.test(valor);
}

function inteiroSeguroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0;
}

export function lerArtefato(dado: unknown) {
  exigirCamposGitHub(dado, ["id", "name", "size_in_bytes", "digest", "expired", "workflow_run"]);
  const { id, name, size_in_bytes, digest, expired, workflow_run } = dado;

  if (expired !== false) {
    throw new Error("recusado");
  }

  if (!sha256digest(digest)) {
    throw new Error("recusado");
  }

  const sha256 = digest.slice(7);

  if (!inteiroSeguroPositivo(size_in_bytes)) {
    throw new Error("recusado");
  }

  if (!identificador(name)) {
    throw new Error("recusado");
  }

  const idStr = idGitHub(id);

  exigirCamposGitHub(workflow_run, ["id", "repository_id", "head_repository_id", "head_branch", "head_sha"]);
  const { id: execucaoId, repository_id, head_repository_id, head_branch, head_sha } = workflow_run;

  const execucao = idGitHub(execucaoId);
  const repo = idGitHub(repository_id);
  const headRepo = idGitHub(head_repository_id);

  if (repo !== headRepo) {
    throw new Error("recusado");
  }

  if (!identificador(head_branch)) {
    throw new Error("recusado");
  }

  const ref = "refs/heads/" + head_branch;

  if (!hex40(head_sha)) {
    throw new Error("recusado");
  }

  const revisao = head_sha;

  return { id: idStr, nome: name, tamanho: size_in_bytes, sha256, execucao, repo, ref, revisao };
}
