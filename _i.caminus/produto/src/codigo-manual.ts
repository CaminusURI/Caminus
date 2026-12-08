/** Gramática das pastas sob a raiz manual da publicação. */
export interface PerfilManual {
  maxSegmentos: number;
  maxCaracteresPorSegmento: number;
  normalizacao: string;
  iniciais: string;
  adicionais: string;
  segmentosReservados: readonly string[];
}

/** Retorna o caminho canônico da pasta, relativo à base, ou null para um código inválido. */
export function normalizarCodigoManual(codigo: string, perfil: PerfilManual): string | null {
  if (perfil.normalizacao !== 'ascii-minusculas') {
    throw new TypeError('Normalização manual desconhecida.');
  }
  if (typeof codigo !== 'string' || /[.%\\?#]/.test(codigo)) return null;
  const semBarraFinal = codigo.endsWith('/') ? codigo.slice(0, -1) : codigo;
  const segmentos = semBarraFinal.split('/');
  if (segmentos.length > perfil.maxSegmentos) return null;

  const permitidos = perfil.iniciais + perfil.adicionais;
  const canonicos: string[] = [];
  for (const segmento of segmentos) {
    if (!segmento || segmento.length > perfil.maxCaracteresPorSegmento) return null;
    const canonico = segmento.replace(/[A-Z]/g, letra => letra.toLowerCase());
    if (!perfil.iniciais.includes(canonico[0]) || perfil.segmentosReservados.includes(canonico)) {
      return null;
    }
    for (const caractere of canonico) {
      if (!permitidos.includes(caractere)) return null;
    }
    canonicos.push(canonico);
  }
  return canonicos.join('/');
}
