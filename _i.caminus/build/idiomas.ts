/**
 * Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
 * https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md, Idiomas do README e do RCF.
 * Valida os Markdown lidos do checkout ou dos blobs selecionados pelo empacotador.
 */
import { createHash } from 'node:crypto';
import { posix } from 'node:path';

const idiomas = ['pt-BR', 'en-US', 'es'] as const;
const nomes = { 'pt-BR': 'Português (Brasil)', 'en-US': 'English (US)', es: 'Español' };
const entradas = ['README.md', 'RCF.md'];
const raiz = '_i.rcf/';

/** Conserva os caminhos publicados dos módulos originais e as duas entradas padrão do GitHub. */
export function caminho(id: string, idioma: typeof idiomas[number]): string {
  if (entradas.includes(id)) return idioma === 'en-US' ? id : raiz + idioma + '/' + id;
  return raiz + (idioma === 'pt-BR' ? '' : idioma + '/') + id;
}

/** Cada link aponta à mesma unidade na revisão em leitura, inclusive no ZIP extraído. */
export function seletor(id: string, idioma: typeof idiomas[number]): string {
  const pasta = posix.dirname(caminho(id, idioma));
  return idiomas.map(i => i === idioma ? '**' + nomes[i] + '**' :
    '[' + nomes[i] + '](' + posix.relative(pasta, caminho(id, i)) + ')').join(' · ');
}

/** Normaliza fins de linha para comparar checkout Windows e blobs Git. */
function ler(fontes: ReadonlyMap<string, Buffer>, arquivo: string): string {
  const bytes = fontes.get(arquivo);
  if (!bytes) throw Error('Documento ausente: ' + arquivo);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replaceAll('\r\n', '\n');
}

/** Títulos ATX dos documentos do projeto, com os sufixos de repetição usados no GitHub. */
function ancoras(texto: string): string[] {
  const ids: string[] = [];
  for (const m of texto.matchAll(/^#{1,6} (.+)$/gm)) {
    const base = m[1].trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-');
    let slug = base;
    for (let i = 1; ids.includes(slug); i++) slug = base + '-' + i;
    ids.push(slug);
  }
  return ids;
}

/**
 * Compara destinos por documento lógico e posição do título, permitindo a tradução da âncora.
 * Inclui blocos de código, literais, assinaturas, tabelas e listas na comparação por linha.
 */
function estrutura(fontes: ReadonlyMap<string, Buffer>, ids: Map<string, string>, arquivo: string,
                   texto: string, referencias: Set<string>): string[] {
  let codigo = false;
  return texto.split('\n').filter(l => l.trim()).map(linha => {
    if (linha.startsWith('```')) { codigo = !codigo; return linha; }
    if (codigo) return linha;
    const literais = [...linha.matchAll(/`[^`]*`|\[(?:[a-f0-9]{7}|PENDENTE-CODIGO)\]/g)].map(m => m[0]);
    const prosa = linha.replace(/`[^`]*`/g, '');
    const links = [...prosa.matchAll(/\]\(([^)]+)\)/g)].map(([, href]) => {
      if (/^https?:\/\//.test(href)) return href;
      const [nome, ancora] = href.split('#');
      const alvo = nome ? posix.join(posix.dirname(arquivo), decodeURIComponent(nome)) : arquivo;
      const destino = ler(fontes, alvo);
      const indice = ancora ? ancoras(destino).indexOf(decodeURIComponent(ancora)) : null;
      if (indice === -1) throw Error('Âncora ausente em ' + arquivo + ': ' + href);
      if (ids.has(alvo)) referencias.add(alvo);
      else if (alvo.startsWith(raiz) || entradas.includes(alvo))
        throw Error('Link fora do idioma em ' + arquivo + ': ' + href);
      return [ids.get(alvo) ?? alvo, indice];
    });
    const prefixo = prosa.match(/^(?:#{1,6} |\d+\. |- |\|)/)?.[0] ?? '';
    const colunas = prefixo === '|' ? prosa.split('|').length : 0;
    return JSON.stringify([prefixo, colunas, literais, links]);
  });
}

/** Gera o inventário de revisão editorial após comprovar paridade e alcance dos três conjuntos. */
export function inventariar(fontes: ReadonlyMap<string, Buffer>): Record<string, string[]> {
  const arquivos = [...fontes.keys()].filter(n => n.startsWith(raiz) && n.endsWith('.md')).sort();
  const modulos = arquivos.map(n => n.slice(raiz.length)).filter(n => !/^(?:pt-BR|en-US|es)\//.test(n));
  const unidades = [...entradas, ...modulos];
  const revisoes: Record<string, string[]> = {};
  const padroes = new Map<string, string[]>();
  const previstos = new Set<string>();
  for (const idioma of idiomas) {
    const ids = new Map(unidades.map(id => [caminho(id, idioma), id]));
    const grafo = new Map<string, Set<string>>();
    for (const [arquivo, id] of ids) {
      previstos.add(arquivo);
      const texto = ler(fontes, arquivo);
      const linhas = texto.split('\n');
      const nav = seletor(id, idioma);
      if (!linhas[0].startsWith('# ') || linhas[2] !== nav || texto.split(nav).length !== 2)
        throw Error('Seletor de idioma ou título inválido: ' + arquivo);
      const links = new Set<string>();
      grafo.set(arquivo, links);
      const atual = estrutura(fontes, ids, arquivo, texto.replace(nav, ''), links);
      const base = padroes.get(id) ?? atual;
      padroes.set(id, base);
      const erro = base.findIndex((v, i) => atual[i] !== v);
      if (erro >= 0 || atual.length !== base.length)
        throw Error('Estrutura, literal ou link divergente: ' + arquivo + ', bloco ' + (erro < 0 ? base.length + 1 : erro + 1));
      (revisoes[id] ??= []).push(createHash('sha256').update(texto).digest('hex'));
    }
    const indice = caminho('RCF.md', idioma);
    if (!grafo.get(caminho('README.md', idioma))?.has(indice)) throw Error('README sem RCF em ' + idioma);
    const visitados = new Set([indice]);
    for (const atual of visitados) for (const alvo of grafo.get(atual) ?? []) visitados.add(alvo);
    for (const id of modulos) if (!visitados.has(caminho(id, idioma))) throw Error('Módulo órfão: ' + caminho(id, idioma));
  }
  for (const arquivo of arquivos) if (!previstos.has(arquivo)) throw Error('Tradução órfã: ' + arquivo);
  return revisoes;
}

/** Um novo aceite exige atualização conjunta. O empacotamento nunca registra aceite. */
export function verificarIdiomas(fontes: ReadonlyMap<string, Buffer>, registro: Buffer, registrar = false): string {
  const atual = inventariar(fontes);
  const anterior: Record<string, string[]> = JSON.parse(registro.toString('utf8'));
  if (!anterior || Array.isArray(anterior) || typeof anterior !== 'object' ||
      Object.values(anterior).some(lista => !Array.isArray(lista) || lista.length !== idiomas.length ||
        lista.some(hash => typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash))))
    throw Error('Registro de revisão trilíngue inválido.');
  for (const id of new Set([...Object.keys(anterior), ...Object.keys(atual)])) {
    const diferentes = idiomas.filter((_, i) => anterior[id]?.[i] !== atual[id]?.[i]);
    if (diferentes.length && (!registrar || diferentes.length !== idiomas.length))
      throw Error('Revisão trilíngue pendente: ' + id + ' (' + diferentes.join(', ') + ')');
  }
  return JSON.stringify(atual, null, 2) + '\n';
}
