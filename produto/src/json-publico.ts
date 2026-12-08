/** Interpreta o corpo JSON textual antes da validação do envelope público. */
export function interpretarJsonPublico(bytes: Uint8Array, tipoConteudo: string | null): unknown {
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError('Bytes inválidos.');
  }

  if (tipoConteudo !== null) {
    const cabecalho = tipoConteudo.replace(/^[ \t]+|[ \t]+$/g, '');
    const essencia = cabecalho.split(';', 1)[0].replace(/[ \t]+$/, '');
    const conhecido = /^(?:application\/json|text\/plain|application\/octet-stream)$/i;
    const sufixoJson = /^[!#$%&'*+.^_\x60|~A-Za-z0-9-]+\/[!#$%&'*+.^_\x60|~A-Za-z0-9-]+\+json$/i;
    if (cabecalho && !conhecido.test(essencia) && !sufixoJson.test(essencia)) {
      throw new TypeError('Tipo de conteúdo incompatível com os dados JSON.');
    }
  }

  // TextDecoder consome um BOM inicial e rejeita bytes UTF-8 inválidos.
  const texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  if (!/^[ \t\r\n]*\[/.test(texto)) {
    throw new TypeError('Corpo sem prefixo de array JSON.');
  }

  try {
    return JSON.parse(texto);
  } catch {
    throw new TypeError('JSON truncado ou inválido.');
  }
}
