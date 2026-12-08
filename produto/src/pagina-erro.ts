export const LIMITE_PREFIXO = 1024;
type PaginaErro = 'projeto' | 'html' | null;

/** Classifica o prefixo da resposta sem interpretar os dados do cadastro. */
export function identificarPaginaErro(bytes: Uint8Array, tipo: string | null, marcador: string): PaginaErro {
  const prefixo = bytes.subarray(0, LIMITE_PREFIXO);
  // TextDecoder ignora o BOM UTF-8 inicial. O espaço de HTML inclui form feed.
  const texto = new TextDecoder().decode(prefixo);
  if (/^[\t\n\f\r ]*</.test(texto)) {
    return marcador.length > 0 && texto.includes(marcador) ? 'projeto' : 'html';
  }
  return tipo !== null && /^[ \t]*text\/html[ \t]*(?:;|$)/i.test(tipo) ? 'html' : null;
}

/** Lê somente o prefixo necessário da mesma resposta, inclusive quando o status é 404. */
export async function inspecionarRespostaErro(resposta: Response, marcador: string): Promise<PaginaErro> {
  const tipo = resposta.headers.get('content-type');
  if (!resposta.body) return identificarPaginaErro(new Uint8Array(), tipo, marcador);

  const prefixo = new Uint8Array(LIMITE_PREFIXO);
  const leitor = resposta.body.getReader();
  let total = 0;
  try {
    while (total < LIMITE_PREFIXO) {
      const { done, value } = await leitor.read();
      if (done) break;
      const trecho = value.subarray(0, LIMITE_PREFIXO - total);
      prefixo.set(trecho, total);
      total += trecho.byteLength;
    }
    if (total === LIMITE_PREFIXO) void leitor.cancel().catch(() => {});
  } finally {
    leitor.releaseLock();
  }
  return identificarPaginaErro(prefixo.subarray(0, total), tipo, marcador);
}
