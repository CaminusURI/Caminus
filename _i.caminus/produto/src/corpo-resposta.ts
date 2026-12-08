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
  try {
    return await lerRestanteLimitado(reader, limite, []);
  } finally {
    reader.releaseLock();
  }
}

/** Continua no mesmo leitor e inclui no limite os blocos que o chamador já recebeu. */
export async function lerRestanteLimitado(
  leitor: ReadableStreamDefaultReader<Uint8Array>, limite: number, iniciais: readonly Uint8Array[],
): Promise<Uint8Array> {
  const blocos: Uint8Array[] = [];
  let total = 0;
  function incorporar(bloco: Uint8Array): void {
    if (!bloco.byteLength) return;
    if (bloco.byteLength > limite - total) {
      const erro = new RangeError('O corpo da resposta excede o limite de leitura.');
      void leitor.cancel(erro).catch(() => {});
      throw erro;
    }
    blocos.push(new Uint8Array(bloco));
    total += bloco.byteLength;
  }
  for (const bloco of iniciais) incorporar(bloco);
  while (true) {
    const { done, value } = await leitor.read();
    if (done) break;
    incorporar(value);
  }
  if (blocos.length === 1) return blocos[0];
  const resultado = new Uint8Array(total);
  let posicao = 0;
  for (const bloco of blocos) {
    resultado.set(bloco, posicao);
    posicao += bloco.byteLength;
  }
  return resultado;
}
