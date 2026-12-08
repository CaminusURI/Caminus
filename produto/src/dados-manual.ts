import { validarDestinoCanonico } from './destino.ts';

export interface PerfilDadosLiterais {
  identificador: string;
  versaoLiteral: number;
  versaoCanonizacao: number;
}

/** Obtém o destino literal de um envelope já interpretado para a pasta solicitada. */
export function lerDestinoManual(dado: unknown, codigoEsperado: string, perfil: PerfilDadosLiterais): string {
  if (!Array.isArray(dado) || dado.length !== 4) {
    throw new TypeError('Estrutura inválida: esperado array com exatamente 4 posições.');
  }

  const [identificador, versaoLiteral, versaoCanonizacao, tuplas] = dado;

  if (identificador !== perfil.identificador ||
      versaoLiteral !== perfil.versaoLiteral ||
      versaoCanonizacao !== perfil.versaoCanonizacao) {
    throw new TypeError('Perfil não confere.');
  }

  if (!Array.isArray(tuplas) || tuplas.length !== 1) {
    throw new TypeError('Estrutura inválida: esperado array com exatamente uma tupla.');
  }

  const tupla = tuplas[0];
  if (!Array.isArray(tupla) || tupla.length !== 2) {
    throw new TypeError('Estrutura inválida: esperado tupla com exatamente 2 itens.');
  }

  const [codigo, destino] = tupla;

  if (codigo !== codigoEsperado) {
    throw new TypeError('Código não confere.');
  }

  return validarDestinoCanonico(destino);
}
