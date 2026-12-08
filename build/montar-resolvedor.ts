import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gravarBancoNoEstagio } from './gravar-banco.ts';
import { lerAcervoManual } from './ler-acervo-manual.ts';

const executar = promisify(execFile);
const compilador = fileURLToPath(new URL('../prototipos/interfaces/compilar.mjs', import.meta.url));
const configuracao = new URL('../config/caminus.json', import.meta.url);

/** O chamador publica somente um estágio cuja montagem terminou com sucesso. */
export async function montarResolvedorNoEstagio(
  estagio: string, registros: Parameters<typeof gravarBancoNoEstagio>[1], raizManual?: string,
): Promise<number> {
  const perfil = JSON.parse(await readFile(configuracao, 'utf8'));
  const acervo = raizManual === undefined ? [] : await lerAcervoManual(raizManual, perfil);
  if (acervo.length) {
    const destinosManuais = new Map(acervo.map(({ destino, relativo }) => [destino, relativo]));
    for (const [codigo, destino] of registros) {
      const relativo = destinosManuais.get(destino);
      if (relativo !== undefined) throw new Error('Destino repetido entre ' + codigo + ' e ' + relativo);
    }
  }
  await executar(process.execPath, [compilador, '--produto', '--estagio', estagio], { windowsHide: true });
  const shards = await gravarBancoNoEstagio(estagio, registros, perfil.dados, perfil.banco);
  const raizesManuais = new Set(acervo.map(({ codigo }) => codigo.split('/', 1)[0]));
  for (const pasta of raizesManuais) await mkdir(join(estagio, pasta));
  for (const { relativo, bytes } of acervo) {
    const arquivo = join(estagio, relativo);
    await mkdir(dirname(arquivo), { recursive: true });
    await writeFile(arquivo, bytes, { flag: 'wx' });
  }
  return shards;
}
