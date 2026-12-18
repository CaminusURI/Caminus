import { campos, identificador } from "./campos.ts";
import { lerLote } from "./entrada.ts";
import type { Item, Lote } from "./lote.ts";

// Copiar os descritores validados sem consultar o iterador fornecido pela entrada.
export function copiarLista(valor: unknown): unknown[] {
  if (!Array.isArray(valor) || Object.getPrototypeOf(valor) !== Array.prototype) {
    throw new Error("invalido");
  }
  const tamanho: unknown = Object.getOwnPropertyDescriptor(valor, "length")?.value;
  if (typeof tamanho !== "number" || Reflect.ownKeys(valor).length !== tamanho + 1) {
    throw new Error("invalido");
  }
  const copia: unknown[] = [];
  for (let i = 0; i < tamanho; i++) {
    const desc = Object.getOwnPropertyDescriptor(valor, i);
    if (!desc?.enumerable || !Object.hasOwn(desc, "value")) throw new Error("invalido");
    copia.push(desc.value);
  }
  return copia;
}

function texto(obj: object, chave: string): string {
  const valor: unknown = Object.getOwnPropertyDescriptor(obj, chave)?.value;
  if (!identificador(valor)) throw new Error("invalido");
  return valor;
}

export function serializarInventario(
  operacao: unknown, revisao: unknown, publicados: unknown, remocoes: unknown
): Uint8Array {
  try {
    if (!identificador(operacao) || !identificador(revisao)) throw new Error("invalido");
    const itens: Item[] = [];
    for (const pub of copiarLista(publicados)) {
      if (!campos(pub, ["tipo", "id", "destino", "caminho"], true)) throw new Error("invalido");
      const item: Item = {
        tipo: texto(pub, "tipo"),
        id: texto(pub, "id"),
        acao: "sincronizar",
        destino: texto(pub, "destino")
      };
      if (Object.hasOwn(pub, "caminho")) item.caminho = texto(pub, "caminho");
      itens.push(item);
    }

    for (const rem of copiarLista(remocoes)) {
      if (!campos(rem, ["tipo", "id"])) throw new Error("invalido");
      itens.push({ tipo: texto(rem, "tipo"), id: texto(rem, "id"), acao: "remover" });
    }

    const lote: Lote = { versao: 1, operacao, revisao, modo: "inventario", itens };
    const bytes = new TextEncoder().encode(JSON.stringify(lote));
    if (lerLote(bytes) === null) throw new Error("invalido");
    return bytes;
  } catch {
    throw new Error("invalido");
  }
}
