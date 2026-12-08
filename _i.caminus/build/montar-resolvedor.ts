import { execFile } from 'node:child_process';
import { mkdir, readdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gravarBancoNoEstagio } from './gravar-banco.ts';
import { lerAcervoManual } from './ler-acervo-manual.ts';
import { validarArvorePublica, validarNamespaces } from './blindagem.ts';
import { arquivoDoCodigoBanco } from '../produto/src/rotas.ts';
import estrutura from '../config/estrutura.json' with { type: 'json' };

const executar = promisify(execFile);
const compilador = fileURLToPath(new URL('../prototipos/interfaces/compilar.mjs', import.meta.url));
const configuracao = new URL('../config/caminus.json', import.meta.url);

/** Monta as fontes versionadas desta revisão em um estágio privado já criado. */
export async function montarProdutoConfigurado(estagio: string): Promise<number> {
  if ((await readdir(estagio)).length) throw new Error('O estágio de montagem deve estar vazio.');
  const fontes = estrutura.acervo;
  validarNamespaces();
  const raiz = join(fileURLToPath(new URL('../../', import.meta.url)), fontes.raiz);
  const banco = join(raiz, fontes.banco);
  const manual = join(raiz, fontes.manual);
  for (const caminho of [raiz, banco, manual]) {
    if (await realpath(caminho) !== caminho) throw new Error('Caminho do acervo redirecionado: ' + caminho);
  }
  const registros = JSON.parse(await readFile(banco, 'utf8'));
  if (!Array.isArray(registros)) throw new TypeError('O banco deve ser uma lista de registros.');
  return montarResolvedorNoEstagio(estagio, registros, manual);
}

/** O chamador publica somente um estágio cuja montagem terminou com sucesso. */
export async function montarResolvedorNoEstagio(
  estagio: string, registros: Parameters<typeof gravarBancoNoEstagio>[1], raizManual?: string,
): Promise<number> {
  const perfil = JSON.parse(await readFile(configuracao, 'utf8'));
  validarNamespaces(perfil);
  if (await realpath(estagio) === await realpath(fileURLToPath(new URL('../../', import.meta.url)))) {
    throw new Error('A raiz do checkout não pode ser o estágio de publicação.');
  }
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
  const indice = new URL('../' + estrutura.fontesProduto.indice, import.meta.url);
  await writeFile(join(estagio, 'index.html'), await readFile(indice), { flag: 'wx' });
  const esperados = new Set([...estrutura.entradasPages, ...acervo.map(item => item.relativo)]);
  for (const [codigo] of registros) {
    const caminho = arquivoDoCodigoBanco(codigo, perfil.banco);
    if (caminho === null) throw new Error('Código de banco inválido: ' + codigo);
    esperados.add(caminho);
  }
  await validarArvorePublica(estagio, esperados);
  return shards;
}
