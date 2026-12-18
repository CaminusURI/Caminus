import { campos, identificador } from "./campos.ts";

export type Lote = {
  versao: 1;
  operacao: string;
  revisao: string;
  modo: "incremental" | "inventario";
  itens: Item[];
};

export type Item =
  | { tipo: string; id: string; acao: "remover" }
  | { tipo: string; id: string; acao: "sincronizar"; destino: string; caminho?: string };

/**
 * Valida estrutura v1 de lote editorial.
 * Retorna false para entrada inválida, sem lançar.
 * Não valida semântica de URL/rota nem identidade da instalação.
 */
export function loteValido(obj: unknown): obj is Lote {
  if (!campos(obj, ["versao", "operacao", "revisao", "modo", "itens"])) {
    return false;
  }

  if (obj.versao !== 1 || !identificador(obj.operacao) || !identificador(obj.revisao)) {
    return false;
  }

  if (obj.modo !== "incremental" && obj.modo !== "inventario") {
    return false;
  }

  if (!Array.isArray(obj.itens)) {
    return false;
  }

  // Valida cada item e verifica unicidade de [tipo, id]
  const tuplas = new Set<string>();
  for (const item of obj.itens) {
    if (!validarItem(item, tuplas)) {
      return false;
    }
  }

  return true;
}

function validarItem(item: unknown, tuplas: Set<string>): item is Item {
  const obrigatorios = ["tipo", "id", "acao"];
  if (!campos(item, [...obrigatorios, "destino", "caminho"], true) ||
      !obrigatorios.every(chave => Object.hasOwn(item, chave)) ||
      !identificador(item.tipo) || !identificador(item.id)) {
    return false;
  }

  if (item.acao !== "remover" && item.acao !== "sincronizar") {
    return false;
  }

  // Verifica unicidade da tupla [tipo, id]
  const chave = JSON.stringify([item.tipo, item.id]);
  if (tuplas.has(chave)) {
    return false;
  }
  if (item.acao === "remover") {
    if (Object.hasOwn(item, "destino") || Object.hasOwn(item, "caminho")) return false;
  } else {
    if (!Object.hasOwn(item, "destino") || !identificador(item.destino)) return false;
    if (Object.hasOwn(item, "caminho") && !identificador(item.caminho)) return false;
  }

  tuplas.add(chave);
  return true;
}
