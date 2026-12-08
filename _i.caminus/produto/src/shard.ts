import { codificarPosicional } from './codigo-posicional.ts';

/** Campos do perfil público usados para localizar um shard sem I/O. */
export interface PerfilShard {
  raiz: string;
  layout: string;
  buckets: number;
  digitos: string;
  extensao: string;
}

function validarPerfil({ raiz, layout, buckets, digitos, extensao }: PerfilShard): void {
  if (!Number.isSafeInteger(buckets) || buckets < 2) {
    throw new RangeError('A quantidade de buckets deve ser um inteiro seguro de pelo menos dois.');
  }

  if (typeof digitos !== 'string' || !/^[A-Za-z0-9]{2,}$/.test(digitos)
      || new Set(digitos.toLowerCase()).size !== digitos.length) {
    throw new TypeError('Os dígitos devem ser alfanuméricos ASCII e distintos inclusive sem caixa.');
  }

  if (typeof raiz !== 'string' || !/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(raiz) ||
      typeof layout !== 'string' || !/^[A-Za-z0-9_-]+$/.test(layout)) {
    throw new TypeError('Raiz e layout devem ser segmentos ASCII válidos.');
  }
  if (typeof extensao !== 'string' || !/^[A-Za-z0-9]+$/.test(extensao)) {
    throw new TypeError('A extensão deve ser alfanumérica ASCII.');
  }
}

/** Devolve o caminho relativo à base pública para o valor já decodificado. */
export function caminhoShard(valor: bigint, perfil: PerfilShard): string {
  if (typeof valor !== 'bigint' || valor < 0n) {
    throw new TypeError('O valor deve ser um bigint não negativo.');
  }
  validarPerfil(perfil);
  const quantidade = BigInt(perfil.buckets);
  const maximo = quantidade - 1n;
  const alfabeto = Array.from(perfil.digitos);
  const largura = codificarPosicional(maximo, alfabeto, maximo).length;
  const bucket = codificarPosicional(valor % quantidade, alfabeto, maximo);
  const segmentos = bucket.padStart(largura, alfabeto[0]).split('');
  return [perfil.raiz, perfil.layout, ...segmentos].join('/') + '.' + perfil.extensao;
}
