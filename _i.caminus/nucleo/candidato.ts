import type { Lote } from "./lote.ts";
import type { Vinculo } from "./plano.ts";
import { planejarAutorizado } from "./plano.ts";
import { alocar } from "./alocacao.ts";

/**
 * Projeta um lote canônico sobre vínculos reconciliados, sem persistir.
 * O executor ainda precisa conferir o histórico, o acervo nativo,
 * os laços e a revisão administrativa antes de gravar.
 */
export function projetar(
  contexto: { instalacao: string; ativa: boolean; permissoes: Partial<Record<"criar" | "alterar" | "remover", boolean>> },
  lote: Lote,
  vinculos: readonly Vinculo[],
  proximo: string,
  ocupados: readonly string[]
): { vinculos: Vinculo[]; proximo: string; lacunas: Array<{ codigo: string; motivo: "ocupado-na-raiz" }>; codigos: string[] } {
  // Primeiro, planejar autorizado (propaga erros sem resultado parcial)
  const decisoes = planejarAutorizado(contexto, lote, vinculos);

  // Copiar apenas os cinco campos do vínculo, inclusive para os itens ausentes.
  const vinculosMap = new Map<string, Vinculo>();
  for (const { instalacao, tipo, id, codigo, destino } of vinculos) {
    const chave = JSON.stringify([instalacao, tipo, id]);
    vinculosMap.set(chave, { instalacao, tipo, id, codigo, destino });
  }

  // Nomes físicos têm equivalências de caixa tratadas pelo alocador. Códigos
  // distribuídos são sensíveis à caixa e rotas manuais já chegam normalizadas.
  // Não liberar um código removido para outra entidade no mesmo lote.
  const codigosExistentes = new Set(vinculos.map(v => v.codigo));
  if (codigosExistentes.size !== vinculos.length) throw new Error("Código repetido no estado.");

  const codigos: string[] = [];
  const lacunasTotais: Array<{ codigo: string; motivo: "ocupado-na-raiz" }> = [];
  let proximoValor = proximo;

  // Processar cada item do lote
  for (const [i, item] of lote.itens.entries()) {
    const decisao = decisoes[i];
    const chave = JSON.stringify([contexto.instalacao, item.tipo, item.id]);
    const vinculoExistente = vinculosMap.get(chave);

    if (item.acao === "remover") {
      if (decisao !== "remover" || !vinculoExistente) throw new Error("Remoção sem vínculo.");
      codigos.push(vinculoExistente.codigo);
      vinculosMap.delete(chave);
      continue;
    }

    let codigo: string;
    if (decisao === "manter" || decisao === "alterar") {
      if (!vinculoExistente) throw new Error("Vínculo ausente.");
      codigo = vinculoExistente.codigo;
    } else {
      if (decisao === "criar" && item.caminho === undefined) {
        const resultado = alocar(proximoValor, ocupados);
        codigo = resultado.codigo;
        proximoValor = resultado.proximo;
        for (const lacuna of resultado.lacunas) lacunasTotais.push(lacuna);
      } else if (item.caminho !== undefined &&
                 (decisao === "criar" || decisao === "trocar" || decisao === "trocar-e-alterar")) {
        codigo = item.caminho;
      } else {
        throw new Error("Decisão incompatível com o caminho.");
      }
      if (codigosExistentes.has(codigo)) throw new Error("Código já utilizado.");
      codigosExistentes.add(codigo);
    }

    // Atualizar uma chave existente no Map preserva a posição na coleção.
    vinculosMap.set(chave, {
      instalacao: contexto.instalacao, tipo: item.tipo, id: item.id, codigo, destino: item.destino
    });
    codigos.push(codigo);
  }

  const vinculosFinais = Array.from(vinculosMap.values());
  // Verificar destinos repetidos no conjunto final
  const destinos = new Set<string>();
  for (const v of vinculosFinais) {
    if (destinos.has(v.destino)) {
      throw new Error("Destino repetido no conjunto final.");
    }
    destinos.add(v.destino);
  }

  return {
    vinculos: vinculosFinais,
    proximo: proximoValor,
    lacunas: lacunasTotais,
    codigos
  };
}
