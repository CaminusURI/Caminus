import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gravarBancoNoEstagio } from './gravar-banco.ts';

const executar = promisify(execFile);
const compilador = fileURLToPath(new URL('../prototipos/interfaces/compilar.mjs', import.meta.url));
const configuracao = new URL('../config/caminus.json', import.meta.url);

/** O chamador publica somente um estágio cuja montagem terminou com sucesso. */
export async function montarResolvedorNoEstagio(
  estagio: string, registros: Parameters<typeof gravarBancoNoEstagio>[1],
): Promise<number> {
  const perfil = JSON.parse(await readFile(configuracao, 'utf8'));
  await executar(process.execPath, [compilador, '--produto', '--estagio', estagio], { windowsHide: true });
  return gravarBancoNoEstagio(estagio, registros, perfil.dados, perfil.banco);
}
