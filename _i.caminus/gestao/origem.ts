import { contextoAtivo } from "../nucleo/autoridade.ts";
import { campos, identificador } from "../nucleo/campos.ts";
import { createHash } from "node:crypto";

function decimal(valor: unknown): valor is string {
  return typeof valor === "string" && /^[1-9][0-9]*$/.test(valor);
}

function referencia(valor: unknown): boolean {
  const prefixo = "refs/heads/";
  return typeof valor === "string" && valor.startsWith(prefixo) &&
    valor.slice(prefixo.length).split("/").every(segmento =>
      /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(segmento) &&
      !segmento.includes("..") && !segmento.endsWith(".lock") && !segmento.endsWith("."));
}

export function validarPolitica(p: unknown) {
  if (!campos(p, ["contexto", "repo", "workflow", "ref", "escopo"])) throw new Error("recusado");
  const { contexto, repo, workflow, ref, escopo } = p;
  if (!contextoAtivo(contexto) || !decimal(repo) || !decimal(workflow) ||
      typeof ref !== "string" || !referencia(ref) || !identificador(escopo)) {
    throw new Error("recusado");
  }
  return { contexto, repo, workflow, ref, escopo };
}

/**
 * O executor fornece a configuração administrativa e a prova já autenticada
 * fora do conteúdo editorial. Conferir o artefato bruto antes da extração.
 */
export function verificarOrigem(p: unknown, o: unknown, bytes: Uint8Array) {
  const { contexto, repo, workflow, ref, escopo } = validarPolitica(p);
  if (!campos(o, ["repo", "workflow", "ref", "escopo", "protegida", "revisao", "ponta",
        "execucao", "artefatoExecucao", "sha256"])) {
    throw new Error("recusado");
  }

  if (repo !== o.repo || workflow !== o.workflow || ref !== o.ref || escopo !== o.escopo) {
    throw new Error("recusado");
  }

  const { protegida, revisao, ponta, execucao, artefatoExecucao, sha256 } = o;
  if (protegida !== true || typeof revisao !== "string" || !/^[a-f0-9]{40}$/.test(revisao) ||
      revisao !== ponta || !decimal(execucao) || execucao !== artefatoExecucao) {
    throw new Error("recusado");
  }

  if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
    throw new Error("recusado");
  }

  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== sha256) {
    throw new Error("recusado");
  }

  return { contexto: structuredClone(contexto), revisao };
}
