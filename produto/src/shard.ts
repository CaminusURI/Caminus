/** Interface para configuração de shard */
export interface PerfilShard {
  raiz: string;
  layout: string;
  buckets: number;
  digitos: string;
  extensao: string;
}

/**
 * Valida se uma string contém apenas caracteres ASCII seguros [A-Za-z0-9_-]
 */
function ehAsciiSeguro(str: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(str);
}

/**
 * Valida se uma string contém apenas caracteres alfanuméricos ASCII
 */
function ehAlfanumerico(str: string): boolean {
  return /^[A-Za-z0-9]+$/.test(str);
}

/**
 * Valida se todos os caracteres em uma string são distintos (comparação sem caixa)
 */
function caracteresDistintosSemCaixa(str: string): boolean {
  const lower = str.toLowerCase();
  const set = new Set(lower);
  return set.size === lower.length;
}

/**
 * Valida um perfil de shard conforme as regras especificadas
 */
function validarPerfil(perfil: PerfilShard): void {
  // valor bigint não negativo (validado na função principal)
  
  // buckets inteiro seguro >= 2
  if (!Number.isInteger(perfil.buckets) || perfil.buckets < 2) {
    throw new Error('buckets deve ser inteiro >= 2');
  }
  
  // dígitos ASCII alfanuméricos distintos (comparação sem caixa)
  if (!ehAlfanumerico(perfil.digitos) || !caracteresDistintosSemCaixa(perfil.digitos)) {
    throw new Error('digitos deve ser string ASCII alfanumérica com caracteres distintos');
  }
  
  // raiz e layout segmentos ASCII seguros [A-Za-z0-9_-]+
  if (!ehAsciiSeguro(perfil.raiz)) {
    throw new Error('raiz deve ser segmento ASCII seguro [A-Za-z0-9_-]+');
  }
  if (!ehAsciiSeguro(perfil.layout)) {
    throw new Error('layout deve ser segmento ASCII seguro [A-Za-z0-9_-]+');
  }
  
  // extensão alfanumérica
  if (!ehAlfanumerico(perfil.extensao)) {
    throw new Error('extensao deve ser alfanumérica');
  }
}

/**
 * Codifica um valor bigint em um caminho shard conforme o perfil
 * @param valor Valor bigint não negativo
 * @param perfil Configuração do shard
 * @returns Caminho shard formatado
 */
export function caminhoShard(valor: bigint, perfil: PerfilShard): string {
  // Validações
  if (valor < 0n) {
    throw new Error('valor deve ser bigint não negativo');
  }
  validarPerfil(perfil);
  
  const { raiz, layout, buckets, digitos, extensao } = perfil;
  
  // Derivar bucket pelo resto bigint
  const bucket = Number(valor % BigInt(buckets));
  
  // Calcular largura: representação de buckets-1 na base do alfabeto
  const base = digitos.length;
  const maximo = buckets - 1;
  
  // Calcular número de dígitos necessários
  let largura = 1;
  let valorParaLargura = BigInt(base);
  while (BigInt(maximo) >= valorParaLargura) {
    largura++;
    valorParaLargura *= BigInt(base);
  }
  
  // Obter o primeiro dígito para preenchimento
  const primeiroDigito = digitos[0];
  
  // Codificar bucket usando codificação posicional
  const alfabeto = digitos.split('');
  const bucketCodificado = codificarPosicional(BigInt(bucket), alfabeto, BigInt(maximo));
  
  // Completar à esquerda com o primeiro dígito
  const bucketPreenchido = bucketCodificado.padStart(largura, primeiroDigito);
  
  // Construir o caminho: raiz/layout/dígitos.extensao
  // Um dígito por segmento, extensão no último
  const partes = bucketPreenchido.split('');
  const caminho = `${raiz}/${layout}/${partes.join('/')}${extensao}`;
  
  return caminho;
}

/**
 * Codifica um valor bigint em um alfabeto personalizado
 * @param valor Valor bigint a codificar
 * @param alfabeto Array de caracteres do alfabeto
 * @param maximo Valor máximo esperado para cálculo de largura
 * @returns String codificada
 */
function codificarPosicional(valor: bigint, alfabeto: readonly string[], maximo: bigint): string {
  const base = alfabeto.length;
  const maximoDigits = Math.ceil(Math.log(Number(maximo) + 1) / Math.log(base));
  
  if (valor < 0n || valor > maximo) {
    throw new Error('valor fora do intervalo válido');
  }
  
  let valorRestante = Number(valor);
  let resultado = '';
  
  for (let i = 0; i < maximoDigits; i++) {
    const digito = valorRestante % base;
    resultado = alfabeto[digito] + resultado;
    valorRestante = Math.floor(valorRestante / base);
  }
  
  return resultado;
}
