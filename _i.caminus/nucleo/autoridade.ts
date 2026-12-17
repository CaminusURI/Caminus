const acoes = ["criar", "alterar", "remover"] as const;

// Aceita apenas dados simples equivalentes a um objeto JSON. Não invoca getters.
function campos(valor: unknown, nomes: readonly string[], opcionais = false): valor is Record<string, unknown> {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  const prototipo = Object.getPrototypeOf(valor);
  if (prototipo !== null && prototipo !== Object.prototype) return false;
  const chaves = Reflect.ownKeys(valor);
  if (!opcionais && chaves.length !== nomes.length) return false;
  return chaves.every(chave => {
    if (typeof chave !== "string" || !nomes.includes(chave)) return false;
    const campo = Object.getOwnPropertyDescriptor(valor, chave);
    return campo?.enumerable === true && Object.hasOwn(campo, "value");
  });
}

function identificador(valor: unknown): valor is string {
  return typeof valor === "string" && valor.length > 0 && valor.trim() === valor;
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
  if (!campos(contexto, ["instalacao", "ativa", "permissoes"]) ||
      !identificador(contexto.instalacao) || contexto.ativa !== true) return false;
  const perms = contexto.permissoes;
  if (!campos(perms, acoes, true) || Object.values(perms).some(v => typeof v !== "boolean")) return false;

  // Validação de ação
  if (acao !== "criar" && acao !== "alterar" && acao !== "remover") {
    return false;
  }

  if (Object.hasOwn(perms, acao) && perms[acao] !== true) return false;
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
