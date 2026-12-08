import { lerParLiteral, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
import { arquivoDoCodigoBanco, type PerfilBanco } from './rotas.ts';

/** Valida o shard inteiro antes de indicar presença ou ausência da chave. */
export function lerDestinoShardLiteral(
  dado: unknown, codigoEsperado: string, perfil: PerfilDadosLiterais, banco: PerfilBanco,
): string | null {
  const arquivo = arquivoDoCodigoBanco(codigoEsperado, banco);
  if (arquivo === null) throw new TypeError('Código de banco inválido.');

  const destinos = new Set<string>();
  let anterior = '';
  let encontrado: string | null = null;
  for (const registro of lerRegistrosLiterais(dado, perfil)) {
    const [codigo, destino] = lerParLiteral(registro);
    if (arquivoDoCodigoBanco(codigo, banco) !== arquivo) throw new TypeError('Código incompatível com o shard.');
    if (codigo <= anterior) throw new TypeError('Códigos fora da ordem ASCII estrita.');
    if (destinos.has(destino)) throw new TypeError('Destino repetido no shard.');
    anterior = codigo;
    destinos.add(destino);
    if (codigo === codigoEsperado) encontrado = destino;
  }
  return encontrado;
}
