import { createHash } from 'node:crypto';
import perfil from '../config/caminus.json' with { type: 'json' };
import { alocar } from '../nucleo/alocacao.ts';
import { reunir } from '../nucleo/acervo.ts';
import { campos as camposExatos } from '../nucleo/campos.ts';
import { decodificarPosicional } from '../produto/src/codigo-posicional.ts';
import { canonizarDestino, validarDestinoCanonico } from '../produto/src/destino.ts';
import { distribuirShards } from '../produto/src/distribuir-shards.ts';
import { classificarRota } from '../produto/src/rotas.ts';
import { reconstituir, type Evento } from '../nucleo/diario.ts';

type Tipo = 'criar' | 'alterar' | 'remover';
type Seletor = { codigo: string } | { atual: string };
export type Pedido =
  | { tipo: 'criar'; destino: string }
  | { tipo: 'alterar'; seletor: Seletor; destino: string }
  | { tipo: 'remover'; seletor: Seletor };

// v1 gravava JSON.stringify na ordem recebida. Gerar primeiro a ordem do
// parser e só consultar as demais para comparar com o histórico existente.
function* permutacoesChaves(pedido: Pedido): Generator<Pedido> {
  if (!camposExatos(pedido, ['tipo', 'seletor', 'destino'], true) || !Object.hasOwn(pedido, 'tipo')) {
    recusar('Campos inválidos no pedido.');
  }
  const { tipo } = pedido;
  if (tipo === 'criar' && camposExatos(pedido, ['tipo', 'destino']) && typeof pedido.destino === 'string') {
    const { destino } = pedido;
    yield { tipo, destino };
    yield { destino, tipo };
    return;
  }
  if ((tipo !== 'alterar' && tipo !== 'remover') ||
      !camposExatos(pedido, tipo === 'alterar' ? ['tipo', 'seletor', 'destino'] : ['tipo', 'seletor'])) {
    recusar('Campos inválidos no pedido.');
  }
  const { seletor } = pedido;
  if (!(camposExatos(seletor, ['codigo']) && 'codigo' in seletor && typeof seletor.codigo === 'string') &&
      !(camposExatos(seletor, ['atual']) && 'atual' in seletor && typeof seletor.atual === 'string')) {
    recusar('Seletor inválido no pedido.');
  }
  if (tipo === 'remover') {
    yield { tipo, seletor };
    yield { seletor, tipo };
    return;
  }
  const { destino } = pedido;
  if (typeof destino !== 'string') recusar('Destino inválido no pedido.');
  yield { tipo, seletor, destino };
  yield { tipo, destino, seletor };
  yield { seletor, tipo, destino };
  yield { seletor, destino, tipo };
  yield { destino, tipo, seletor };
  yield { destino, seletor, tipo };
}

function hashDePermutacao(pedido: Pedido): string {
  return createHash('sha256').update(JSON.stringify(pedido)).digest('hex');
}

function gerarHashPedido(pedido: Pedido, anterior?: string): string {
  for (const variante of permutacoesChaves(pedido)) {
    const hash = hashDePermutacao(variante);
    if (anterior === undefined || hash === anterior) return hash;
  }
  return recusar('A Issue já teve outro pedido aceito. Abra uma nova Issue.');
}

interface Registro { codigo: string; destino: string; titular: string }
interface Operacao {
  tipo: Tipo; codigo: string; destino: string | null; repo: string; numero: number; issue: string;
  titular: string; ator: string; revisao: string; aceitaEm: string; pedidoHash: string;
}
export interface Estado {
  versao: 1; proximo: string; registros: Registro[]; operacoes: Operacao[];
  lacunas: Array<{ codigo: string; motivo: 'ocupado-na-raiz' }>;
}
export type EstadoIntegrado = Omit<Estado, 'versao'> & { versao: 2; eventos: Evento[] };
type Diario = Awaited<ReturnType<typeof reconstituir>>;

export interface Contexto {
  repo: string; issue: string; numero: number; titular: string; ator: string; mantenedor: boolean;
  revisao: string; allowDestinationChanges: boolean; allowRemovals: boolean; ocupados: string[];
  manuais: Array<[string, string]>; base: string;
}

const maximo = BigInt(perfil.banco.maximo);
const alfabeto = Array.from(perfil.banco.alfabeto);
const vocabulario: Record<Tipo, readonly string[]> = {
  criar: ['criar', 'crie', 'encurtar', 'encurte', 'incluir', 'inclua'],
  alterar: ['alterar', 'altere', 'trocar', 'troque', 'mudar', 'mude'],
  remover: ['remover', 'remova', 'excluir', 'exclua', 'apagar', 'apague'],
};

function recusar(mensagem: string): never { throw new Error(mensagem); }
function chave(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
function intencao(texto: string): Tipo {
  for (const tipo of ['criar', 'alterar', 'remover'] as const) {
    if (vocabulario[tipo].includes(chave(texto))) return tipo;
  }
  return recusar('Use uma única operação afirmativa: criar, alterar ou remover.');
}
function valor(texto: string): string {
  const delimitado = /^(?:<([^<>\s]+)>|`([^`\s]+)`)[.!?]?$/.exec(texto);
  if (delimitado) return delimitado[1] ?? delimitado[2];
  if (/[<>\s`]/.test(texto) || /[.,;:!?)\]]$/.test(texto)) {
    recusar('Delimite o valor entre < e > e use apenas um valor por campo.');
  }
  return texto;
}
function seletor(rotulo: string, texto: string): Seletor {
  const entrada = valor(texto);
  if (chave(rotulo) === 'destino atual') return { atual: canonizarDestino(entrada) };
  const rota = classificarRota('/' + entrada, perfil);
  if (!rota) recusar('Código inválido. Confira o caminho ou identifique o destino atual.');
  return { codigo: rota.codigo };
}
function campos(linhas: string[]): Pedido {
  const dados = new Map<string, string>();
  for (const linha of linhas) {
    const par = /^(operação|operacao|código|codigo|destino atual|novo destino|destino)\s*:\s*(.+)$/iu.exec(linha);
    if (!par) recusar('Cada linha deve conter um campo reconhecido e seu valor.');
    const nome = chave(par[1]).replace(/^novo destino$/, 'destino');
    if (dados.has(nome)) recusar('Campo duplicado. Use uma operação por Issue.');
    dados.set(nome, par[2].trim());
  }
  const tipo = intencao(dados.get('operacao') ?? '');
  const novo = dados.get('destino');
  const codigo = dados.get('codigo');
  const atual = dados.get('destino atual');
  if (tipo === 'criar' && novo && dados.size === 2) return { tipo, destino: canonizarDestino(valor(novo)) };
  if (tipo !== 'criar' && Boolean(codigo) !== Boolean(atual)) {
    const alvo = codigo ? seletor('codigo', codigo) : seletor('destino atual', atual!);
    if (tipo === 'remover' && !novo) return { tipo, seletor: alvo };
    if (tipo === 'alterar' && novo) return { tipo, seletor: alvo, destino: canonizarDestino(valor(novo)) };
  }
  return recusar('Confira os campos da operação: destino para criar, um seletor para remover, seletor e novo destino para alterar.');
}

/** Reconhece apenas uma frase afirmativa inteira ou um conjunto fechado de campos. */
export function interpretarPedido(titulo: string, corpo: string): Pedido {
  const tituloUtil = titulo.trim().replace(/^\[Caminus\]\s*/i, '');
  const texto = [tituloUtil.toLowerCase() === 'caminus' ? '' : tituloUtil, corpo.trim()].filter(Boolean).join('\n');
  const linhas = texto.split(/\r?\n/).map(linha => linha.trim()).filter(Boolean);
  if (linhas.some(linha => /^(?:opera[çc][ãa]o|c[oó]digo|destino|novo destino)\s*:/iu.test(linha))) return campos(linhas);
  if (linhas.length !== 1) return recusar('Escreva uma solicitação por Issue no título ou no corpo.');
  const frase = /^(\p{L}+)\s+(.+)$/u.exec(linhas[0]);
  if (!frase) return recusar('Informe a operação e os dados do link.');
  const tipo = intencao(frase[1]);
  if (tipo === 'criar') return { tipo, destino: canonizarDestino(valor(frase[2])) };
  const partes = /^(?:(?:o\s+)?destino\s+do\s+|(?:o\s+)?)(c[oó]digo|destino atual)\s+(\S+)(?:\s+para\s+(\S+))?$/iu.exec(frase[2]);
  if (!partes) return recusar('Selecione o registro por código ou com as palavras “destino atual”.');
  const alvo = seletor(partes[1], partes[2]);
  if (tipo === 'alterar' && partes[3]) return { tipo, seletor: alvo, destino: canonizarDestino(valor(partes[3])) };
  if (tipo === 'remover' && !partes[3]) return { tipo, seletor: alvo };
  return recusar('Confira a operação e o novo destino.');
}

export function estadoInicial(): Estado {
  return { versao: 1, proximo: '0', registros: [], lacunas: [], operacoes: [] };
}

function id(valor: unknown): boolean { return typeof valor === 'string' && /^[1-9]\d*$/.test(valor); }
function identidade(e: Pick<Contexto, 'repo' | 'issue' | 'numero' | 'titular' | 'ator' | 'revisao'>) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(e.repo) || !id(e.issue) || !id(e.titular) || !id(e.ator) ||
      !Number.isSafeInteger(e.numero) || e.numero < 1 || !Number.isFinite(Date.parse(e.revisao))) {
    recusar('O GitHub não confirmou a identidade ou a revisão da solicitação.');
  }
}

/** O escritor síncrono não pode ignorar um diário que exige verificação assíncrona. */
export function validarEstado(estado: Estado): void {
  if (estado?.versao !== 1 || Object.hasOwn(estado, 'eventos')) {
    recusar('Estado incompatível com o leitor nativo da versão 1.');
  }
  conferirEmissao(estado, { emissoes: [], lacunas: [] });
}

/** Cada posição do contador comum representa uma lacuna ou uma única emissão,
 * mesmo após a remoção do registro. Só recebe emissões de diário reconstruído. */
function conferirEmissao(estado: Estado | EstadoIntegrado, diario: Pick<Diario, 'emissoes' | 'lacunas'>): void {
  const falha = () => recusar('Estado administrativo inconsistente. Restaure a última revisão íntegra.');
  if (typeof estado.proximo !== 'string' || estado.proximo.length > (maximo + 1n).toString().length ||
      !/^(?:0|[1-9]\d*)$/.test(estado.proximo) ||
      !Array.isArray(estado.operacoes) || !Array.isArray(estado.lacunas) || !Array.isArray(estado.registros)) falha();
  const proximo = BigInt(estado.proximo);
  if (proximo > maximo + 1n) falha();
  const consumidos = new Set<string>();
  function consumir(codigo: string) {
    if (!codigo.startsWith(perfil.banco.prefixo) || consumidos.has(codigo) ||
      decodificarPosicional(codigo.slice(perfil.banco.prefixo.length), alfabeto, maximo) >= proximo) falha();
    consumidos.add(codigo);
  }
  for (const lacuna of estado.lacunas) {
    if (lacuna.motivo !== 'ocupado-na-raiz') falha();
    consumir(lacuna.codigo);
  }
  // Neste ponto o conjunto contém exclusivamente as lacunas globais.
  for (const codigo of diario.lacunas) if (!consumidos.has(codigo)) falha();
  for (const codigo of diario.emissoes) consumir(codigo);
  const ativos = new Map<string, Registro>();
  const issues = new Set<string>();
  for (const op of estado.operacoes) {
    identidade(op);
    if (!Number.isFinite(Date.parse(op.aceitaEm)) || !/^[0-9a-f]{64}$/.test(op.pedidoHash) || issues.has(op.issue)) falha();
    issues.add(op.issue);
    const registro = ativos.get(op.codigo);
    if (op.tipo === 'remover') {
      if (!registro || op.destino !== null) falha();
      ativos.delete(op.codigo);
      continue;
    }
    if (op.tipo === 'criar') {
      consumir(op.codigo);
      if (op.titular !== op.ator) falha();
    } else if (op.tipo !== 'alterar' || !registro) falha();
    ativos.set(op.codigo, { codigo: op.codigo, destino: validarDestinoCanonico(op.destino), titular: registro?.titular ?? op.titular });
  }
  if (BigInt(consumidos.size) !== proximo || ativos.size !== estado.registros.length) falha();
  for (const registro of estado.registros) {
    const esperado = ativos.get(registro.codigo);
    if (esperado?.destino !== registro.destino || esperado?.titular !== registro.titular || !ativos.delete(registro.codigo)) falha();
  }
}

export async function reconciliarEstado(estado: Estado | EstadoIntegrado): Promise<Diario> {
  const copia = structuredClone(estado);

  if (copia.versao === 1) {
    validarEstado(copia);
    return await reconstituir([], copia.proximo);
  }

  if (copia.versao !== 2 ||
      !camposExatos(copia, ['versao', 'proximo', 'registros', 'operacoes', 'lacunas', 'eventos']) ||
      !Array.isArray(copia.eventos) ||
      copia.eventos.length === 0) {
    recusar('Estado inválido para reconciliação.');
  }

  const diario = await reconstituir(copia.eventos, copia.proximo);
  conferirEmissao(copia, diario);
  reunir({ aliases: [], ocupados: [], manuais: [], registros: copia.registros, vinculos: diario.vinculos });

  return diario;
}

export function aplicarPedido(estado: Estado, pedido: Pedido, c: Contexto): Estado {
  validarEstado(estado);
  return processarPedido(estado, pedido, c, []);
}

/** A Issue só pode escrever nos registros nativos. Os vínculos institucionais
 * participam da validação de colisões e da distribuição dos shards. */
export async function aplicarIssue(estado: Estado | EstadoIntegrado, pedido: Pedido, c: Contexto): Promise<Estado | EstadoIntegrado> {
  const [copiaEstado, copiaPedido, copiaContexto] = structuredClone([estado, pedido, c] as const);
  const diario = await reconciliarEstado(copiaEstado);
  const resultado = processarPedido(copiaEstado, copiaPedido, copiaContexto, diario.vinculos);
  await reconciliarEstado(resultado);
  return resultado;
}

function processarPedido<T extends Estado | EstadoIntegrado>(estado: T, pedido: Pedido, c: Contexto, vinculos: Diario['vinculos']): T {
  identidade(c);
  if (estado.operacoes.some(op => op.repo.toLowerCase() !== c.repo.toLowerCase())) recusar('O histórico pertence a outro repositório.');
  const antiga = estado.operacoes.find(op => op.issue === c.issue);
  const hash = gerarHashPedido(pedido, antiga?.pedidoHash);
  if (antiga) {
    if (antiga.numero !== c.numero || antiga.titular !== c.titular) {
      recusar('A Issue já teve outro pedido aceito. Abra uma nova Issue.');
    }
    if (estado.operacoes.findLast(op => op.codigo === antiga.codigo) !== antiga) recusar('Uma operação posterior substituiu este resultado.');
    return estado;
  }
  const ocupados = new Set(c.ocupados.map(nome => nome.toLowerCase()));
  if (estado.registros.some(r => ocupados.has(r.codigo.toLowerCase()))) recusar('Um item da raiz coincide com um código ativo.');
  const novo = structuredClone(estado);
  let codigo: string;
  if (pedido.tipo === 'criar') {
    if (c.ator !== c.titular) recusar('A pessoa que abriu a Issue precisa confirmar a inclusão.');
    const emissao = alocar(novo.proximo, c.ocupados);
    codigo = emissao.codigo;
    novo.proximo = emissao.proximo;
    novo.lacunas = novo.lacunas.concat(emissao.lacunas);
    novo.registros.push({ codigo, destino: pedido.destino, titular: c.titular });
  } else {
    const alvo = pedido.seletor;
    if (c.manuais.some(([k, v]) => 'codigo' in alvo ? k === alvo.codigo : v === alvo.atual)) {
      recusar('Cadastro manual. Peça a edição do arquivo ao mantenedor.');
    }
    const registro = novo.registros.find(r => 'codigo' in alvo ? r.codigo === alvo.codigo : r.destino === alvo.atual);
    if (!registro) return recusar('Código ou destino atual não encontrado.');
    codigo = registro.codigo;
    if ((pedido.tipo === 'remover' ? c.allowRemovals : c.allowDestinationChanges) !== true) recusar('Operação desabilitada na política.');
    if (c.ator !== registro.titular && c.mantenedor !== true) recusar('Esta operação exige titularidade ou permissão de escrita.');
    const anterior = novo.operacoes.findLast(op => op.codigo === codigo)!;
    if (Date.parse(c.revisao) <= Date.parse(anterior.aceitaEm)) recusar('O registro mudou. Confirme o pedido em uma revisão posterior.');
    if (pedido.tipo === 'remover') novo.registros.splice(novo.registros.indexOf(registro), 1);
    else registro.destino = pedido.destino;
  }
  if (!c.base) recusar('A emissão exige a base de publicação.');
  const { banco } = reunir({
    base: c.base, aliases: perfil.aliasesPublicacao, ocupados: c.ocupados,
    manuais: c.manuais, registros: novo.registros, vinculos,
  });
  distribuirShards(banco, perfil.dados, perfil.banco);
  novo.operacoes.push({ tipo: pedido.tipo, codigo, destino: pedido.tipo === 'remover' ? null : pedido.destino,
    repo: c.repo, numero: c.numero, issue: c.issue, titular: c.titular, ator: c.ator, revisao: c.revisao,
    aceitaEm: new Date().toISOString(), pedidoHash: hash });
  return novo;
}
