import { campos, identificador } from "../nucleo/campos.ts";
import { serializarInventario } from "../nucleo/inventario.ts";

/** Associa somente configurações próprias a destinos já verificados, na ordem do build. */
function extrairPublicados(
  destinos: ReadonlyMap<string, string>,
  metadados: object
): Array<{ tipo: string; id: string; destino: string; caminho?: string }> {
  const publicados: Array<{ tipo: string; id: string; destino: string; caminho?: string }> = [];
  for (const [rota, destino] of destinos) {
    const desc = Object.getOwnPropertyDescriptor(metadados, rota);
    if (!desc?.enumerable || !Object.hasOwn(desc, "value")) throw new Error("invalido");
    const meta: unknown = desc.value;
    if (meta === false) continue;
    if (!campos(meta, ["id", "tipo", "caminho"], true) || !Object.hasOwn(meta, "id")) {
      throw new Error("invalido");
    }
    const id: unknown = Object.getOwnPropertyDescriptor(meta, "id")?.value;
    const tipo: unknown = Object.hasOwn(meta, "tipo")
      ? Object.getOwnPropertyDescriptor(meta, "tipo")?.value
      : "pagina";
    if (!identificador(id) || !identificador(tipo)) throw new Error("invalido");
    const item: { tipo: string; id: string; destino: string; caminho?: string } = {
      tipo,
      id,
      destino
    };
    if (Object.hasOwn(meta, "caminho")) {
      const caminho: unknown = Object.getOwnPropertyDescriptor(meta, "caminho")?.value;
      if (!identificador(caminho)) throw new Error("invalido");
      item.caminho = caminho;
    }
    publicados.push(item);
  }
  return publicados;
}

/**
 * Produz o inventário sem inferir exclusões. Cada rota exige metadados ou false.
 * O núcleo recebe as remoções originais e recusa conflitos ou campos indevidos.
 * Qualquer divergência interrompe o lote sem expor a configuração editorial.
 */
export function inventariarRotas(
  destinos: ReadonlyMap<string, string>,
  metadados: unknown,
  operacao: string,
  revisao: string,
  remover: unknown
): Uint8Array {
  try {
    if (typeof metadados !== "object" || metadados === null || Array.isArray(metadados)) {
      throw new Error("invalido");
    }
    const prototipo = Object.getPrototypeOf(metadados);
    if (prototipo !== null && prototipo !== Object.prototype) throw new Error("invalido");
    // Com chaves únicas no Map, a cardinalidade e a conferência por rota bastam.
    if (Reflect.ownKeys(metadados).length !== destinos.size) throw new Error("invalido");
    const publicados = extrairPublicados(destinos, metadados);
    return serializarInventario(operacao, revisao, publicados, remover);
  } catch {
    throw new Error("invalido");
  }
}
