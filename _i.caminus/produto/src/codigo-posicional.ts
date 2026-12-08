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
  validarAlfabeto(alfabeto);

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

/**
 * Converte uma representação posicional em bigint, dado um alfabeto e o máximo permitido.
 * @param codigo - A string contendo os dígitos do alfabeto.
 * @param alfabeto - Array ordenado de dígitos únicos, cada um sendo uma string de exatamente um ponto de código.
 * @param maximo - Valor máximo permitido (inclusivo). Deve ser >= 0.
 * @returns O valor bigint correspondente.
 * @throws {RangeError} Se o valor estiver fora do intervalo [0, maximo].
 * @throws {Error} Se o alfabeto for inválido (menos de 2 dígitos, duplicatas, dígitos vazios ou símbolos com mais de um ponto de código).
 * @throws {Error} Se a entrada for vazia, conter dígitos desconhecidos, ou tiver zero inicial em código com mais de um dígito.
 */
export function decodificarPosicional(
  codigo: string,
  alfabeto: readonly string[],
  maximo: bigint
): bigint {
  const mapaDigitos = validarAlfabeto(alfabeto);

  // Validação do máximo
  if (typeof maximo !== 'bigint') {
    throw new TypeError('Máximo deve ser bigint.');
  }

  if (maximo < 0n) {
    throw new RangeError('Máximo deve ser não negativo.');
  }

  // Validação do código
  if (typeof codigo !== 'string') {
    throw new TypeError('Código deve ser string.');
  }

  // Rejeitar entrada vazia
  if (codigo.length === 0) {
    throw new Error('Código não pode ser vazio.');
  }

  // Verificar zero inicial em código com mais de um dígito
  if (codigo !== alfabeto[0] && codigo.codePointAt(0) === alfabeto[0].codePointAt(0)) {
    throw new Error('Código não pode ter zero inicial em representação com mais de um dígito.');
  }

  const base = BigInt(alfabeto.length);
  let resultado = 0n;

  // Processar cada ponto de código Unicode
  for (const caractere of codigo) {
    const indice = mapaDigitos.get(caractere);
    if (indice === undefined) {
      throw new Error(`Dígito desconhecido: ${caractere}`);
    }

    resultado = resultado * base + BigInt(indice);

    // Interromper ao exceder o limite
    if (resultado > maximo) {
      throw new RangeError('Valor decodificado excede o máximo permitido.');
    }
  }

  return resultado;
}

function validarAlfabeto(alfabeto: readonly string[]): Map<string, number> {
  if (!Array.isArray(alfabeto)) {
    throw new Error('Alfabeto deve ser um array.');
  }

  if (alfabeto.length < 2) {
    throw new Error('Alfabeto deve ter pelo menos dois dígitos.');
  }

  const digitos = new Map<string, number>();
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
    digitos.set(digito, digitos.size);
  }
  return digitos;
}
