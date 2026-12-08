/** Limita o tempo total da tarefa, inclusive quando o processamento atrasa o temporizador. */
export async function comPrazo<T>(
  milissegundos: number, tarefa: (sinal: AbortSignal) => Promise<T>,
): Promise<T> {
  if (!Number.isInteger(milissegundos) || milissegundos < 1 || milissegundos > 2147483647) {
    throw new RangeError('Prazo deve ser um inteiro entre 1 e 2147483647 milissegundos.');
  }

  const controlador = new AbortController();
  const fim = performance.now() + milissegundos;
  const erroPrazo = new DOMException('A tentativa excedeu o prazo.', 'TimeoutError');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const vencimento = new Promise<never>((_, rejeitar) => {
    timer = setTimeout(() => {
      rejeitar(erroPrazo);
      controlador.abort(erroPrazo);
    }, milissegundos);
  });

  function conferirPrazo(): void {
    if (controlador.signal.aborted || performance.now() >= fim) {
      controlador.abort(erroPrazo);
      throw erroPrazo;
    }
  }

  try {
    let valor: T;
    try {
      valor = await Promise.race([vencimento, tarefa(controlador.signal)]);
    } catch (erro) {
      conferirPrazo();
      throw erro;
    }
    conferirPrazo();
    return valor;
  } finally {
    clearTimeout(timer);
  }
}
