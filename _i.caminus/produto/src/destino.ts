/** Canoniza um destino pelo perfil 1 do RCF, preservando a serialização WHATWG. */
export function canonizarDestino(entrada: unknown): string {
  if (typeof entrada !== 'string') {
    throw new TypeError('Entrada deve ser string.');
  }

  // O parser aceita e normaliza certas grafias que o cadastro precisa rejeitar.
  const autoridade = /^https?:\/\/([^/?#]+)/i.exec(entrada)?.[1];
  if (!autoridade || autoridade.includes('@') || /[\x00-\x20\x7f\\]|%(?![0-9a-f]{2})/i.test(entrada)) {
    throw new TypeError('Grafia original inválida.');
  }

  const url = new URL(entrada);
  if (!url.hostname) {
    throw new TypeError('Destino sem host.');
  }
  return url.href;
}

/** Exige a serialização canônica antes de usar um destino armazenado. */
export function validarDestinoCanonico(entrada: unknown): string {
  const canonizado = canonizarDestino(entrada);
  if (canonizado !== entrada) {
    throw new TypeError('Grafia original inválida: entrada não está na forma canônica.');
  }
  return canonizado;
}
