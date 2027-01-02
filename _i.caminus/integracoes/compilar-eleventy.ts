// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { criarLinks } from "./links.ts";
export { criarLinks };
import { realpath } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { capturarEleventy } from "./eleventy.ts";
import { entregarInventario } from "./entrega-node.ts";

interface Config {
  addFilter(name: string, fn: (...args: string[]) => string | null): void;
  dataFilterSelectors: Set<string>;
  on(evento: "eleventy.after", handler: (ev: Evento) => void): void;
}

interface Evento {
  runMode: "build";
  outputMode: "fs";
  incremental: boolean;
  directories: {
    input: string;
    output: string;
  };
  results: unknown[];
}

/** Instala os filtros opcionais antes do build e captura apenas a escrita confirmada. */
export async function compilarEleventy(
  construir: (configurar: (config: Config) => void) => Promise<unknown>,
  base: string,
  remover: unknown,
  ambiente: Record<string, string | undefined>,
  links?: unknown
): Promise<string> {
  const consulta = links === undefined ? undefined : criarLinks(links);
  const cwdInicial = process.cwd();

  const runId = ambiente.GITHUB_RUN_ID;
  if (typeof runId !== "string" || !/^([1-9][0-9]*)$/.test(runId)) {
    throw new Error("GITHUB_RUN_ID inválido");
  }

  const sha = ambiente.GITHUB_SHA;
  if (typeof sha !== "string" || !/^[a-f0-9]{40}$/.test(sha)) {
    throw new Error("GITHUB_SHA inválido");
  }

  const caminusDir = ambiente.CAMINUS_DIRETORIO;
  if (typeof caminusDir !== "string" || !isAbsolute(caminusDir)) {
    throw new Error("CAMINUS_DIRETORIO deve ser absoluto");
  }

  const checkoutReal = await realpath(cwdInicial);
  const caminusDirReal = await realpath(caminusDir);
  const eventosAcumulados: Evento[] = [];
  let configuracoes = 0;
  // Outros hooks ainda podem falhar depois deste evento. Aguarde write().
  const retorno = await construir(config => {
    configuracoes++;
    if (consulta) {
      config.addFilter("caminus_url", consulta.url);
      config.addFilter("caminus_codigo", consulta.codigo);
    }
    config.dataFilterSelectors.add("caminus");
    config.on("eleventy.after", evento => {
      eventosAcumulados.push(evento);
    });
  });

  if (process.cwd() !== cwdInicial) {
    throw new Error("cwd alterado após construir");
  }

  if (configuracoes !== 1 || eventosAcumulados.length !== 1) {
    throw new Error("exatamente uma configuração e um evento são obrigatórios");
  }

  const [evento] = eventosAcumulados;
  if (evento.incremental !== false) {
    throw new Error("incremental deve ser false");
  }

  // No Eleventy 3.1.8 o evento e a resposta compartilham a lista de páginas.
  if (!Array.isArray(evento.results) || !Array.isArray(retorno) ||
      retorno.length !== 2 || retorno[1] !== evento.results) {
    throw new Error("resultados incompatíveis com o build");
  }

  const { input, output } = evento.directories;
  if (typeof input !== "string" || input.length === 0) {
    throw new Error("directories.input deve ser string não vazia");
  }
  if (typeof output !== "string" || output.length === 0) {
    throw new Error("directories.output deve ser string não vazia");
  }

  const inputReal = await realpath(resolve(input));
  const relInput = relative(checkoutReal, inputReal);
  if (relInput === ".." || relInput.startsWith(".." + sep) || isAbsolute(relInput)) {
    throw new Error("directories.input deve estar dentro do checkout");
  }

  const bytes = await capturarEleventy(evento, base, runId, sha, remover);

  return await entregarInventario(bytes, caminusDirReal, checkoutReal, resolve(output));
}
