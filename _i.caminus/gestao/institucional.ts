import { isDeepStrictEqual } from "node:util";
import { contextoAtivo } from "../nucleo/autoridade.ts";
import { preparar } from "../nucleo/transacao.ts";
import { reconciliarEstado, type Estado, type EstadoIntegrado } from "./operacoes.ts";

/** Constrói uma revisão em memória. O executor autentica a origem e deve
 * revalidar a delegação e a revisão de base antes da gravação. */
export async function integrarLote(
  estado: Estado | EstadoIntegrado,
  bytes: Uint8Array,
  x: {
    contexto: unknown;
    revisao: string;
    aceitaEm: string;
    acervo: Omit<Parameters<typeof preparar>[1]["acervo"], "registros">;
  }
): Promise<{ estado: EstadoIntegrado; resultado: "aplicado" | "inalterado" | "repetido"; indice: number }> {
  if (!contextoAtivo(x.contexto)) {
    throw new Error("recusado");
  }

  // Fixar a mesma revisão para o lote e para os dados administrativos.
  const estadoCopia = structuredClone(estado);
  const bytesCopia = structuredClone(bytes);
  const xCopia = structuredClone({ ...x, contexto: x.contexto });

  const diario = await reconciliarEstado(estadoCopia);

  const preparo = await preparar(bytesCopia, {
    contexto: xCopia.contexto,
    revisao: xCopia.revisao,
    historico: diario.historico,
    proximo: estadoCopia.proximo,
    vinculos: diario.vinculos,
    acervo: {
      ...xCopia.acervo,
      registros: estadoCopia.registros,
    },
  });

  if (preparo.situacao === "repetido") {
    // Uma repetição pode identificar um evento anterior a uma remoção.
    // Devolver a revisão atual, sem restaurar os vínculos daquela época.
    if (estadoCopia.versao !== 2) throw new Error("falha");
    const indice = estadoCopia.eventos.findIndex(evento =>
      JSON.stringify([evento.instalacao, evento.lote.revisao, evento.lote.operacao]) === preparo.chave
    );
    if (indice === -1) throw new Error("falha");
    return { estado: estadoCopia, resultado: "repetido", indice };
  }

  const { candidato, lote, hash } = preparo;
  const eventos = estadoCopia.versao === 2 ? estadoCopia.eventos : [];
  const novoEstado: EstadoIntegrado = {
    ...estadoCopia,
    versao: 2,
    proximo: candidato.proximo,
    // O estado global registra também o motivo. No evento bastam os códigos.
    lacunas: estadoCopia.lacunas.concat(candidato.lacunas),
    eventos: [...eventos, {
      instalacao: xCopia.contexto.instalacao,
      lote,
      hash,
      inicio: estadoCopia.proximo,
      codigos: candidato.codigos,
      lacunas: candidato.lacunas.map(l => l.codigo),
      aceitaEm: xCopia.aceitaEm,
    }],
  };

  const diarioFinal = await reconciliarEstado(novoEstado);
  if (!isDeepStrictEqual(diarioFinal.vinculos, candidato.vinculos)) throw new Error("falha");
  return {
    estado: novoEstado,
    resultado: isDeepStrictEqual(diario.vinculos, candidato.vinculos) ? "inalterado" : "aplicado",
    indice: eventos.length,
  };
}
