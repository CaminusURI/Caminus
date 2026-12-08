import { deflateSync } from 'node:zlib';
import type { PerfilAliases } from './dados-aliases.ts';
import type { PerfilDadosShard } from './dados-shard.ts';
import { escolherArquivoShard } from './escolher-arquivo-shard.ts';
import type { PerfilBanco } from './rotas.ts';
import { serializarShard } from './serializar-shard.ts';

export type PerfilGeracaoShard = PerfilDadosShard & { aliases: PerfilAliases; limiteBuildBytes: number };

/** Gera os bytes de um shard completo antes da publicação. */
export function gerarArquivoShard(
  registros: readonly (readonly [string, string])[],
  perfil: PerfilGeracaoShard,
  banco: PerfilBanco,
): Uint8Array {
  const candidatos = serializarShard(registros, perfil, banco);
  return escolherArquivoShard(candidatos, perfil.limiteBuildBytes, bytes => deflateSync(bytes, { level: 6 }));
}
