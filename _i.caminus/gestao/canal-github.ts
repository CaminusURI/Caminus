import { aplicarGitHub } from "./aplicar-github.ts";
import { validarPolitica } from "./origem.ts";
import { identificador } from "../nucleo/campos.ts";
import { respostaErro } from "./resposta.ts";
import { lstat, readFile } from "node:fs/promises";
import { clienteGitHub } from "./consultar-github.ts";
import { selecionarGitHub } from "./selecionar-github.ts";

export async function lerPolitica(): Promise<unknown> {
  const statDir = await lstat("_i.actions");
  if (!statDir.isDirectory()) {
    throw new Error("recusado");
  }

  const statFile = await lstat("_i.actions/institucional.json");
  if (!statFile.isFile()) {
    throw new Error("recusado");
  }

  const buffer = await readFile("_i.actions/institucional.json");
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    throw new Error("recusado");
  }

  const politica = validarPolitica(JSON.parse(texto));
  // O esquema fechado só tem três objetos. Cada ':' fora de strings
  // representa uma chave, inclusive as que JSON.parse sobrescreveu.
  let restantes = Object.keys(politica).length + Object.keys(politica.contexto).length +
    Object.keys(politica.contexto.permissoes).length;
  let emString = false;
  for (let i = 0; i < texto.length; i++) {
    if (emString && texto[i] === "\\") i++;
    else if (texto[i] === '"') emString = !emString;
    else if (!emString && texto[i] === ":") restantes--;
  }
  if (restantes !== 0) throw new Error("recusado");
  return politica;
}

/** Seleciona o candidato para download. A gravação exige nova prova de origem. */
export async function selecionarCanalGitHub(ambiente: NodeJS.ProcessEnv) {
  try {
    const { CAMINUS_REPOSITORIO, GH_TOKEN } = ambiente;
    if (!CAMINUS_REPOSITORIO || !GH_TOKEN) throw new Error("recusado");
    const consultar = clienteGitHub(CAMINUS_REPOSITORIO, GH_TOKEN);
    return await selecionarGitHub(await lerPolitica(), consultar);
  } catch {
    throw new Error("Falha ao selecionar o lote editorial.");
  }
}

export async function canalGitHub(
  entrada: AsyncIterable<unknown>,
  ambiente: NodeJS.ProcessEnv
) {
  // Fixar o ambiente confiável antes de consumir a entrada.
  const {
    PAGES_URL,
    CAMINUS_REPOSITORIO,
    CAMINUS_EXECUCAO,
    CAMINUS_ARTEFATO,
    GH_TOKEN,
  } = ambiente;

  if (!identificador(PAGES_URL) || !identificador(CAMINUS_REPOSITORIO) ||
      !identificador(CAMINUS_EXECUCAO) || !identificador(CAMINUS_ARTEFATO) || !identificador(GH_TOKEN)) {
    return respostaErro(null, "recusado", "origem");
  }

  let bytes: Buffer;
  try {
    const blocos: Uint8Array[] = [];
    for await (const bloco of entrada) {
      if (!(bloco instanceof Uint8Array)) {
        return respostaErro(null, "invalido", "entrada");
      }
      if (bloco.length) blocos.push(Buffer.from(bloco));
    }
    if (!blocos.length) return respostaErro(null, "invalido", "entrada");
    bytes = Buffer.concat(blocos);
  } catch {
    return respostaErro(null, "invalido", "entrada");
  }

  try {
    return await aplicarGitHub(
      bytes,
      PAGES_URL,
      new Date().toISOString(),
      CAMINUS_REPOSITORIO,
      CAMINUS_EXECUCAO,
      CAMINUS_ARTEFATO,
      GH_TOKEN,
      lerPolitica
    );

  } catch {
    return respostaErro(null, "falha", "interna");
  }
}
