import { contextoAtivo } from "./autoridade.ts";
import { normalizarLote } from "./normalizar.ts";
import { identificar } from "./identidade.ts";
import { projetar } from "./candidato.ts";
import { reunir } from "./acervo.ts";

const DISCRIMINANTES = {
  INVALIDO: "invalido",
  RECUSADO: "recusado",
  CONFLITO: "conflito",
  REPETIDO: "repetido",
  NOVO: "novo"
} as const;

/** Projeta uma revisão isolada. O executor deve revalidar a origem e a
 * revisão administrativa antes de persistir o resultado. */
export async function preparar(
  bytes: Uint8Array,
  x: {
    contexto: unknown;
    revisao: string;
    historico: ReadonlyMap<string, string>;
    proximo: string;
    vinculos: Parameters<typeof projetar>[2];
    acervo: Omit<Parameters<typeof reunir>[0], "vinculos">;
  }
): Promise<
  | { situacao: typeof DISCRIMINANTES.REPETIDO; chave: string; hash: string }
  | {
      situacao: typeof DISCRIMINANTES.NOVO;
      chave: string;
      hash: string;
      lote: NonNullable<ReturnType<typeof normalizarLote>>;
      candidato: ReturnType<typeof projetar>;
      pares: ReturnType<typeof reunir>;
    }
> {
  // Normalizar lote
  const lote = normalizarLote(bytes);
  if (lote === null) {
    throw new Error(DISCRIMINANTES.INVALIDO);
  }

  // Validar contexto ativo
  if (!contextoAtivo(x.contexto)) {
    throw new Error(DISCRIMINANTES.RECUSADO);
  }

  // Validar revisão
  if (lote.revisao !== x.revisao) {
    throw new Error(DISCRIMINANTES.RECUSADO);
  }

  // Validar base de acervo presente e não vazia
  if (typeof x.acervo.base !== "string" || x.acervo.base.trim() === "") {
    throw new Error(DISCRIMINANTES.RECUSADO);
  }

  // Não combinar a chave de uma instalação com os vínculos, as permissões
  // ou as reservas de outra revisão enquanto o resumo é calculado.
  const { contexto, vinculos, acervo, proximo } = structuredClone({
    contexto: x.contexto, vinculos: x.vinculos, acervo: x.acervo, proximo: x.proximo
  });
  const identificacao = await identificar(contexto.instalacao, lote, x.historico);

  if (identificacao.situacao === DISCRIMINANTES.REPETIDO) {
    return {
      situacao: DISCRIMINANTES.REPETIDO,
      chave: identificacao.chave,
      hash: identificacao.hash
    };
  }

  if (identificacao.situacao === DISCRIMINANTES.CONFLITO) {
    throw new Error(DISCRIMINANTES.CONFLITO);
  }

  try {
    const candidato = projetar(contexto, lote, vinculos, proximo, acervo.ocupados);
    const pares = reunir({ ...acervo, vinculos: candidato.vinculos });
    return {
      situacao: DISCRIMINANTES.NOVO,
      chave: identificacao.chave,
      hash: identificacao.hash,
      lote,
      candidato,
      pares
    };
  } catch {
    throw new Error(DISCRIMINANTES.RECUSADO);
  }
}
