import { lerParLiteral, lerRegistrosLiterais, type PerfilDadosLiterais } from './dados-literais.ts';
import { validarDestinoCanonico } from './destino.ts';
import { criarCodecAliases } from './aliases.ts';
import aliasesManualA1 from '../../config/aliases-manual-a1.json' with { type: 'json' };
export type { PerfilDadosLiterais } from './dados-literais.ts';

type PerfilManualA1 = PerfilDadosLiterais & {
  manualA1?: boolean;
  aliases?: { limiteDestinosBytes: number };
};

// A tag identifica a tabela publicada, inclusive em instalações que personalizam os shards.
const codecManualA1 = criarCodecAliases(aliasesManualA1.prefixos, aliasesManualA1.segmentos);

/** Lê o destino da pasta. No envelope legado, confere também o código armazenado. */
export function lerDestinoManual(dado: unknown, codigoEsperado: string, perfil: PerfilManualA1): string {
  if (Array.isArray(dado) && dado.length === 1) {
    const valor = dado[0];
    if (typeof valor === 'string' && valor.startsWith('a1:')) {
      if (perfil.manualA1 !== true || perfil.versaoCanonizacao !== 1) {
        throw new TypeError('Ramo manual a1 desativado ou versão incorreta.');
      }
      const limite = perfil.aliases?.limiteDestinosBytes;
      if (limite === undefined) {
        throw new TypeError('Limite de bytes não especificado.');
      }
      return validarDestinoCanonico(codecManualA1.decodificar(valor.slice(3), limite));
    }
    return validarDestinoCanonico(valor);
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

/** Serializa um destino em JSON, respeitando perfil e opções de compactação manual a1. */
export function serializarDestinoManual(
  destino: string, perfil: PerfilManualA1 & { limiteBuildBytes: number }, usarAliases = false
): string {
  const destinoValidado = validarDestinoCanonico(destino);
  if (!Number.isSafeInteger(perfil.limiteBuildBytes) || perfil.limiteBuildBytes <= 0) {
    throw new RangeError('Limite de build inválido.');
  }
  const utf8 = new TextEncoder();
  let saida = JSON.stringify([destinoValidado]);
  let bytesSaida = utf8.encode(saida).length;
  const limiteExpandido = perfil.aliases?.limiteDestinosBytes;
  if (usarAliases && perfil.manualA1 === true && perfil.versaoCanonizacao === 1 &&
      limiteExpandido !== undefined && Number.isSafeInteger(limiteExpandido) &&
      utf8.encode(destinoValidado).length <= limiteExpandido) {
    const candidato = JSON.stringify(['a1:' + codecManualA1.codificar(destinoValidado)]);
    const bytesCandidato = utf8.encode(candidato).length;
    if (bytesCandidato < bytesSaida) {
      saida = candidato;
      bytesSaida = bytesCandidato;
    }
  }
  if (bytesSaida > perfil.limiteBuildBytes) throw new RangeError('Cadastro excede o limite de build.');
  return saida;
}
