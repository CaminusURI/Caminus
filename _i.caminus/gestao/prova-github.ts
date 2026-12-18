import { exigirCamposGitHub, idGitHub, lerArtefato } from "./artefato.ts";
import { verificarOrigem } from "./origem.ts";

/** Confronta as respostas REST autenticadas com a política e o arquivo bruto. */
export function provarGitHub(
  p: unknown,
  run: unknown,
  ramo: unknown,
  artefato: unknown,
  bytes: Uint8Array
): { contexto: unknown; revisao: string; execucao: string; artefato: string; sha256: string } {
  const a = lerArtefato(artefato);

  if (!(bytes instanceof Uint8Array) || bytes.byteLength !== a.tamanho) {
    throw new Error("recusado");
  }

  exigirCamposGitHub(run, ["event", "status", "conclusion", "id", "repository",
    "head_repository", "head_sha", "head_branch", "workflow_id"]);
  const { event, status, conclusion, id, repository, head_repository, head_sha, head_branch, workflow_id } = run;

  if (event !== "push" || status !== "completed" || conclusion !== "success") {
    throw new Error("recusado");
  }

  exigirCamposGitHub(repository, ["id"]);
  exigirCamposGitHub(head_repository, ["id"]);
  const repoId = idGitHub(repository.id);
  const headRepoId = idGitHub(head_repository.id);

  if (repoId !== headRepoId || repoId !== a.repo) {
    throw new Error("recusado");
  }

  if (typeof head_sha !== "string" || head_sha !== a.revisao) {
    throw new Error("recusado");
  }

  exigirCamposGitHub(ramo, ["name", "protected", "commit"]);
  const { name, protected: protegida, commit } = ramo;
  exigirCamposGitHub(commit, ["sha"]);
  if (typeof head_branch !== "string" || name !== head_branch || "refs/heads/" + head_branch !== a.ref) {
    throw new Error("recusado");
  }

  // verificarOrigem exige proteção, ponta atual, mesma execução e resumo exato dos bytes.
  const dadosOrigem = {
    repo: a.repo,
    workflow: idGitHub(workflow_id),
    ref: a.ref,
    escopo: a.nome,
    protegida,
    revisao: a.revisao,
    ponta: commit.sha,
    execucao: idGitHub(id),
    artefatoExecucao: a.execucao,
    sha256: a.sha256
  };

  const resultado = verificarOrigem(p, dadosOrigem, bytes);

  return {
    contexto: resultado.contexto,
    revisao: resultado.revisao,
    execucao: a.execucao,
    artefato: a.id,
    sha256: a.sha256
  };
}
