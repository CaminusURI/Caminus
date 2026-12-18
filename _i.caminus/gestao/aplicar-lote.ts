import { delegar, lerGestao } from "./permissoes.ts";
import { isDeepStrictEqual } from "node:util";
import { basePages, carregarEstado, inventariar } from "./instalacao.ts";
import { contextoAtivo } from "../nucleo/autoridade.ts";
import { identificador } from "../nucleo/campos.ts";
import { lerLote } from "../nucleo/entrada.ts";
import { integrarLote } from "./institucional.ts";
import perfil from "../config/caminus.json" with { type: "json" };
import { respostaAceita, respostaErro } from "./resposta.ts";
import { gravarEstado } from "./gravar.ts";

/** O executor confiável autentica cada cópia contra a origem externa ao lote. */
export async function aplicarLote(
  bytes: Uint8Array,
  base: string,
  aceitaEm: string,
  confirmar: (copia: Uint8Array) => Promise<{ contexto: unknown; revisao: string }>
) {
  let bytesFixos: Uint8Array;
  let href: string;
  async function autorizar(copia: Uint8Array) {
    const origem = structuredClone(await confirmar(copia));
    const politica = await lerGestao();
    return { ...origem, politicaCentral: politica, contexto: delegar(politica, origem.contexto) };
  }
  let prova: Awaited<ReturnType<typeof autorizar>>;
  try {
    href = basePages(base).href;
    bytesFixos = new Uint8Array(bytes);
    prova = await autorizar(bytesFixos.slice());
    if (!contextoAtivo(prova.contexto) || !identificador(prova.revisao)) {
      return respostaErro(null, "recusado", "origem");
    }
  } catch {
    return respostaErro(null, "recusado", "origem");
  }

  const snapshot = lerLote(bytesFixos);
  if (snapshot === null) {
    return respostaErro(null, "invalido", "entrada");
  }

  const { operacao } = snapshot;

  // Etapa estado
  let estado: Awaited<ReturnType<typeof carregarEstado>>;
  try {
    estado = await carregarEstado(true);
  } catch {
    return respostaErro(operacao, "indisponivel", "estado");
  }

  // Etapa inventario
  let inventarioAnterior: Awaited<ReturnType<typeof inventariar>>;
  try {
    inventarioAnterior = await inventariar();
  } catch {
    return respostaErro(operacao, "indisponivel", "inventario");
  }

  // Etapa lote
  let r: Awaited<ReturnType<typeof integrarLote>>;
  try {
    r = await integrarLote(
      estado,
      bytesFixos,
      {
        contexto: prova.contexto,
        revisao: prova.revisao,
        aceitaEm,
        acervo: {
          base: href,
          aliases: perfil.aliasesPublicacao,
          ocupados: inventarioAnterior.ocupados,
          manuais: inventarioAnterior.manuais,
        },
      }
    );
  } catch (erro) {
    return respostaErro(operacao, erro instanceof Error ? erro.message : "falha", "lote");
  }

  // Recusar inconsistências antes da gravação. Reenvio não reescreve o histórico.
  let resposta: ReturnType<typeof respostaAceita>;
  try {
    resposta = respostaAceita(r);
  } catch {
    return respostaErro(operacao, "falha", "interna");
  }
  if (r.resultado === "repetido") return resposta;

  try {
    await gravarEstado(
      estado,
      r.estado,
      async () => {
        const novaProva = await autorizar(bytesFixos.slice());
        if (!isDeepStrictEqual(novaProva, prova)) {
          return false;
        }
        const inventarioAtual = await inventariar();
        return isDeepStrictEqual(inventarioAtual, inventarioAnterior);
      }
    );
  } catch {
    return respostaErro(operacao, "falha", "gravacao");
  }

  // Retornar aceite após sucesso
  return resposta;
}
