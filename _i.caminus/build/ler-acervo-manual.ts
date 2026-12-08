import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { listarCadastrosManuais } from './listar-cadastros-manuais.ts';
import { validarCadastroManual, validarTamanhoCadastroManual, type PerfilCadastroManual } from './validar-cadastro-manual.ts';

/** Lê os arquivos de uma revisão estável, preservando a grafia original do JSON. */
export async function lerAcervoManual(raiz: string, perfil: PerfilCadastroManual) {
  const caminhos = await listarCadastrosManuais(raiz, perfil.manual.arquivo);
  const acervo = [];
  const destinos = new Map<string, string>();
  for (const relativo of caminhos) {
    const arquivo = join(raiz, relativo);
    const info = await stat(arquivo);
    validarTamanhoCadastroManual(info.size, perfil.dados.limiteBuildBytes, relativo);
    const bytes = await readFile(arquivo);
    let par: [string, string];
    try {
      par = validarCadastroManual(relativo, bytes, perfil);
    } catch (cause) {
      throw new Error('Cadastro manual inválido em ' + relativo, { cause });
    }
    const [codigo, destino] = par;
    const anterior = destinos.get(destino);
    if (anterior !== undefined) {
      throw new Error('Destino repetido entre ' + anterior + ' e ' + relativo);
    }
    destinos.set(destino, relativo);
    acervo.push({ relativo, codigo, destino, bytes });
  }
  return acervo;
}
