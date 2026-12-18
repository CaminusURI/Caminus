import type { Lote } from "./lote.ts";

/**
 * Recebe um lote v1 de lerLote, a instalação autenticada e um histórico estável.
 * A classificação não modifica o histórico. O executor revalida a revisão ao gravar.
 */
export async function identificar(
  instalacao: string,
  lote: Lote,
  historico: ReadonlyMap<string, string>
): Promise<{ chave: string; hash: string; situacao: "novo" | "repetido" | "conflito" }> {
  // Chave exata conforme especificado
  const chave = JSON.stringify([instalacao, lote.revisao, lote.operacao]);

  // Constrói o JSON canônico compacto do lote com ordem fixa de chaves
  const ordenarItem = (item: unknown): unknown => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return item;
    const obj = item as Record<string, unknown>;
    // Ordem: acao, caminho (se presente), destino, id, tipo
    const chaves = ["acao", "caminho", "destino", "id", "tipo"] as const;
    const resultado: Record<string, unknown> = {};
    for (const k of chaves) {
      if (Object.hasOwn(obj, k)) {
        resultado[k] = obj[k];
      }
    }
    return resultado;
  };

  const ordenarLote = (obj: unknown): unknown => {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return obj;
    const o = obj as Record<string, unknown>;
    // Ordem: itens, modo, operacao, revisao, versao
    const chaves = ["itens", "modo", "operacao", "revisao", "versao"] as const;
    const resultado: Record<string, unknown> = {};
    for (const k of chaves) {
      if (Object.hasOwn(o, k)) {
        if (k === "itens" && Array.isArray(o.itens)) {
          resultado.itens = o.itens.map(ordenarItem);
        } else {
          resultado[k] = o[k];
        }
      }
    }
    return resultado;
  };

  const loteCanônico = ordenarLote(lote);
  const jsonCompacto = JSON.stringify(loteCanônico);

  // Hash SHA-256 em hexadecimal minúsculo
  const encoder = new TextEncoder();
  const buffer = encoder.encode(jsonCompacto);
  // Ler só a entrada relevante na mesma revisão do lote, antes de ceder
  // o controle ao chamador. Nenhuma leitura do histórico depois do await.
  const hashExistente = historico.get(chave);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
  const hash = Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  // Determina situação com base no histórico
  let situacao: "novo" | "repetido" | "conflito";
  if (hashExistente === undefined) {
    situacao = "novo";
  } else if (hashExistente === hash) {
    situacao = "repetido";
  } else {
    situacao = "conflito";
  }

  return { chave, hash, situacao };
}
