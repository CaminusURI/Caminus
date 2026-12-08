import { lstat, readdir } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';

/** Lista arquivos regulares com nome exato em toda a árvore, sem seguir links. */
export async function listarCadastrosManuais(
  raiz: string,
  nomeArquivo: string,
): Promise<string[]> {
  if (typeof raiz !== 'string' || !raiz) {
    throw new Error('RAIZ_INVALIDA');
  }

  const origem = resolve(raiz);
  const raizStat = await lstat(origem);
  if (raizStat.isSymbolicLink()) {
    throw new Error('RAIZ_EH_LINK_SIMBOLICO');
  }
  if (!raizStat.isDirectory()) {
    throw new Error('RAIZ_NAO_EH_DIRETORIO');
  }

  const resultados: string[] = [];

  async function percorrerDiretorio(caminho: string): Promise<void> {
    const entradas = await readdir(caminho, { withFileTypes: true });

    for (const entrada of entradas) {
      const caminhoCompleto = join(caminho, entrada.name);

      if (entrada.isSymbolicLink()) {
        throw new Error(`LINK_SIMBOLICO_ENCONTRADO: ${caminhoCompleto}`);
      }

      if (entrada.name === nomeArquivo) {
        if (!entrada.isFile() || caminho === origem) {
          throw new Error(`Cadastro deve ser um arquivo regular em uma subpasta: ${caminhoCompleto}`);
        }
        resultados.push(relative(origem, caminhoCompleto).split(sep).join('/'));
      } else if (entrada.isDirectory()) {
        await percorrerDiretorio(caminhoCompleto);
      }
    }
  }

  await percorrerDiretorio(origem);
  return resultados.sort();
}
