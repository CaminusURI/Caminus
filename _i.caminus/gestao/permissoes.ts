import { lstat, readFile } from 'node:fs/promises';
import { campos, identificador } from '../nucleo/campos.ts';
import { contextoAtivo } from '../nucleo/autoridade.ts';

const acoes = ['criar', 'alterar', 'remover'] as const;
type Acao = typeof acoes[number];
type Nivel = 'nenhum' | 'autenticado' | 'colaborador' | 'proprietario';
type Limite = { ativa: boolean; permissoes: Partial<Record<Acao, boolean>> };
export type Politica = {
  issues: { ativa: boolean } & Record<Acao, Nivel>;
  integracoes: Limite & { instalacoes: Record<string, Limite> };
};

function recusar(): never {
  throw Error('Gestão não autorizada. Confira a política e o acesso à operação.');
}

/** Um nome repetido, mesmo com escapes, desaparece no parse. Compare o
 * número de chaves com os dois-pontos fora de strings no documento original. */
export async function lerConfiguracao(nome: 'politica' | 'institucional') {
  const arquivo = '_i.actions/' + nome + '.json';
  if (!(await lstat('_i.actions')).isDirectory() || !(await lstat(arquivo)).isFile()) recusar();
  const texto = new TextDecoder('utf-8', { fatal:true }).decode(await readFile(arquivo));
  const dados: unknown = JSON.parse(texto);
  function contar(valor: unknown): number {
    if (!valor || typeof valor !== 'object') return 0;
    return (Array.isArray(valor) ? 0 : Object.keys(valor).length) +
      Object.values(valor).reduce<number>((n, v) => n + contar(v), 0);
  }
  let chaves = contar(dados), aspas = false;
  for (let i = 0; i < texto.length; i++) {
    if (aspas && texto[i] === '\\') i++;
    else if (texto[i] === '"') aspas = !aspas;
    else if (!aspas && texto[i] === ':') chaves--;
  }
  if (chaves !== 0) recusar();
  return dados;
}

/** Esquema fechado. O formato antigo não contém autorização de criação. */
export function validarGestao(p: unknown): Politica {
  if (!campos(p, ['issues','integracoes'])) recusar();
  const { issues, integracoes } = p;
  if (!campos(issues, ['ativa', ...acoes]) || typeof issues.ativa !== 'boolean' ||
      !acoes.every(a => ['nenhum','autenticado','colaborador','proprietario'].includes(issues[a] as string)))
    recusar();
  function limite(x: Record<string, unknown>) {
    return typeof x.ativa === 'boolean' && campos(x.permissoes, acoes, true) &&
      Object.values(x.permissoes).every(v => typeof v === 'boolean');
  }
  if (!campos(integracoes, ['ativa','permissoes','instalacoes']) || !limite(integracoes)) recusar();
  const lista = integracoes.instalacoes;
  if (!lista || typeof lista !== 'object' || !campos(lista, Object.keys(lista))) recusar();
  for (const [id, item] of Object.entries(lista)) {
    if (!identificador(id) || !campos(item, ['ativa','permissoes']) || !limite(item)) recusar();
  }
  return p as Politica;
}

export async function lerGestao() {
  return validarGestao(await lerConfiguracao('politica'));
}

/** A prova vem do evento e da API autenticada, nunca do texto do pedido. */
export type Acesso = { ator: string; autenticado: boolean; colaborador: boolean; proprietario: boolean };
export function exigirIssue(p: Politica, acao: Acao, ator: string, acesso: Acesso) {
  const { issues } = validarGestao(p);
  const nivel = issues[acao];
  if (!issues.ativa || !acoes.includes(acao) || acesso?.ator !== ator ||
      acesso.autenticado !== true || nivel === 'nenhum' || acesso[nivel] !== true) recusar();
}

/** A origem só pode restringir a autorização administrativa da instalação. */
export function delegar(p: Politica, origem: unknown) {
  const global = validarGestao(p).integracoes;
  if (!global.ativa || !contextoAtivo(origem) || !Object.hasOwn(global.instalacoes, origem.instalacao)) recusar();
  const local = global.instalacoes[origem.instalacao];
  if (!local.ativa) recusar();
  const permissoes = Object.fromEntries(acoes.map(a => [a, [global, local, origem].every(
    x => Object.hasOwn(x.permissoes, a) && x.permissoes[a] === true
  )]));
  if (!Object.values(permissoes).some(Boolean)) recusar();
  return { ...origem, permissoes };
}
