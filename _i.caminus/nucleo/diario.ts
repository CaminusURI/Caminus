import { loteValido, type Lote } from "./lote.ts";
import { normalizarLote } from "./normalizar.ts";
import { campos, identificador } from "./campos.ts";
import { identificar } from "./identidade.ts";
import { projetar } from "./candidato.ts";
import perfil from "../config/caminus.json" with { type: "json" };

export type Evento = {
  instalacao: string;
  lote: Lote;
  hash: string;
  inicio: string;
  codigos: string[];
  lacunas: string[];
  aceitaEm: string;
};

type EstadoReconstituído = {
  historico: Map<string, string>;
  vinculos: ReturnType<typeof projetar>["vinculos"];
  emissoes: string[];
  lacunas: string[];
};

function éDecimalCanônico(valor: string): boolean {
  if (!/^(0|[1-9][0-9]*)$/.test(valor)) return false;
  // O contador pode apontar uma posição além do último código emitido.
  return valor.length <= perfil.banco.maximo.length + 1 && BigInt(valor) <= BigInt(perfil.banco.maximo) + 1n;
}

export async function reconstituir(eventos: unknown, limite: string): Promise<EstadoReconstituído> {
  // Validação inicial de eventos
  if (!Array.isArray(eventos)) throw new Error("Diário institucional inválido.");

  // Validação de limite
  if (typeof limite !== "string" || !éDecimalCanônico(limite)) {
    throw new Error("Diário institucional inválido.");
  }

  const limiteBigInt = BigInt(limite);

  // Estado inicial
  const historico = new Map<string, string>();
  let vinculos: EstadoReconstituído["vinculos"] = [];
  const emissoes = new Set<string>();
  const lacunas: string[] = [];
  let proximo = "0";

  // Iteração sequencial
  const encoder = new TextEncoder();
  // Preservar uma única revisão durante todas as esperas pelo SHA-256.
  for (const evento of structuredClone(eventos)) {
    // Validação estrutural do evento
    if (!campos(evento, ["instalacao", "lote", "hash", "inicio", "codigos", "lacunas", "aceitaEm"], false)) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de instalacao
    if (!identificador(evento.instalacao)) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de hash
    if (typeof evento.hash !== "string" || !/^[0-9a-f]{64}$/.test(evento.hash)) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de inicio
    if (typeof evento.inicio !== "string" || !éDecimalCanônico(evento.inicio)) {
      throw new Error("Diário institucional inválido.");
    }
    const inicioBigInt = BigInt(evento.inicio);
    const proximoBigInt = BigInt(proximo);
    if (inicioBigInt < proximoBigInt || inicioBigInt > limiteBigInt) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de codigos e lacunas
    if (!Array.isArray(evento.codigos) || !evento.codigos.every(c => typeof c === "string")) {
      throw new Error("Diário institucional inválido.");
    }
    if (!Array.isArray(evento.lacunas) || !evento.lacunas.every(l => typeof l === "string")) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de aceitaEm
    if (typeof evento.aceitaEm !== "string") {
      throw new Error("Diário institucional inválido.");
    }
    const dataAceita = new Date(evento.aceitaEm);
    if (isNaN(dataAceita.getTime()) || dataAceita.toISOString() !== evento.aceitaEm) {
      throw new Error("Diário institucional inválido.");
    }

    // Normalização e validação do lote
    const original = evento.lote;
    if (!loteValido(original)) throw new Error("Diário institucional inválido.");
    const loteNormalizado = normalizarLote(encoder.encode(JSON.stringify(original)));
    if (!loteNormalizado || loteNormalizado.itens.some((item, i) => {
      const salvo = original.itens[i];
      return item.acao === "sincronizar" && (salvo.acao !== "sincronizar" ||
        item.destino !== salvo.destino || item.caminho !== salvo.caminho);
    })) {
      throw new Error("Diário institucional inválido.");
    }

    // O identificador canônico independe da ordem das propriedades JSON.
    const identificação = await identificar(evento.instalacao, loteNormalizado, historico);
    if (identificação.situacao !== "novo" || identificação.hash !== evento.hash) {
      throw new Error("Diário institucional inválido.");
    }
    historico.set(identificação.chave, identificação.hash);

    // As Issues podem ter avançado a sequência entre dois lotes.
    let resultado: ReturnType<typeof projetar>;
    try {
      resultado = projetar(
        // Reproduz somente eventos já aceitos, sem autorizar novas gravações.
        { instalacao: evento.instalacao, ativa: true, permissoes: { criar:true, alterar:true, remover:true } },
        loteNormalizado, vinculos, evento.inicio, evento.lacunas
      );
    } catch {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de proximo
    if (BigInt(resultado.proximo) > limiteBigInt) {
      throw new Error("Diário institucional inválido.");
    }

    // Validação de codigos e lacunas
    if (
      JSON.stringify(resultado.codigos) !== JSON.stringify(evento.codigos) ||
      JSON.stringify(resultado.lacunas.map(l => l.codigo)) !== JSON.stringify(evento.lacunas)
    ) {
      throw new Error("Diário institucional inválido.");
    }

    // Atualização de estado
    vinculos = resultado.vinculos;
    proximo = resultado.proximo;

    // Acumulação de lacunas em ordem
    for (const lacuna of resultado.lacunas) {
      lacunas.push(lacuna.codigo);
    }

    // Acumulação de emissoes (códigos de banco, prefixo fixo)
    const prefixoBanco = perfil.banco.prefixo;
    for (const código of resultado.codigos) {
      if (código.startsWith(prefixoBanco)) emissoes.add(código);
    }
  }

  return {
    historico,
    vinculos,
    emissoes: [...emissoes],
    lacunas
  };
}
