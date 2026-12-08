import { lerRestanteLimitado } from './corpo-resposta.ts';
import { identificarPaginaErro, LIMITE_PREFIXO } from './pagina-erro.ts';
import { verificarStatusResposta, type FalhaHttp } from './status-resposta.ts';

type RespostaDados = FalhaHttp
  | { estado: 'html'; pagina: 'projeto' | 'html' }
  | { estado: 'dados'; bytes: Uint8Array; tipo: string | null };

export async function examinarRespostaDados(
  resposta: Response, limite: number, marcador: string,
): Promise<RespostaDados> {
  const falha = await verificarStatusResposta(resposta, marcador);
  if (falha) return falha;
  if (!Number.isSafeInteger(limite) || limite < 0) throw new RangeError('Limite de leitura inválido.');

  const tipo = resposta.headers.get('content-type');
  const leitor = resposta.body?.getReader();
  try {
    const prefixo = new Uint8Array(LIMITE_PREFIXO);
    let tamanho = 0;
    let restante: Uint8Array = new Uint8Array();
    while (leitor && tamanho < LIMITE_PREFIXO) {
      const { done, value } = await leitor.read();
      if (done) break;
      const trecho = value.subarray(0, LIMITE_PREFIXO - tamanho);
      prefixo.set(trecho, tamanho);
      tamanho += trecho.length;
      // A parte após o prefixo ainda pertence ao bloco atual do mesmo leitor.
      restante = value.subarray(trecho.length);
    }
    const inicio = prefixo.subarray(0, tamanho);
    const pagina = identificarPaginaErro(inicio, tipo, marcador);
    if (pagina) {
      if (tamanho === LIMITE_PREFIXO) void leitor?.cancel().catch(() => {});
      return { estado: 'html', pagina };
    }
    const bytes = leitor ? await lerRestanteLimitado(leitor, limite, [inicio, restante]) : inicio;
    return { estado: 'dados', bytes, tipo };
  } finally {
    leitor?.releaseLock();
  }
}
