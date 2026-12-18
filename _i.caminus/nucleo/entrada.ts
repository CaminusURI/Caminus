import { loteValido, type Lote } from "./lote.ts";

/**
 * Decodifica e valida um lote editorial UTF-8 v1 a partir de bytes.
 * Retorna null em QUALQUER erro, sem lançar, logs, I/O ou mutação.
 * Valida forma JSON UTF-8 estrita, chaves duplicadas (inclusive escapadas),
 * números arredondados e strings com surrogate isolado.
 */
export function lerLote(bytes: Uint8Array): Lote | null {
  // 1. Decodificação UTF-8 fatal
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }

  let obj: unknown;
  try {
    obj = JSON.parse(texto);
  } catch {
    return null;
  }

  if (!loteValido(obj)) return null;

  // JSON.parse preserva apenas a última ocorrência de cada chave. O esquema
  // fechado v1 só admite propriedades na raiz e nos objetos de itens.
  let chaves = Object.keys(obj).length;
  const isolado = /[\uD800-\uDFFF]/u;
  if (isolado.test(obj.operacao) || isolado.test(obj.revisao)) return null;
  for (const item of obj.itens) {
    chaves += Object.keys(item).length;
    for (const valor of Object.values(item)) {
      if (isolado.test(valor)) return null;
    }
  }
  return contarChavesNoTexto(texto) === chaves ? obj : null;
}

/** Após validar a sintaxe, confere os tokens que a conversão poderia ocultar. */
function contarChavesNoTexto(texto: string): number | null {
  let versaoEncontrada = false;
  let i = 0;
  let totalChaves = 0;
  const n = texto.length;

  while (i < n) {
    const c = texto[i];

    if (c === '"') {
      i++;
      // Pular conteúdo da string, respeitando escapes
      while (i < n) {
        const d = texto[i];
        if (d === '\\') {
          i += 2; // pula escape + próximo caractere
          continue;
        }
        if (d === '"') {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (c === ':') {
      totalChaves++;
    } else if (c === '1' && !versaoEncontrada) {
      // A versão é o único número de v1. Exigir o literal evita arredondamento.
      versaoEncontrada = true;
    } else if (!" \r\n\t,[]{}".includes(c)) {
      return null;
    }
    i++;
  }
  return versaoEncontrada ? totalChaves : null;
}
