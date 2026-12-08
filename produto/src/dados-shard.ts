import { criarLeitorParAliases, type PerfilAliases } from './dados-aliases.ts';
import { lerParLiteral, lerRegistros, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
import { arquivoDoCodigoBanco, type PerfilBanco } from './rotas.ts';

export interface PerfilDadosShard extends PerfilDadosLiterais {
  aliases?: PerfilAliases;
}

export function lerDestinoShard(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosShard, banco: PerfilBanco,
): string | null {
  const aliases = perfil.aliases;
  if (aliases && Array.isArray(dado) && dado[1] === aliases.versao) {
    if (!Number.isSafeInteger(aliases.versao) || aliases.versao <= 0 || aliases.versao === perfil.versaoLiteral) {
      throw new TypeError('Versão de aliases inválida.');
    }
    const registros = lerRegistros(dado, perfil, aliases.versao);
    return buscarNosRegistros(registros, codigoEsperado, banco, criarLeitorParAliases(aliases));
  }
  return lerDestinoShardLiteral(dado, codigoEsperado, perfil, banco);
}

export function lerDestinoShardLiteral(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosLiterais, banco: PerfilBanco,
): string | null {
  return buscarNosRegistros(lerRegistrosLiterais(dado, perfil), codigoEsperado, banco, lerParLiteral);
}

/** Valida o shard inteiro antes de indicar presença ou ausência da chave. */
function buscarNosRegistros(
  registros: readonly unknown[], codigoEsperado: string, banco: PerfilBanco,
  lerPar: (registro: unknown) => [string, string],
): string | null {
  const arquivo = arquivoDoCodigoBanco(codigoEsperado, banco);
  if (arquivo === null) throw new TypeError('Código de banco inválido.');

  const destinos = new Set<string>();
  let anterior = '';
  let encontrado: string | null = null;
  for (const registro of registros) {
    const [codigo, destino] = lerPar(registro);
    if (arquivoDoCodigoBanco(codigo, banco) !== arquivo) throw new TypeError('Código incompatível com o shard.');
    if (codigo <= anterior) throw new TypeError('Códigos fora da ordem ASCII estrita.');
    if (destinos.has(destino)) throw new TypeError('Destino repetido no shard.');
    anterior = codigo;
    destinos.add(destino);
    if (codigo === codigoEsperado) encontrado = destino;
  }
  return encontrado;
}
