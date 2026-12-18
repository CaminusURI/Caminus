import { capturarAstro } from "./captura.ts";
import { inventariarRotas } from "../inventario-rotas.ts";
import { campos } from "../../nucleo/campos.ts";

export async function prepararAstro(
  construir: Parameters<typeof capturarAstro>[0],
  carregar: () => unknown,
  ambiente: Record<string, string | undefined>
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

    const destinos = await capturarAstro(construir);
    const dados = carregar();

    if (!campos(dados, ["metadados", "remover"], false)) {
      throw new Error("invalido");
    }

    return inventariarRotas(destinos, dados.metadados, runId, sha, dados.remover);
  } catch {
    throw new Error("invalido");
  }
}
