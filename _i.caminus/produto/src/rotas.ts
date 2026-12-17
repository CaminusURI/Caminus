import { decodificarPosicional } from './codigo-posicional.ts';
import { caminhoShard, type PerfilShard } from './shard.ts';
import { normalizarCodigoManual, type PerfilManual } from './codigo-manual.ts';

/** Configuração pública usada para validar um código emitido pelo banco. */
export interface PerfilBanco {
  prefixo: string;
  alfabeto: string;
  maximo: string;
  shard: PerfilShard;
  layoutCompativel?: string;
}

export interface PerfilRotas {
  basePublica: string;
  prefixosInternos: readonly string[];
  banco: PerfilBanco;
  manual: PerfilManual & { arquivo: string };
}

export interface Rota {
  modalidade: 'manual' | 'banco';
  codigo: string;
  arquivo: string;
}

/** Seleciona o único arquivo de dados que pode responder pelo pathname. */
export function classificarRota(pathname: string, perfil: PerfilRotas): Rota | null {
  const base = perfil.basePublica.endsWith('/') ? perfil.basePublica : perfil.basePublica + '/';
  const entrada = codigoNaBase(pathname, base, perfil.prefixosInternos);
  if (entrada === null) return null;

  if (entrada.startsWith(perfil.banco.prefixo)) {
    const arquivo = arquivoDoCodigoBanco(entrada, perfil.banco);
    return arquivo === null ? null : { modalidade: 'banco', codigo: entrada, arquivo: base + arquivo };
  }

  const codigo = normalizarCodigoManual(entrada, perfil.manual);
  if (codigo === null) return null;
  return { modalidade: 'manual', codigo, arquivo: base + codigo + '/' + perfil.manual.arquivo };
}

/** Recebe um caminho já relativo à base pública e identifica o resolvedor e seus dados. */
export function caminhoDoResolvedor(caminho: string, perfil: PerfilRotas): boolean {
  const shards = '/' + perfil.banco.shard.raiz;
  if (caminho === '/404.html' || caminho === shards || caminho.startsWith(shards + '/')) return true;
  const relativo = { ...perfil, basePublica: '/' };
  if (classificarRota(caminho, relativo)) return true;
  const arquivo = '/' + perfil.manual.arquivo;
  return caminho.endsWith(arquivo) &&
    classificarRota(caminho.slice(0, -arquivo.length), relativo)?.modalidade === 'manual';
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

/** Retorna os perfis de publicação válidos para o banco fornecido. */
export function perfisDePublicacao(banco: PerfilBanco): PerfilBanco[] {
  const { layoutCompativel, ...ativo } = banco;
  if (layoutCompativel === undefined) return [ativo];

  const layoutAtivo = banco.shard.layout;
  const parValido = (layoutAtivo === 'p1' && layoutCompativel === 'p1l1') ||
                    (layoutAtivo === 'p1l1' && layoutCompativel === 'p1');

  if (!parValido) {
    throw new TypeError(`layoutCompativel inválido: (${layoutAtivo}, ${layoutCompativel})`);
  }

  return [ativo, { ...ativo, shard: { ...ativo.shard, layout: layoutCompativel } }];
}
