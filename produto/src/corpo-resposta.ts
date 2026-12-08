/**
 * Lê até `limite` bytes do corpo de uma `Response`, usando leitura incremental via reader.
 * @param resposta Response já obtida (body pode ser null).
 * @param limite Número máximo de bytes admitidos, um inteiro seguro não negativo.
 * @returns Uint8Array com até `limite` bytes lidos.
 * @throws RangeError se o limite for inválido ou um bloco exceder o saldo disponível.
 * @throws TypeError se o corpo for inacessível.
 */
export async function lerCorpoLimitado(resposta: Response, limite: number): Promise<Uint8Array> {
  if (!Number.isSafeInteger(limite) || limite < 0) {
    throw new RangeError('O limite deve ser um inteiro seguro não negativo.');
  }

  const corpo = resposta.body;
  if (corpo === null) {
    return new Uint8Array(0);
  }

  const reader = corpo.getReader();
  const chunks: Uint8Array[] = [];
  let totalLido = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      if (value.byteLength === 0) {
        continue;
      }

      const saldo = limite - totalLido;

      if (value.byteLength > saldo) {
        const erro = new RangeError('O corpo da resposta excede o limite de leitura.');
        // A falha já é conhecida, mesmo se a origem demorar a concluir o cancelamento.
        void reader.cancel(erro).catch(() => {});
        throw erro;
      }

      const chunkAdmitido = new Uint8Array(value);
      chunks.push(chunkAdmitido);
      totalLido += chunkAdmitido.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const resultado = new Uint8Array(totalLido);
  let offset = 0;
  for (const chunk of chunks) {
    resultado.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return resultado;
}
