import { lerParLiteral, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
import { validarDestinoCanonico } from './destino.ts';
export type { PerfilDadosLiterais } from './dados-literais.ts';

/** Lê o destino da pasta. No envelope legado, confere também o código armazenado. */
export function lerDestinoManual(dado: unknown, codigoEsperado: string, perfil: PerfilDadosLiterais): string {
  if (Array.isArray(dado) && dado.length === 1) {
    return validarDestinoCanonico(dado[0]);
  }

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
