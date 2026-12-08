export function escolherArquivoShard(
  jsons: { literal: string; comAliases: string },
  limiteBuildBytes: number,
  compactarZlib: (entrada: Uint8Array) => Uint8Array,
): Uint8Array {
  if (!Number.isSafeInteger(limiteBuildBytes) || limiteBuildBytes < 0) {
    throw new RangeError('O orçamento deve ser um inteiro seguro não negativo.');
  }

  const encoder = new TextEncoder();
  const diretos = [jsons.literal, jsons.comAliases]
    .map(json => encoder.encode(json))
    .filter(bytes => bytes.length <= limiteBuildBytes);
  if (diretos.length === 0) throw new RangeError('Nenhum JSON elegível após aplicar o limite.');

  // Em empate, mantém o primeiro: direto antes de zlib e literal antes de aliases.
  const candidatos = [...diretos, ...diretos.map(bytes => compactarZlib(bytes))];
  return candidatos.reduce((menor, atual) => atual.length < menor.length ? atual : menor);
}
