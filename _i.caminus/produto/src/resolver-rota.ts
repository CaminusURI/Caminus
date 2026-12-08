import { consultarArquivo } from './consulta.ts';
import { lerDestinoManual } from './dados-manual.ts';
import { lerDestinoShard, type PerfilDadosShard } from './dados-shard.ts';
import { interpretarJsonPublico } from './json-publico.ts';
import { validarDestinoSemLaco } from './lacos.ts';
import { comPrazo } from './prazo.ts';
import { examinarRespostaDados } from './resposta-dados.ts';
import { classificarRota, type PerfilRotas } from './rotas.ts';
import { expandirZlib } from './expandir-zlib.ts';

export interface PerfilResolucao extends PerfilRotas {
  aliasesPublicacao?: readonly string[];
  dados: PerfilDadosShard & { limiteLeituraBytes: number };
  resolvedor: { marcador404: string };
}

/** A resposta chegou, mas o registro não pôde fornecer um destino válido. */
export class DadosInvalidos extends TypeError {}

/** Inicia uma tentativa da interface com prazo desde a classificação até a validação do destino. */
export function resolverTentativa(
  pathname: string, origem: string, perfil: PerfilResolucao & { resolvedor: { prazoMs: number } },
) {
  return comPrazo(perfil.resolvedor.prazoMs, sinal => resolverRota(pathname, origem, sinal, perfil));
}

/** Resolve o registro sem navegar. O chamador controla a duração da tentativa. */
export async function resolverRota(pathname: string, origem: string, sinal: AbortSignal, perfil: PerfilResolucao) {
  const rota = classificarRota(pathname, perfil);
  if (!rota) return { estado: 'rota-invalida' } as const;

  const resposta = await consultarArquivo(rota.arquivo, origem, sinal);
  const resultado = await examinarRespostaDados(resposta, perfil.dados.limiteLeituraBytes, perfil.resolvedor.marcador404);
  if (resultado.estado !== 'dados') return resultado;

  try {
    // O gerador usa a janela zlib de 32 KiB (CMF 0x78). JSON textual preserva seus próprios bytes.
    const bytes = rota.modalidade === 'banco' && resultado.bytes[0] === 0x78
      ? expandirZlib(resultado.bytes, perfil.dados.limiteLeituraBytes)
      : resultado.bytes;
    const dado = interpretarJsonPublico(bytes, resultado.tipo);
    const destino = rota.modalidade === 'manual'
      ? lerDestinoManual(dado, rota.codigo, perfil.dados)
      : lerDestinoShard(dado, rota.codigo, perfil.dados, perfil.banco);
    if (destino === null) return { estado: 'codigo-ausente' } as const;
    const seguro = validarDestinoSemLaco(destino, new URL(pathname, origem).href, perfil, perfil.aliasesPublicacao ?? []);
    return { estado: 'destino', destino: seguro } as const;
  } catch (causa) {
    if (!(causa instanceof TypeError)) throw causa;
    throw new DadosInvalidos(causa.message, { cause: causa });
  }
}

export { resolverRota as resolverRotaLiteral };
