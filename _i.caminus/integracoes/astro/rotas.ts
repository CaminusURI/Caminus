import { copiarLista } from "../../nucleo/inventario.ts";
import { campos } from "../../nucleo/campos.ts";
import { resolverPaginaAstro } from "./saidas.ts";

export async function listarRotasAstro(dir: URL, pages: unknown, formato: unknown): Promise<string[]> {
  try {
    if (!(dir instanceof URL)) throw new Error("invalido");
    const copia = new URL(dir.href);
    // Fixar as strings antes de aguardar o disco. O build ainda detém os objetos.
    const caminhos = copiarLista(pages).map(item => {
      if (!campos(item, ["pathname"])) throw new Error("invalido");
      const pathname: unknown = Object.getOwnPropertyDescriptor(item, "pathname")?.value;
      if (typeof pathname !== "string") throw new Error("invalido");
      return pathname;
    });
    if (caminhos.length === 0) throw new Error("invalido");

    const vistos = new Set<string>();
    for (const pathname of caminhos) {
      const rota = await resolverPaginaAstro(copia, pathname, formato);
      if (vistos.has(rota)) throw new Error("invalido");
      vistos.add(rota);
    }
    return [...vistos];
  } catch {
    throw new Error("invalido");
  }
}
