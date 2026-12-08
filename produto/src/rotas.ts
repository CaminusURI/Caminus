import { decodificarPosicional } from './codigo-posicional.ts';
import { caminhoShard, type PerfilShard } from './shard.ts';

/** Configuração pública usada para validar um código emitido pelo banco. */
export interface PerfilBanco {
  prefixo: string;
  alfabeto: string;
  maximo: string;
  shard: PerfilShard;
}

/** Extrai a grafia relativa à base e preserva a barra terminal para a classificação. */
export function codigoNaBase(
  pathname: string, basePublica: string, prefixosInternos: readonly string[],
): string | null {
  const base = basePublica.endsWith('/') ? basePublica : basePublica + '/';
  if (!pathname.startsWith(base)) return null;
  const codigo = pathname.slice(base.length);
  if (!codigo || codigo.startsWith('/') || codigo.includes('//') || /[.%\\?#]/.test(codigo)) return null;

  const primeiro = codigo.split('/', 1)[0].replace(/[A-Z]/g, letra => letra.toLowerCase());
  if (prefixosInternos.some(prefixo => primeiro.startsWith(prefixo.toLowerCase()))) return null;
  return codigo;
}

/** Localiza o shard de um código do banco, com prefixo e sem barras externas. */
export function arquivoDoCodigoBanco(codigo: string, perfil: PerfilBanco): string | null {
  if (!codigo.startsWith(perfil.prefixo) || /[/.%\\?#]/.test(codigo)) return null;
  const maximo = BigInt(perfil.maximo);
  const digitos = codigo.slice(perfil.prefixo.length);
  let valor: bigint;
  try {
    valor = decodificarPosicional(digitos, Array.from(perfil.alfabeto), maximo);
  } catch {
    return null;
  }
  return caminhoShard(valor, perfil.shard);
}
