import { validarDestinoCanonico } from './destino.ts';

export interface PerfilDadosLiterais {
  identificador: string;
  versaoLiteral: number;
  versaoCanonizacao: number;
}

/** Confere o perfil antes de expor as tuplas ao leitor da modalidade. */
export function lerRegistros(dado: unknown, perfil: PerfilDadosLiterais, versaoEsperada: number): readonly unknown[] {
  if (!Array.isArray(dado) || dado.length !== 4) throw new TypeError('Envelope de dados inválido.');
  const [identificador, versao, canonizacao, registros] = dado;
  if (identificador !== perfil.identificador || versao !== versaoEsperada ||
      canonizacao !== perfil.versaoCanonizacao) throw new TypeError('Perfil não confere.');
  if (!Array.isArray(registros) || !registros.length) throw new TypeError('Esperados registros não vazios.');
  return registros;
}

export function lerRegistrosLiterais(dado: unknown, perfil: PerfilDadosLiterais): readonly unknown[] {
  return lerRegistros(dado, perfil, perfil.versaoLiteral);
}

export function lerParTexto(registro: unknown): [string, string] {
  if (!Array.isArray(registro) || registro.length !== 2 ||
      typeof registro[0] !== 'string' || typeof registro[1] !== 'string') {
    throw new TypeError('Esperado um par de código e destino.');
  }
  return [registro[0], registro[1]];
}

export function lerParLiteral(registro: unknown): [string, string] {
  const [codigo, valor] = lerParTexto(registro);
  return [codigo, validarDestinoCanonico(valor)];
}
