type Tabela = Readonly<Record<string, string>>;

function ordenarExpansoes(tabela: Tabela, prefixos: boolean): [string, string][] {
  if (!tabela || typeof tabela !== 'object' || Array.isArray(tabela)) {
    throw new TypeError('Esperada uma tabela de aliases.');
  }
  const entradas = Object.entries(tabela);
  if (prefixos && !entradas.length) throw new TypeError('Esperado ao menos um prefixo.');
  const expansoes = new Set<string>();
  for (const [id, trecho] of entradas) {
    if (id.length !== 1 || id < ' ' || id > '~' || id === '!') {
      throw new TypeError('Identificador de alias inválido.');
    }
    if (typeof trecho !== 'string' || !trecho.length || expansoes.has(trecho)) {
      throw new TypeError('Expansão de alias vazia, repetida ou inválida.');
    }
    expansoes.add(trecho);
  }
  return entradas.sort((a, b) => b[1].length - a[1].length);
}

/** Captura a tabela da versão. A canonização do destino precede a codificação. */
export function criarCodificadorAliases(prefixos: Tabela, segmentos: Tabela): (url: string) => string {
  const inicio = ordenarExpansoes(prefixos, true);
  const corpo = ordenarExpansoes(segmentos, false);
  return (url) => {
    const prefixo = inicio.find(([, trecho]) => url.startsWith(trecho));
    if (!prefixo) throw new TypeError('Prefixo ausente na tabela de aliases.');
    let resultado = prefixo[0];
    for (let pos = prefixo[1].length; pos < url.length;) {
      const segmento = corpo.find(([, trecho]) => url.startsWith(trecho, pos));
      if (segmento) {
        resultado += '!' + segmento[0];
        pos += segmento[1].length;
      } else {
        resultado += url[pos] === '!' ? '!!' : url[pos];
        pos++;
      }
    }
    return resultado;
  };
}
