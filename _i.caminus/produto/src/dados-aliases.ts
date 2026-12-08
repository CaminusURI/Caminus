import { criarCodecAliases } from './aliases.ts';
import { lerParTexto } from './dados-literais.ts';
import { validarDestinoCanonico } from './destino.ts';

export interface PerfilAliases {
  versao: number;
  prefixos: Readonly<Record<string, string>>;
  segmentos: Readonly<Record<string, string>>;
  limiteDestinosBytes: number;
}

/** Compartilha o saldo de expansão entre as tuplas de um único shard. */
export function criarLeitorParAliases(perfil: PerfilAliases) {
  let saldo = perfil.limiteDestinosBytes;
  if (!Number.isSafeInteger(saldo) || saldo < 0) throw new RangeError('Orçamento de destinos inválido.');
  const codec = criarCodecAliases(perfil.prefixos, perfil.segmentos);
  return (registro: unknown): [string, string] => {
    const [codigo, valor] = lerParTexto(registro);
    const { destino, bytes } = codec.decodificarComTamanho(valor, saldo);
    const canonico = validarDestinoCanonico(destino);
    saldo -= bytes;
    return [codigo, canonico];
  };
}
