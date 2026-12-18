import type { integrarLote } from "./institucional.ts";
import { identificador } from "../nucleo/campos.ts";
import { loteValido } from "../nucleo/lote.ts";

type RetornoIntegrarLote = Awaited<ReturnType<typeof integrarLote>>;

const erros = ["invalido", "conflito", "recusado", "indisponivel", "falha"] as const;
const etapas = ["origem", "entrada", "estado", "inventario", "lote", "gravacao", "interna"] as const;

type ItemMapeado = {
  tipo: string;
  id: string;
  codigo: string;
};

export function respostaAceita(r: RetornoIntegrarLote): { versao: 1; operacao: string; resultado: RetornoIntegrarLote["resultado"]; publicacao: "pendente"; itens: ItemMapeado[] } {
  if (!Number.isSafeInteger(r.indice) || r.indice < 0 || !Array.isArray(r.estado?.eventos) ||
      r.indice >= r.estado.eventos.length || !Object.hasOwn(r.estado.eventos, r.indice)) {
    throw new Error("falha");
  }

  // Um reenvio pode corresponder a um evento anterior ao último.
  const evento = r.estado.eventos[r.indice];
  if (!evento || !loteValido(evento.lote) || !Array.isArray(evento.codigos) ||
      evento.codigos.length !== evento.lote.itens.length) {
    throw new Error("falha");
  }

  if (r.resultado !== "aplicado" && r.resultado !== "inalterado" && r.resultado !== "repetido") {
    throw new Error("falha");
  }

  const itens: ItemMapeado[] = [];
  for (let i = 0; i < evento.codigos.length; i++) {
    const item = evento.lote.itens[i];
    const codigo = evento.codigos[i];

    if (!Object.hasOwn(evento.codigos, i) || !identificador(codigo)) {
      throw new Error("falha");
    }

    itens.push({
      tipo: item.tipo,
      id: item.id,
      codigo,
    });
  }

  return {
    versao: 1,
    operacao: evento.lote.operacao,
    resultado: r.resultado,
    publicacao: "pendente",
    itens,
  };
}

export function respostaErro(operacao: unknown, resultado: unknown, etapa: unknown): {
  versao: 1; operacao: string | null; resultado: typeof erros[number];
  publicacao: "nao_aplicavel"; itens: []; etapa: typeof etapas[number];
} {
  return {
    versao: 1,
    operacao: identificador(operacao) ? operacao : null,
    resultado: erros.find(e => e === resultado) ?? "falha",
    publicacao: "nao_aplicavel",
    itens: [],
    etapa: etapas.find(e => e === etapa) ?? "interna",
  };
}
