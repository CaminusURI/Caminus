import { stat, realpath } from "node:fs/promises";
import { join, resolve, relative, isAbsolute, sep } from "node:path";
import { URL } from "node:url";
import { serializarInventario } from "../nucleo/inventario.ts";
import { identificador, campos } from "../nucleo/campos.ts";

function ehUrlValida(url: string): boolean {
  if (!identificador(url) || !url.startsWith("/") || url.includes("//")) return false;
  if (/[?#\\\u0000-\u001f]|%2f|%5c/i.test(url)) return false;
  return decodeURIComponent(url).split("/").every(s =>
    s !== "." && s !== ".." && !/[\u0000-\u001f:]/.test(s));
}

function ehBaseValida(base: string): boolean {
  if (!identificador(base) || !/^https?:\/\/[^/?#\\@]+(\/[^?#\\]*)?$/i.test(base)) return false;
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password || url.hash || url.search) return false;
  if (!url.hostname) return false;
  const inicio = base.indexOf("/", base.indexOf("://") + 3);
  return inicio === -1 || ehUrlValida(base.slice(inicio));
}

function ehResultadoValido(result: unknown): result is { url: string; outputPath: string; data?: unknown } {
  if (typeof result !== "object" || result === null || Array.isArray(result)) return false;
  const { url, outputPath, data } = result as Record<string, unknown>;
  if (typeof url !== "string" || !ehUrlValida(url)) return false;
  if (typeof outputPath !== "string") return false;
  if (data !== undefined && typeof data !== "object" && data !== null) return false;
  return true;
}

function extrairCaminus(data: unknown): { id: string; tipo: string; caminho?: string } | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error("invalido");
  if (!camposSimples(data)) throw new Error("invalido");

  const desc = Object.getOwnPropertyDescriptor(data, "caminus");
  if (desc === undefined || !desc.enumerable || !Object.hasOwn(desc, "value")) throw new Error("invalido");

  const caminus = desc.value;
  if (caminus === false) return null;

  if (typeof caminus !== "object" || caminus === null || Array.isArray(caminus)) throw new Error("invalido");
  if (!campos(caminus, ["id", "tipo", "caminho"], true)) throw new Error("invalido");

  const idDesc = Object.getOwnPropertyDescriptor(caminus, "id");
  if (idDesc === undefined || !idDesc.enumerable || !Object.hasOwn(idDesc, "value")) throw new Error("invalido");

  const id = idDesc.value;
  if (!identificador(id)) throw new Error("invalido");

  let tipo: string | undefined = undefined;
  if (Object.hasOwn(caminus, "tipo")) {
    const tipoDesc = Object.getOwnPropertyDescriptor(caminus, "tipo");
    if (tipoDesc === undefined || !tipoDesc.enumerable || !Object.hasOwn(tipoDesc, "value")) throw new Error("invalido");
    tipo = tipoDesc.value;
    if (typeof tipo !== "string" || !identificador(tipo)) throw new Error("invalido");
  }

  let caminho: string | undefined = undefined;
  if (Object.hasOwn(caminus, "caminho")) {
    const caminhoDesc = Object.getOwnPropertyDescriptor(caminus, "caminho");
    if (caminhoDesc === undefined || !caminhoDesc.enumerable || !Object.hasOwn(caminhoDesc, "value")) throw new Error("invalido");
    caminho = caminhoDesc.value;
    if (typeof caminho !== "string" || !identificador(caminho)) throw new Error("invalido");
  }

  return caminho === undefined ? { id, tipo: tipo ?? "pagina" } : { id, tipo: tipo ?? "pagina", caminho };
}

function camposSimples(obj: unknown): obj is Record<string, unknown> {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) return false;
  const prototipo = Object.getPrototypeOf(obj);
  if (prototipo !== null && prototipo !== Object.prototype) return false;
  return true;
}

async function verificarCaminhoFisico(outputPath: string, outputDir: string, raiz: string, url: string): Promise<boolean> {
  // O caminho de referência vem da URL publicada, sem o prefixo do site.
  const caminho = decodeURIComponent(url.slice(1));
  const esperado = join(outputDir, caminho, url.endsWith("/") ? "index.html" : "");
  if (resolve(outputPath) !== esperado) return false;
  const real = await realpath(esperado);
  const rel = relative(raiz, real);
  if (!rel || rel === ".." || rel.startsWith(".." + sep) || isAbsolute(rel)) return false;
  return (await stat(real)).isFile();
}

function montarDestino(base: string, url: string): string {
  const baseSemBarraFinal = base.endsWith("/") ? base.slice(0, -1) : base;
  const urlSemBarraInicial = url.startsWith("/") ? url.slice(1) : url;
  return baseSemBarraFinal + "/" + urlSemBarraInicial;
}

export async function capturarEleventy(
  evento: unknown,
  base: string,
  operacao: string,
  revisao: string,
  remover: unknown
): Promise<Uint8Array> {
  try {
    if (typeof evento !== "object" || evento === null || Array.isArray(evento)) throw new Error("invalido");
    if (typeof base !== "string" || !ehBaseValida(base)) throw new Error("invalido");
    if (!identificador(operacao) || !identificador(revisao)) throw new Error("invalido");
    if (!Array.isArray(remover)) throw new Error("invalido");

    const runMode = (evento as Record<string, unknown>).runMode;
    if (runMode !== "build") throw new Error("invalido");

    const outputMode = (evento as Record<string, unknown>).outputMode;
    if (outputMode !== "fs") throw new Error("invalido");

    const dirs = (evento as Record<string, unknown>).directories;
    if (typeof dirs !== "object" || dirs === null || !("output" in dirs)) throw new Error("invalido");
    const outputDir = dirs.output;
    if (typeof outputDir !== "string" || outputDir.length === 0) throw new Error("invalido");

    const results = (evento as Record<string, unknown>).results;
    if (!Array.isArray(results)) throw new Error("invalido");

    const publicados: Array<{ tipo: string; id: string; destino: string; caminho?: string }> = [];
    const saida = resolve(outputDir);
    const outputDirReal = await realpath(saida);
    if (!(await stat(outputDirReal)).isDirectory()) throw new Error("invalido");

    for (const result of results) {
      if (!identificador(result?.outputPath)) throw new Error("invalido");
      if (!/\.html?$/i.test(result.outputPath)) continue;
      if (!ehResultadoValido(result)) throw new Error("invalido");

      const { url, outputPath, data } = result;

      if (!await verificarCaminhoFisico(outputPath, saida, outputDirReal, url)) throw new Error("invalido");

      const caminus = extrairCaminus(data);
      if (caminus === null) continue;

      const destino = montarDestino(base, url);
      const { tipo, id, caminho } = caminus;
      publicados.push(caminho === undefined ? { tipo, id, destino } : { tipo, id, destino, caminho });
    }

    // O núcleo precisa receber as remoções intactas para rejeitar campos indevidos.
    return serializarInventario(operacao, revisao, publicados, remover);
  } catch {
    throw new Error("invalido");
  }
}
