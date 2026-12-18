import type { Lote } from "./lote.ts";

/**
 * Vínculo entre uma instalação e um item do lote.
 * Representa o estado conhecido de um item em uma instalação específica.
 */
export type Vinculo = {
  instalacao: string;
  tipo: string;
  id: string;
  codigo: string;
  destino: string;
};

/**
 * Decisão de planejamento para um item do lote.
 */
export type Decisao =
  | "criar"
  | "manter"
  | "alterar"
  | "remover"
  | "trocar"
  | "trocar-e-alterar";

/**
 * Planeja ações para os itens de um lote com base nos vínculos conhecidos.
 *
 * Regras:
 * - Índice por chave JSON.stringify([instalacao, tipo, id]) do vínculo.
 * - Item remover sem vínculo => erro; com vínculo => "remover".
 * - Sincronizar sem vínculo => "criar".
 * - Com vínculo:
 *   - Troca se caminho informado e diferente de código (omissão conserva código).
 *   - Alteração se destino diferente.
 *   - Ambos => "trocar-e-alterar", só troca => "trocar", só alteração => "alterar", nenhum => "manter".
 * - Nunca inferir remoções por ausência, nem em modo inventario.
 * - Não muta entradas, não valida URL/caminho, não persiste.
 * - Transação deve conferir autorização, colisões e revisão.
 */
export function planejar(
  instalacao: string,
  lote: Lote,
  vinculos: readonly Vinculo[]
): Decisao[] {
  // Constrói índice de vínculos por [instalacao, tipo, id]
  const indice = new Map<string, Vinculo>();
  for (const v of vinculos) {
    const chave = JSON.stringify([v.instalacao, v.tipo, v.id]);
    if (indice.has(chave)) {
      throw new Error();
    }
    indice.set(chave, v);
  }

  const decisoes: Decisao[] = [];

  for (const item of lote.itens) {
    const chave = JSON.stringify([instalacao, item.tipo, item.id]);
    const vinculo = indice.get(chave);

    if (item.acao === "remover") {
      if (!vinculo) {
        throw new Error();
      }
      decisoes.push("remover");
      continue;
    }

    // sincronizar
    if (!vinculo) {
      decisoes.push("criar");
      continue;
    }

    const caminho = item.caminho;
    const destino = item.destino;
    const destinoDiferente = destino !== vinculo.destino;
    const trocaNecessaria = caminho !== undefined && caminho !== vinculo.codigo;

    if (trocaNecessaria && destinoDiferente) {
      decisoes.push("trocar-e-alterar");
    } else if (trocaNecessaria) {
      decisoes.push("trocar");
    } else if (destinoDiferente) {
      decisoes.push("alterar");
    } else {
      decisoes.push("manter");
    }
  }

  return decisoes;
}
