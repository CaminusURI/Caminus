import { inspecionarRespostaErro } from './pagina-erro.ts';

export type FalhaHttp =
  | { estado: 'ausente'; status: 404 | 410; pagina: 'projeto' | 'html' | null }
  | { estado: 'http'; status: number };

/** Preserva o corpo de uma resposta 200 para o leitor do formato. */
export async function verificarStatusResposta(resposta: Response, marcador: string): Promise<FalhaHttp | null> {
  const { status } = resposta;
  if (status === 200) return null;
  if (status === 404 || status === 410) {
    const pagina = await inspecionarRespostaErro(resposta, marcador);
    return { estado: 'ausente', status, pagina };
  }
  void resposta.body?.cancel().catch(() => {});
  return { estado: 'http', status };
}
