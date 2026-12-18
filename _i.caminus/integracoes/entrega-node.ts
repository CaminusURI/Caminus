import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { lerLote } from "../nucleo/entrada.ts";

/**
 * Entrega atômica de um lote de inventário em modo "inventario".
 * Não gera logs, não captura erros e não sobrescreve destino.
 */
export async function entregarInventario(
  bytes: Uint8Array,
  diretorio: string,
  fonte: string,
  publico: string
): Promise<string> {
  // Validação estrita de entrada
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError("bytes deve ser Uint8Array");
  }

  // Cópia independente imediatamente após validação
  const copia = new Uint8Array(bytes);

  // Validação do lote
  const lote = lerLote(copia);
  if (!lote || lote.modo !== "inventario") {
    throw new Error("lote inválido ou modo diferente de \"inventario\"");
  }

  // Validação de caminhos absolutos
  const paths = { diretorio, fonte, publico };
  for (const [key, p] of Object.entries(paths)) {
    if (!path.isAbsolute(p)) {
      throw new Error(`${key} deve ser caminho absoluto`);
    }
  }

  // Resolução de caminhos reais
  const diretorioReal = await fs.realpath(diretorio);
  const fonteReal = await fs.realpath(fonte);
  const publicoReal = await fs.realpath(publico);

  // Validação de diretórios existentes
  for (const d of [diretorioReal, fonteReal, publicoReal]) {
    const stat = await fs.stat(d);
    if (!stat.isDirectory()) {
      throw new Error(`${d} não é diretório`);
    }
  }

  // Prevenção de entrega interna à fonte ou ao público
  const verificarDescendencia = (alvo: string, base: string): boolean => {
    const rel = path.relative(base, alvo);
    // Somente o segmento completo ".." sobe um nível. "..dados" é um filho.
    return !path.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + path.sep);
  };

  if (verificarDescendencia(diretorioReal, fonteReal) || verificarDescendencia(diretorioReal, publicoReal)) {
    throw new Error("diretório de entrega não pode ser igual ou interno à fonte ou ao público");
  }

  // Caminho do destino
  const destino = path.join(diretorioReal, "caminus.json");

  // Geração de temporário aleatório no mesmo diretório
  const temporario = path.join(diretorioReal, `${crypto.randomUUID()}.tmp`);

  const handle = await fs.open(temporario, "wx", 0o600);
  try {
    try {
      await handle.writeFile(copia);
      await handle.sync();
    } finally {
      await handle.close();
    }

    // Entrega atômica via link (sem sobrescrever)
    await fs.link(temporario, destino);
    return destino;
  } finally {
    await fs.unlink(temporario);
  }
}
