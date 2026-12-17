import { criarCodificadorAliases } from './codificar-aliases.ts';
import type { PerfilAliases } from './dados-aliases.ts';
import { lerParTexto } from './dados-literais.ts';
import { lerDestinoShard, lerDestinoShardLiteral, type PerfilDadosShard } from './dados-shard.ts';
import type { PerfilBanco } from './rotas.ts';
import tabelaFixa from '../../config/aliases-manual-a1.json' with { type: 'json' };

/** Prepara os dois JSONs do mesmo shard para a escolha do arquivo de publicação. */
export function serializarShard(
  registros: readonly (readonly [string, string])[],
  perfil: PerfilDadosShard & { aliases: PerfilAliases },
  banco: PerfilBanco,
): { literal: string; comAliases: string } {
  if (!Array.isArray(registros) || registros.length === 0) throw new TypeError('Shard vazio ou inválido.');
  const pares = Array.from(registros, lerParTexto);
  pares.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const primeiroCodigo = pares[0][0];

  const lista = banco.shard.layout === 'p1l1';
  const literal = lista ? pares : [perfil.identificador, perfil.versaoLiteral, perfil.versaoCanonizacao, pares];
  lerDestinoShardLiteral(literal, primeiroCodigo, perfil, banco);

  const { prefixos, segmentos } = lista ? tabelaFixa : perfil.aliases;
  const codificar = criarCodificadorAliases(prefixos, segmentos);
  const codificados = pares.map(([codigo, destino]) => [codigo, codificar(destino)]);
  const comAliases = lista ? codificados : [perfil.identificador, perfil.aliases.versao, perfil.versaoCanonizacao, codificados];
  lerDestinoShard(comAliases, primeiroCodigo, perfil, banco);
  return { literal: JSON.stringify(literal), comAliases: JSON.stringify(comAliases) };
}
