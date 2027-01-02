// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { criarLinks } from "../links.ts";
/** Também disponível por importação nos componentes estáticos do Astro. */
export { criarLinks as linksAstro };
import { capturarAstro, type Integracao } from "./captura.ts";
import { inventariarRotas } from "../inventario-rotas.ts";
import { campos } from "../../nucleo/campos.ts";

/** Entrega a consulta ao gerador antes da captura das rotas, sem estado global. */
export async function prepararAstro(
  construir: (integracao: Integracao, links?: ReturnType<typeof criarLinks>) => Promise<unknown>,
  carregar: () => unknown,
  ambiente: Record<string, string | undefined>,
  links?: unknown
): Promise<Uint8Array> {
  try {
    const runId = ambiente.GITHUB_RUN_ID;
    const sha = ambiente.GITHUB_SHA;

    if (typeof runId !== "string" || !/^\d+$/.test(runId) || runId.startsWith("0")) {
      throw new Error("invalido");
    }
    if (typeof sha !== "string" || sha.length !== 40 || !/^[a-f0-9]+$/.test(sha)) {
      throw new Error("invalido");
    }

    const consulta = links === undefined ? undefined : criarLinks(links);
    const destinos = await capturarAstro(integracao => construir(integracao, consulta));
    const dados = carregar();

    if (!campos(dados, ["metadados", "remover"], false)) {
      throw new Error("invalido");
    }

    return inventariarRotas(destinos, dados.metadados, runId, sha, dados.remover);
  } catch {
    throw new Error("invalido");
  }
}
