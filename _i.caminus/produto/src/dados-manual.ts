import { lerParLiteral, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
export type { PerfilDadosLiterais } from './dados-literais.ts';

/** Obtém o destino literal de um envelope já interpretado para a pasta solicitada. O envelope deve conter exatamente um registro com string de URL HTTP(S) canônica. */
export function lerDestinoManual(dado: unknown, codigoEsperado: string, perfil: PerfilDadosLiterais): string {
  const tuplas = lerRegistrosLiterais(dado, perfil);
  if (tuplas.length !== 1) {
    throw new TypeError('Estrutura inválida: esperado array com exatamente uma tupla.');
  }

  const [codigo, destino] = lerParLiteral(tuplas[0]);

  if (codigo !== codigoEsperado) {
    throw new TypeError('Código não confere.');
  }

  return destino;
}
