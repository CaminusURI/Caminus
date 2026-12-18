import { aplicarLote } from "./aplicar-lote.ts";
import { consultarGitHub } from "./consultar-github.ts";
import { validarPolitica } from "./origem.ts";
import { lerLote } from "../nucleo/entrada.ts";

/**
 * O executor fornece a política externa e os bytes originais do artefato JSON.
 * Cada gravação exige uma segunda prova sob trava. O reenvio sem escrita
 * só precisa da primeira verificação. A operação identifica a execução.
 */
export async function aplicarGitHub(
  bytes: Uint8Array,
  base: string,
  aceitaEm: string,
  repositorio: string,
  execucao: string,
  artefato: string,
  token: string,
  lerPolitica: () => Promise<unknown>
) {
  return aplicarLote(
    bytes,
    base,
    aceitaEm,
    async (copia: Uint8Array) => {
      const politica = structuredClone(validarPolitica(await lerPolitica()));
      const prova = await consultarGitHub(
        politica,
        repositorio,
        execucao,
        artefato,
        copia,
        token
      );

      const lote = lerLote(copia);
      if (lote === null || lote.operacao !== prova.execucao) {
        throw new Error("recusado");
      }

      // Impede aceitar duas provas válidas para políticas distintas na mesma transação.
      return { ...prova, politica };
    }
  );
}
