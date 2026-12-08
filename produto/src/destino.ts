// Canonização de destinos conforme _RCF/arquitetura/dados.md, seção «Canonização de destinos»
// Versão 1: usa parser WHATWG URL, valida grafia original, retorna href exato.

export function canonizarDestino(entrada: unknown): string {
  if (typeof entrada !== 'string') {
    throw new TypeError('Entrada deve ser string.');
  }

  // Validação da grafia original antes do parser
  if (!validarGrafiaOriginal(entrada)) {
    throw new TypeError('Grafia original inválida.');
  }

  let url: URL;
  try {
    url = new URL(entrada);
  } catch {
    throw new TypeError('URL inválida ou rejeitada pelo parser WHATWG.');
  }

  // Validação de componentes após parsing
  if (!validarComponentes(url)) {
    throw new TypeError('Componentes da URL inválidos.');
  }

  // Retorna o href exato conforme serialização do parser
  return url.href;
}

export function validarDestinoCanonico(entrada: unknown): string {
  const canonizado = canonizarDestino(entrada);
  if (canonizado !== entrada) {
    throw new TypeError('Grafia original inválida: entrada não está na forma canônica.');
  }
  return canonizado;
}

function validarGrafiaOriginal(entrada: string): boolean {
  // Rejeitar vazios ou apenas espaços
  if (!entrada || entrada.trim() === '') return false;

  // Rejeitar contrabarras literais
  if (entrada.includes('\\')) return false;

  // Rejeitar espaços ou controles ASCII literais (exceto os já permitidos no URL)
  for (let i = 0; i < entrada.length; i++) {
    const c = entrada.charCodeAt(i);
    if (c < 0x20 || c === 0x7f) return false;
  }

  // Rejeitar credenciais (user:pass@)
  if (entrada.includes('@')) {
    // Verificar se @ está na parte de autoridade (depois de // e antes de / ou ? ou #)
    const idxProtocolo = entrada.indexOf('://');
    if (idxProtocolo === -1) return false;
    const idxArroba = entrada.indexOf('@');
    if (idxArroba === -1 || idxArroba > entrada.indexOf('/', idxProtocolo + 3)) return false;
    if (idxArroba < entrada.indexOf('/', idxProtocolo + 3)) {
      // Se @ está na autoridade, é inválido
      return false;
    }
  }

  // Rejeitar escapes percentuais incompletos
  for (let i = 0; i < entrada.length; i++) {
    if (entrada[i] === '%') {
      const rest = entrada.slice(i + 1);
      if (rest.length < 2) return false;
      const hex = rest.slice(0, 2);
      if (!/^[0-9A-Fa-f]{2}$/.test(hex)) return false;
    }
  }

  // Exigir esquema http:// ou https:// em qualquer caixa
  const idxProtocolo = entrada.indexOf('://');
  if (idxProtocolo === -1) return false;
  const esquema = entrada.slice(0, idxProtocolo).toLowerCase();
  if (esquema !== 'http' && esquema !== 'https') return false;

  // Verificar que há autoridade (não vazia) após o esquema
  const inicioAutoridade = idxProtocolo + 3;
  const resto = entrada.slice(inicioAutoridade);
  if (!resto) return false;

  // O host deve estar presente (não pode terminar em : sem porto ou host)
  const idxBarra = resto.indexOf('/');
  const idxInterrogacao = resto.indexOf('?');
  const idxCerquilha = resto.indexOf('#');
  const fimAutoridade = Math.min(
    idxBarra === -1 ? Infinity : idxBarra,
    idxInterrogacao === -1 ? Infinity : idxInterrogacao,
    idxCerquilha === -1 ? Infinity : idxCerquilha
  );
  const autoridade = resto.slice(0, fimAutoridade === Infinity ? resto.length : fimAutoridade);
  if (!autoridade) return false;

  return true;
}

function validarComponentes(url: URL): boolean {
  // Host deve estar presente e não vazio após normalização
  if (!url.hostname || url.hostname === '') return false;

  // Esquema deve ser http ou https
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  // Não permitir credenciais (user ou password)
  if (url.username || url.password) return false;

  // Porta deve ser válida (se presente)
  if (url.port !== '') {
    const portNum = Number(url.port);
    if (Number.isNaN(portNum) || portNum < 0 || portNum > 65535) return false;
  }

  // Caminho deve ser válido (o parser já resolveu segmentos-ponto)
  // Preservar caixa, barras repetidas, barra terminal e escapes conforme serialização

  // Query e fragmento devem ser preservados byte a byte conforme serialização
  // Não aplicar URLSearchParams

  return true;
}
