import type { Lote, Item } from "./lote.ts";
import { lerLote } from "./entrada.ts";
import perfil from "../config/caminus.json" with { type: "json" };
import { canonizarDestino } from "../produto/src/destino.ts";
import { classificarRota } from "../produto/src/rotas.ts";

/**
 * Normaliza um lote de itens em bytes.
 * Retorna null se houver qualquer erro ou entrada inválida.
 * Preserva ordem e propriedades dos itens válidos.
 */
export function normalizarLote(bytes: Uint8Array): Lote | null {
  try {
    const lote = lerLote(bytes);
    if (lote === null) {
      return null;
    }

    // Validação estrutural básica antes de processar itens
    if (!Array.isArray(lote.itens)) {
      return null;
    }

    const itensNormalizados: Item[] = [];
    const destinosCanonicos = new Set<string>();
    const caminhosNormalizados = new Set<string>();

    for (const item of lote.itens) {
      // Itens do tipo "remover" são preservados intactos
      if (item.acao === "remover") {
        itensNormalizados.push(item);
        continue;
      }

      // Só sincronizar precisa processamento
      if (item.acao !== "sincronizar") {
        return null;
      }

      // Canonizar destino
      let destinoCanonico: string;
      try {
        destinoCanonico = canonizarDestino(item.destino);
      } catch {
        return null;
      }

      // Verificar repetição de destino canônico
      if (destinosCanonicos.has(destinoCanonico)) {
        return null;
      }
      destinosCanonicos.add(destinoCanonico);

      // Processar caminho se presente
      let itemNormalizado: Item;
      if (item.caminho !== undefined) {
        // Normalizar rota com classificarRota
        const caminhoEntrada = item.caminho.startsWith("/") ? item.caminho : "/" + item.caminho;
        const rota = classificarRota(caminhoEntrada, { ...perfil, basePublica: "/" });
        if (rota === null || rota.modalidade !== "manual") {
          return null;
        }
        const caminhoNormalizado = rota.codigo;

        // Verificar repetição de caminho normalizado
        if (caminhosNormalizados.has(caminhoNormalizado)) {
          return null;
        }
        caminhosNormalizados.add(caminhoNormalizado);

        itemNormalizado = {
          ...item,
          destino: destinoCanonico,
          caminho: caminhoNormalizado
        };
      } else {
        // Sem caminho, apenas canonizar destino
        itemNormalizado = {
          ...item,
          destino: destinoCanonico
        };
      }

      itensNormalizados.push(itemNormalizado);
    }

    // Preservar propriedades do lote sem normalizar
    return {
      versao: lote.versao,
      operacao: lote.operacao,
      revisao: lote.revisao,
      modo: lote.modo,
      itens: itensNormalizados
    };
  } catch {
    return null;
  }
}
