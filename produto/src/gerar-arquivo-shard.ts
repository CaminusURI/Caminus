import { deflate } from 'pako';
import type { PerfilAliases } from './dados-aliases.ts';
import type { PerfilDadosShard } from './dados-shard.ts';
import { escolherArquivoShard } from './escolher-arquivo-shard.ts';
import type { PerfilBanco } from './rotas.ts';
import { serializarShard } from './serializar-shard.ts';

/** Gera os bytes de um shard completo antes da publicação. */
export function gerarArquivoShard(
  registros: readonly (readonly [string, string])[],
  perfil: PerfilDadosShard & { aliases: PerfilAliases; limiteBuildBytes: number },
  banco: PerfilBanco,
): Uint8Array {
  const candidatos = serializarShard(registros, perfil, banco);
  return escolherArquivoShard(candidatos, perfil.limiteBuildBytes, bytes => deflate(bytes, { level: 6 }));
}
