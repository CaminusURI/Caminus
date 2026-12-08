/**
 * Codificação posicional de inteiros grandes em alfabetos personalizados.
 * @module produto/src/codigo-posicional
 */

/**
 * Converte um valor bigint em sua representação posicional em um alfabeto dado.
 * @param valor - O valor inteiro não negativo a ser codificado.
 * @param alfabeto - Array ordenado de dígitos únicos, cada um sendo uma string de exatamente um ponto de código.
 * @param maximo - Valor máximo permitido (inclusivo). Deve ser >= 0.
 * @returns A representação posicional como string de dígitos do alfabeto.
 * @throws {RangeError} Se o valor estiver fora do intervalo [0, maximo].
 * @throws {Error} Se o alfabeto for inválido (menos de 2 dígitos, duplicatas, dígitos vazios ou símbolos com mais de um ponto de código).
 */
export function codificarPosicional(
  valor: bigint,
  alfabeto: readonly string[],
  maximo: bigint
): string {
  // Validação do alfabeto
  if (!Array.isArray(alfabeto)) {
    throw new Error('Alfabeto deve ser um array.');
  }

  if (alfabeto.length < 2) {
    throw new Error('Alfabeto deve ter pelo menos dois dígitos.');
  }

  const digitos = new Set<string>();
  for (const digito of alfabeto) {
    if (typeof digito !== 'string') {
      throw new Error('Cada dígito do alfabeto deve ser uma string.');
    }
    if (digito.length === 0) {
      throw new Error('Alfabeto não pode conter dígitos vazios.');
    }
    if (Array.from(digito).length > 1) {
      throw new Error('Cada dígito do alfabeto deve ter exatamente um ponto de código.');
    }
    if (digitos.has(digito)) {
      throw new Error('Alfabeto não pode conter dígitos duplicados.');
    }
    digitos.add(digito);
  }

  // Validação do valor e do máximo
  if (typeof valor !== 'bigint' || typeof maximo !== 'bigint') {
    throw new TypeError('Valor e máximo devem ser bigint.');
  }

  if (valor < 0n) {
    throw new RangeError('Valor deve ser não negativo.');
  }

  if (maximo < 0n) {
    throw new RangeError('Máximo deve ser não negativo.');
  }

  if (valor > maximo) {
    throw new RangeError('Valor deve estar no intervalo [0, máximo].');
  }

  const base = BigInt(alfabeto.length);

  // Caso especial: valor zero
  if (valor === 0n) {
    return alfabeto[0];
  }

  let valorRestante = valor;
  const digitosCodificados: string[] = [];

  // Conversão posicional com bigint
  while (valorRestante > 0n) {
    const indice = Number(valorRestante % base);
    digitosCodificados.push(alfabeto[indice]);
    valorRestante = valorRestante / base;
  }

  // Inverter para obter a ordem correta (do mais significativo para o menos significativo)
  digitosCodificados.reverse();

  return digitosCodificados.join('');
}
