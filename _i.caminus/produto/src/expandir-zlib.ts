import { ZStream, Z_FINISH, Z_OK, Z_STREAM_END, zlibInflate, zlibInflateEnd, zlibInflateInit2 } from 'pako';

/** Lê um único fluxo zlib com saída limitada pelo perfil local do resolvedor. */
export function expandirZlib(entrada: Uint8Array, limite: number): Uint8Array {
  if (!Number.isSafeInteger(limite) || limite < 0) throw new RangeError('Limite de expansão inválido.');
  if (!(entrada instanceof Uint8Array)) throw new TypeError('Esperados bytes zlib.');

  const fluxo = new ZStream();
  if (zlibInflateInit2(fluxo, 15) !== Z_OK) throw new TypeError('Falha ao iniciar o leitor zlib.');
  try {
    fluxo.input = entrada;
    fluxo.avail_in = entrada.length;
    // O byte extra distingue o último byte permitido do primeiro excedente.
    fluxo.output = new Uint8Array(limite + 1);
    fluxo.avail_out = fluxo.output.length;
    const estado = zlibInflate(fluxo, Z_FINISH);
    if (fluxo.next_out > limite) throw new RangeError('JSON expandido excede o limite de leitura.');
    if (estado !== Z_STREAM_END || fluxo.avail_in !== 0) throw new TypeError('Fluxo zlib inválido.');
    return fluxo.output.subarray(0, fluxo.next_out);
  } finally {
    zlibInflateEnd(fluxo);
  }
}
