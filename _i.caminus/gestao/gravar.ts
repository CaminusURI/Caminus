import { mkdir, lstat, open, rename, unlink } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { arquivoEstado, carregarEstado } from "./instalacao.ts";
import { reconciliarEstado, type Estado, type EstadoIntegrado } from "./operacoes.ts";

export async function gravarEstado(esperado: Estado | EstadoIntegrado, novo: Estado | EstadoIntegrado, revalidar: () => Promise<boolean>): Promise<void> {
  const copiaEsperado = structuredClone(esperado);
  const copiaNova = structuredClone(novo);
  await reconciliarEstado(copiaEsperado);
  await reconciliarEstado(copiaNova);
  const preserva = (antes: unknown[], depois: unknown[]) =>
    isDeepStrictEqual(antes, depois.slice(0, antes.length));
  if (!preserva(copiaEsperado.operacoes, copiaNova.operacoes) ||
      !preserva(copiaEsperado.lacunas, copiaNova.lacunas) ||
      (copiaEsperado.versao === 2 &&
        (copiaNova.versao !== 2 || !preserva(copiaEsperado.eventos, copiaNova.eventos)))) {
    throw Error("O histórico administrativo não pode ser substituído.");
  }
  const texto = JSON.stringify(copiaNova, null, 2) + "\n";
  if (!isDeepStrictEqual(JSON.parse(texto), copiaNova)) throw Error("Estado sem representação JSON exata.");

  await mkdir("_i.estado", { recursive: true });
  if (!(await lstat("_i.estado")).isDirectory()) {
    throw Error("O caminho _i.estado não é um diretório.");
  }

  const caminhoTrava = arquivoEstado + ".lock";

  // Entre escritores cooperativos, EEXIST pertence ao outro processo.
  const handle = await open(caminhoTrava, "wx", 0o600);
  try {
    try {
      await handle.writeFile(texto);
      await handle.sync();
    } finally {
      await handle.close();
    }
    if (await revalidar() !== true) throw Error("A origem da operação não foi reconfirmada.");
    if (!isDeepStrictEqual(await carregarEstado(true), copiaEsperado)) {
      throw Error("Estado no disco diverge do esperado.");
    }
    await rename(caminhoTrava, arquivoEstado);
  } catch (erro) {
    try { await unlink(caminhoTrava); }
    catch (falha) { throw new AggregateError([erro, falha], "Não foi possível liberar a trava após a falha."); }
    throw erro;
  }
}
