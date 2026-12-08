import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { distribuirShards } from '../produto/src/distribuir-shards.ts';

/** O chamador fornece um estágio privado e o descarta se a montagem falhar. */
export async function gravarBancoNoEstagio(
  estagio: string, ...[registros, dados, banco]: Parameters<typeof distribuirShards>
): Promise<number> {
  const arquivos = distribuirShards(registros, dados, banco);
  if (arquivos.size === 0) return 0;

  await mkdir(join(estagio, banco.shard.raiz));
  for (const [relativo, bytes] of arquivos) {
    const arquivo = join(estagio, relativo);
    await mkdir(dirname(arquivo), { recursive: true });
    await writeFile(arquivo, bytes, { flag: 'wx' });
  }
  return arquivos.size;
}
