import { aplicarGitHub } from "./aplicar-github.ts";
import { validarPolitica } from "./origem.ts";
import { identificador } from "../nucleo/campos.ts";
import { respostaErro } from "./resposta.ts";
import { delegar, lerConfiguracao, lerGestao } from "./permissoes.ts";
import { clienteGitHub } from "./consultar-github.ts";
import { selecionarGitHub } from "./selecionar-github.ts";

/** Seleção administrativa. Nenhum identificador do lote escolhe a própria origem. */
export async function lerPolitica(instalacao?: string) {
  const dados = await lerConfiguracao('institucional');
  const origens = (Array.isArray(dados) ? dados : [dados])
    .filter(p => p?.contexto?.ativa !== false).map(validarPolitica);
  const ids = new Set(), fontes = new Set();
  for (const p of origens) {
    const chave = JSON.stringify([p.repo, p.workflow, p.ref, p.escopo]);
    if (ids.has(p.contexto.instalacao) || fontes.has(chave)) throw Error('Origem ambígua.');
    ids.add(p.contexto.instalacao);
    fontes.add(chave);
  }
  const selecionada = instalacao ? origens.find(p => p.contexto.instalacao === instalacao)
    : !Array.isArray(dados) ? origens[0] : undefined;
  if (!selecionada) throw Error('Origem ausente ou ambígua.');
  delegar(await lerGestao(), selecionada.contexto);
  return selecionada;
}

/** Seleciona o candidato para download. A gravação exige nova prova de origem. */
export async function selecionarCanalGitHub(ambiente: NodeJS.ProcessEnv) {
  try {
    const { CAMINUS_REPOSITORIO, GH_TOKEN } = ambiente;
    if (!CAMINUS_REPOSITORIO || !GH_TOKEN) throw new Error("recusado");
    const consultar = clienteGitHub(CAMINUS_REPOSITORIO, GH_TOKEN);
    return await selecionarGitHub(await lerPolitica(ambiente.CAMINUS_INSTALACAO), consultar);
  } catch {
    throw new Error("Falha ao selecionar o lote editorial.");
  }
}

export async function canalGitHub(
  entrada: AsyncIterable<unknown>,
  ambiente: NodeJS.ProcessEnv
) {
  // Fixar o ambiente confiável antes de consumir a entrada.
  const {
    PAGES_URL,
    CAMINUS_REPOSITORIO,
    CAMINUS_EXECUCAO,
    CAMINUS_INSTALACAO,
    CAMINUS_ARTEFATO,
    GH_TOKEN,
  } = ambiente;

  if (!identificador(PAGES_URL) || !identificador(CAMINUS_REPOSITORIO) ||
      !identificador(CAMINUS_EXECUCAO) || !identificador(CAMINUS_ARTEFATO) || !identificador(GH_TOKEN)) {
    return respostaErro(null, "recusado", "origem");
  }

  let bytes: Buffer;
  try {
    const blocos: Uint8Array[] = [];
    for await (const bloco of entrada) {
      if (!(bloco instanceof Uint8Array)) {
        return respostaErro(null, "invalido", "entrada");
      }
      if (bloco.length) blocos.push(Buffer.from(bloco));
    }
    if (!blocos.length) return respostaErro(null, "invalido", "entrada");
    bytes = Buffer.concat(blocos);
  } catch {
    return respostaErro(null, "invalido", "entrada");
  }

  try {
    return await aplicarGitHub(
      bytes,
      PAGES_URL,
      new Date().toISOString(),
      CAMINUS_REPOSITORIO,
      CAMINUS_EXECUCAO,
      CAMINUS_ARTEFATO,
      GH_TOKEN,
      () => lerPolitica(CAMINUS_INSTALACAO)
    );

  } catch {
    return respostaErro(null, "falha", "interna");
  }
}
