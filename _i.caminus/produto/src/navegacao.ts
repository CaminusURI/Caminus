import { resolverTentativa } from './resolver-rota.ts';

type Resultado = Awaited<ReturnType<typeof resolverTentativa>>;
export type EstadoNavegacao =
  | Exclude<Resultado, { estado: 'destino' }>
  | { estado: 'processando' }
  | { estado: 'falha-consulta'; erro: unknown }
  | { estado: 'abrindo' | 'navegacao-impedida'; destino: string };

/** Liga uma tentativa explícita ao destino validado e à ação manual da mesma página. */
export function criarNavegacao(
  pagina: Pick<Location, 'pathname' | 'origin' | 'replace'>,
  perfil: Parameters<typeof resolverTentativa>[2],
  acaoManual: HTMLAnchorElement,
  mostrar: (estado: EstadoNavegacao) => void,
): () => Promise<void> {
  let emCurso = false;
  return async function tentar() {
    if (emCurso) return;
    emCurso = true;
    try {
      acaoManual.removeAttribute('href');
      acaoManual.hidden = true;
      mostrar({ estado: 'processando' });
      let resultado: Resultado;
      try {
        resultado = await resolverTentativa(pagina.pathname, pagina.origin, perfil);
      } catch (erro) {
        mostrar({ estado: 'falha-consulta', erro });
        return;
      }
      if (resultado.estado !== 'destino') {
        mostrar(resultado);
        return;
      }
      const { destino } = resultado;
      acaoManual.href = destino;
      acaoManual.hidden = false;
      mostrar({ estado: 'abrindo', destino });
      try {
        pagina.replace(destino);
      } catch {
        mostrar({ estado: 'navegacao-impedida', destino });
      }
    } finally {
      emCurso = false;
    }
  };
}
