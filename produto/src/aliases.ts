import { criarCodificadorAliases } from './codificar-aliases.ts';

type Tabela = Readonly<Record<string, string>>;

export function criarCodecAliases(prefixos: Tabela, segmentos: Tabela) {
  const codificar = criarCodificadorAliases(prefixos, segmentos);
  const mapaPrefixos = new Map(Object.entries(prefixos));
  const mapaSegmentos = new Map(Object.entries(segmentos));

  function decodificarComTamanho(valor: string, limiteBytes: number) {
    if (!Number.isSafeInteger(limiteBytes) || limiteBytes < 0) {
      throw new RangeError('Orçamento de bytes inválido.');
    }
    if (typeof valor !== 'string' || !valor.length) {
      throw new TypeError('Valor para decodificação inválido.');
    }

    let resultado = '';
    let bytes = 0;
    let substitutoAlto = false;
    function anexar(trecho: string) {
      // Um par substituto ocupa quatro bytes, inclusive quando atravessa duas expansões.
      for (let i = 0; i < trecho.length; i++) {
        const unidade = trecho.charCodeAt(i);
        if (unidade <= 0x7f || (substitutoAlto && unidade >= 0xdc00 && unidade <= 0xdfff)) bytes++;
        else if (unidade <= 0x7ff) bytes += 2;
        else bytes += 3;
        if (bytes > limiteBytes) throw new RangeError('Estouro de orçamento de bytes.');
        substitutoAlto = unidade >= 0xd800 && unidade <= 0xdbff;
      }
      resultado += trecho;
    }

    const prefixo = mapaPrefixos.get(valor[0]);
    if (prefixo === undefined) throw new TypeError('Seletor de prefixo desconhecido.');
    anexar(prefixo);
    for (let pos = 1; pos < valor.length;) {
      if (valor[pos] === '!') {
        const id = valor[pos + 1];
        if (id === undefined) throw new TypeError('Escape final inválido.');
        const expansao = id === '!' ? '!' : mapaSegmentos.get(id);
        if (expansao === undefined) throw new TypeError('Alias de segmento desconhecido.');
        anexar(expansao);
        pos += 2;
      } else {
        const literal = String.fromCodePoint(valor.codePointAt(pos)!);
        anexar(literal);
        pos += literal.length;
      }
    }

    if (codificar(resultado) !== valor) throw new TypeError('Representação não canônica.');
    return { destino: resultado, bytes };
  }

  function decodificar(valor: string, limiteBytes: number): string {
    return decodificarComTamanho(valor, limiteBytes).destino;
  }

  return { codificar, decodificar, decodificarComTamanho };
}
