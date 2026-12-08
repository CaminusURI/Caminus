/** Obtém a resposta do único arquivo selecionado pela rota, sem consumir o corpo. */
export async function consultarArquivo(
  arquivo: string, origem: string, sinal: AbortSignal,
): Promise<Response> {
  if (!arquivo.startsWith('/') || arquivo.startsWith('//') || /[\\?#\x00-\x1f\x7f]/.test(arquivo)) {
    throw new TypeError('Caminho de dados inválido.');
  }
  const url = new URL(arquivo, origem);
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.origin !== origem || url.pathname !== arquivo) {
    throw new TypeError('O arquivo deve conservar a origem e o caminho selecionado.');
  }
  return fetch(url, {
    method: 'GET',
    mode: 'same-origin',
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    signal: sinal,
  });
}
