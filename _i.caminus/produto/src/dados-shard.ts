import { criarLeitorParAliases, type PerfilAliases } from './dados-aliases.ts';
import { lerParLiteral, lerParTexto, lerRegistros, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
import { arquivoDoCodigoBanco, type PerfilBanco } from './rotas.ts';
import tabelaFixa from '../../config/aliases-manual-a1.json' with { type: 'json' };

export interface PerfilDadosShard extends PerfilDadosLiterais {
  aliases?: PerfilAliases;
}

export function lerDestinoShard(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosShard, banco: PerfilBanco,
): string | null {
  if (banco.shard.layout === 'p1l1') {
    return lerDestinoShardP1L1(dado, codigoEsperado, perfil, banco);
  }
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

function lerDestinoShardP1L1(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosShard, banco: PerfilBanco,
  somenteLiteral = false,
): string | null {
  if (!Array.isArray(dado) || dado.length === 0) {
    throw new TypeError('Shard p1l1 exige lista não vazia de pares, sem envelope.');
  }
  if (perfil.versaoCanonizacao !== 1) {
    throw new TypeError('Shard p1l1 exige versão de canonização 1.');
  }
  const aliases = perfil.aliases;
  if (!aliases || !Number.isSafeInteger(aliases.limiteDestinosBytes) || aliases.limiteDestinosBytes < 0) {
    throw new TypeError('Shard p1l1 exige aliases com limiteDestinosBytes inteiro seguro não negativo.');
  }
  const [, primeiro] = lerParTexto(dado[0]);
  if (!somenteLiteral && !primeiro.startsWith('http://') && !primeiro.startsWith('https://')) {
    const leitor = criarLeitorParAliases({
      ...tabelaFixa, versao: 2, limiteDestinosBytes: aliases.limiteDestinosBytes,
    });
    return buscarNosRegistros(dado, codigoEsperado, banco, leitor);
  }

  const utf8 = new TextEncoder();
  let saldo = aliases.limiteDestinosBytes;
  return buscarNosRegistros(dado, codigoEsperado, banco, registro => {
    const par = lerParLiteral(registro);
    saldo -= utf8.encode(par[1]).byteLength;
    if (saldo < 0) throw new RangeError('Estouro de orçamento de bytes.');
    return par;
  });
}

export function lerDestinoShardLiteral(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosShard, banco: PerfilBanco,
): string | null {
  if (banco.shard.layout === 'p1l1') return lerDestinoShardP1L1(dado, codigoEsperado, perfil, banco, true);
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
