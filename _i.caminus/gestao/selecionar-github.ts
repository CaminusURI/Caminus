import { exigirCamposGitHub, idGitHub, lerArtefato } from "./artefato.ts";
import { validarPolitica } from "./origem.ts";

export async function selecionarGitHub(
  p: unknown,
  consultar: (caminho: string) => Promise<unknown>,
): Promise<{ execucao: string; artefato: string }> {
  const politica = structuredClone(validarPolitica(p));
  const { repo, workflow, ref, escopo } = politica;

  const ramo = ref.slice("refs/heads/".length);
  const b = encodeURIComponent(ramo);

  // Fixar a revisão uma vez. A autorização é revalidada ao aplicar o lote.
  const caminho1 = `branches/${b}`;
  const ramoDado = await consultar(caminho1);
  exigirCamposGitHub(ramoDado, ["name", "protected", "commit"]);
  const { name, protected: protegida, commit } = ramoDado;
  if (name !== ramo || protegida !== true) {
    throw new Error("recusado");
  }
  exigirCamposGitHub(commit, ["sha"]);
  const { sha } = commit;
  if (typeof sha !== "string" || !/^[a-f0-9]{40}$/.test(sha)) {
    throw new Error("recusado");
  }

  const caminho2 = `actions/workflows/${workflow}/runs?branch=${b}&event=push&head_sha=${sha}&per_page=2`;
  const runsDado = await consultar(caminho2);
  exigirCamposGitHub(runsDado, ["total_count", "workflow_runs"]);
  const { total_count, workflow_runs } = runsDado;
  if (total_count !== 1 || !Array.isArray(workflow_runs) || workflow_runs.length !== 1 || !Object.hasOwn(workflow_runs, 0)) {
    throw new Error("recusado");
  }
  const execucaoDado: unknown = workflow_runs[0];
  exigirCamposGitHub(execucaoDado, ["id", "event", "status", "conclusion", "head_branch", "head_sha", "workflow_id", "repository", "head_repository"]);
  const { event, status, conclusion, head_branch, head_sha, workflow_id, repository, head_repository } = execucaoDado;
  if (event !== "push" || status !== "completed" || conclusion !== "success" || head_branch !== ramo ||
      head_sha !== sha || idGitHub(workflow_id) !== workflow) {
    throw new Error("recusado");
  }
  exigirCamposGitHub(repository, ["id"]);
  exigirCamposGitHub(head_repository, ["id"]);
  const repoId = idGitHub(repository.id);
  const headRepoId = idGitHub(head_repository.id);
  if (repoId !== repo || headRepoId !== repo) {
    throw new Error("recusado");
  }
  const execucao = idGitHub(execucaoDado.id);

  const caminho3 = `actions/runs/${execucao}/artifacts?name=${encodeURIComponent(escopo)}&per_page=2`;
  const artifactsDado = await consultar(caminho3);
  exigirCamposGitHub(artifactsDado, ["total_count", "artifacts"]);
  const { total_count: totalArtefatos, artifacts } = artifactsDado;
  if (totalArtefatos !== 1 || !Array.isArray(artifacts) || artifacts.length !== 1 || !Object.hasOwn(artifacts, 0)) {
    throw new Error("recusado");
  }
  const a = lerArtefato(artifacts[0]);
  if (a.execucao !== execucao || a.revisao !== sha || a.nome !== escopo || a.ref !== ref || a.repo !== repo) {
    throw new Error("recusado");
  }

  return { execucao, artefato: a.id };
}
