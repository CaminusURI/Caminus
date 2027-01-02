// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { copiarLista } from "../nucleo/inventario.ts";
import { campos, identificador } from "../nucleo/campos.ts";
import { classificarRota } from "../produto/src/rotas.ts";
import perfil from "../config/caminus.json" with { type: "json" };

/** Aceita nomes DNS ASCII (inclusive IDN em punycode), nunca uma autoridade ou URL arbitrária. */
function dominio(valor: unknown): string {
  if (!identificador(valor) || valor.length > 253 ||
      !/^[a-z0-9.-]+$/i.test(valor) || !/\.[a-z][a-z0-9-]*$/i.test(valor) ||
      valor.split(".").some(s => !s || s.length > 63 || s.startsWith("-") || s.endsWith("-"))) {
    throw Error("Nome de domínio curto inválido");
  }
  const nome = valor.toLowerCase();
  if (new URL("https://" + nome).hostname !== nome) throw Error("Domínio não canônico");
  return nome;
}

/** Identidade editorial da instalação, sem colisões entre tipos ou delimitadores nos IDs. */
function chave(id: unknown, tipo: unknown): string {
  if (!identificador(id) || !identificador(tipo)) throw Error("Informe ID e tipo do cadastro");
  return JSON.stringify([tipo, id]);
}

/** Valida o mapa inteiro antes da renderização. O índice pertence somente a este build. */
export function criarLinks(config: unknown) {
  if (!campos(config, ["dominios", "principal", "itens"]) ||
      !Array.isArray(config.dominios) || !Array.isArray(config.itens)) {
    throw Error("Informe dominios, principal e itens");
  }
  const principal = dominio(config.principal);
  const nomes = new Set(copiarLista(config.dominios).map(dominio));
  if (!nomes.has(principal) || nomes.size !== config.dominios.length) {
    throw Error("Domínio principal ausente ou lista repetida");
  }

  const indice = new Map<string, string>();
  const usados = new Set<string>();
  for (const item of copiarLista(config.itens)) {
    if (!campos(item, ["tipo", "id", "codigo"])) throw Error("Item de link inválido");
    const k = chave(item.id, item.tipo);
    const c = item.codigo;
    // Reutiliza a gramática publicada, sem normalizar uma resposta divergente da gestão.
    if (!identificador(c) || classificarRota("/" + c, perfil)?.codigo !== c ||
        indice.has(k) || usados.has(c)) throw Error("Código inválido ou vínculo duplicado");
    indice.set(k, c);
    usados.add(c);
  }

  /** Na primeira publicação ainda pode não haver um código atribuído. */
  function codigo(id: string, tipo = "pagina") {
    return indice.get(chave(id, tipo)) ?? null;
  }

  /** Permite selecionar exclusivamente uma origem configurada. */
  function url(id: string, tipo = "pagina", escolha = principal) {
    const nome = dominio(escolha);
    if (!nomes.has(nome)) throw Error("Domínio curto não autorizado");
    const c = codigo(id, tipo);
    return c === null ? null : "https://" + nome + "/" + c;
  }

  /** Gera uma única projeção para adaptadores em outra linguagem, sem subprocesso por link. */
  function exportar() {
    return {
      principal, dominios: [...nomes],
      itens: Array.from(indice, ([k, codigo]) => {
        const [tipo, id] = JSON.parse(k);
        return { tipo, id, codigo, urls: Object.fromEntries([...nomes].map(n => [n, url(id, tipo, n)])) };
      })
    };
  }
  return { codigo, url, exportar };
}
