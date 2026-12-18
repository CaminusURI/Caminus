import { campos, identificador } from "./campos.ts";

const acoes = ["criar", "alterar", "remover"] as const;
type ContextoAtivo = {
  instalacao: string;
  ativa: true;
  permissoes: Partial<Record<typeof acoes[number], boolean>>;
};

/** Exige delegação ativa mesmo em inventários vazios e operações sem mudanças. */
export function contextoAtivo(contexto: unknown): contexto is ContextoAtivo {
  if (!campos(contexto, ["instalacao", "ativa", "permissoes"]) ||
      !identificador(contexto.instalacao) || contexto.ativa !== true) return false;
  const perms = contexto.permissoes;
  return campos(perms, acoes, true) && Object.values(perms).every(v => typeof v === "boolean");
}

/**
 * Política de _i.rcf/operacao/integracoes.md. O executor já autenticou a origem
 * e verificou o vínculo. Deve revalidá-los antes do commit. O contexto nunca
 * vem do conteúdo editorial e o titular é obtido do estado persistido.
 */
export function autorizar(
  contexto: unknown,
  acao: unknown,
  entidade: unknown,
  titular: unknown
): boolean {
  if (!contextoAtivo(contexto)) return false;
  const perms = contexto.permissoes;

  // Validação de ação
  if (acao !== "criar" && acao !== "alterar" && acao !== "remover") {
    return false;
  }

  if (!Object.hasOwn(perms, acao) || perms[acao] !== true) return false;
  if (!campos(entidade, ["tipo", "id"]) || !identificador(entidade.tipo) || !identificador(entidade.id)) return false;

  // Validação de titular
  if (acao === "criar") {
    // Criar exige titular estritamente null
    if (titular !== null) {
      return false;
    }
  } else {
    // Alterar e remover exigem titular persistido exato
    if (!campos(titular, ["canal", "instalacao", "tipo", "id"]) ||
        titular.canal !== "institucional" || titular.instalacao !== contexto.instalacao ||
        titular.tipo !== entidade.tipo || titular.id !== entidade.id) {
      return false;
    }
  }

  return true;
}
