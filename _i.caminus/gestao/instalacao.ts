import { execFileSync } from 'node:child_process';
import { copyFile, lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import perfil from '../config/caminus.json' with { type: 'json' };
import { normalizarCodigoManual } from '../produto/src/codigo-manual.ts';
import { validarCadastroManual } from '../build/validar-cadastro-manual.ts';
import { distribuirShards } from '../produto/src/distribuir-shards.ts';
import { estadoInicial, validarEstado } from './operacoes.ts';
import { validarArvorePublica } from '../build/blindagem.ts';

export const arquivoEstado = '_i.estado/operacoes.json';
export async function carregarEstado(mutacao = false) {
  try {
    if (!(await lstat('_i.estado')).isDirectory() || !(await lstat(arquivoEstado)).isFile())
      throw Error('Estado administrativo inválido.');
    const estado = JSON.parse(await readFile(arquivoEstado, 'utf8'));
    validarEstado(estado);
    return estado;
  } catch (erro) {
    if (erro.code !== 'ENOENT') throw erro;
    const checkout = await lstat('.git').then(()=>true, e=>{ if (e.code !== 'ENOENT') throw e; return false; });
    if ((mutacao || checkout) && execFileSync('git', ['log', '--all', '-1', '--format=%H', '--', arquivoEstado], {encoding:'utf8'}).trim())
      throw Error('Restaure o histórico administrativo antes de emitir códigos.');
    return estadoInicial();
  }
}

export function basePages(valor: string) {
  const url = new URL(valor);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
      !/^\/(?:[a-zA-Z0-9._-]+\/?)?$/.test(url.pathname)) throw Error('Endereço de montagem do Pages inválido.');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

export async function inventariar() {
  const ocupados: string[] = [];
  const manuais: [string, string][] = [];
  const arquivos = new Map<string, Buffer>();
  const destinos = new Set<string>();
  async function visitar(pasta: string) {
    for (const item of await readdir(pasta, {withFileTypes:true})) {
      const caminho = pasta + '/' + item.name;
      if (item.isSymbolicLink()) throw Error('Link simbólico na árvore de cadastros manuais.');
      if (item.isDirectory()) await visitar(caminho);
      else if (item.name === perfil.manual.arquivo) {
        if (!item.isFile() || (await lstat(caminho)).size > perfil.dados.limiteBuildBytes) throw Error('Arquivo manual inválido.');
        const bytes = await readFile(caminho);
        const par = validarCadastroManual(caminho, bytes, perfil);
        if (destinos.has(par[1])) throw Error('Destino manual repetido.');
        destinos.add(par[1]);
        manuais.push(par);
        arquivos.set(caminho, bytes);
      }
    }
  }
  for (const item of await readdir('.', {withFileTypes:true})) {
    if (item.name.toLowerCase() === perfil.banco.shard.raiz.toLowerCase())
      throw Error('O checkout contém shards avulsos. Preserve-os e reconcilie o estado antes de instalar a gestão.');
    if (!item.name.includes('.')) {
      ocupados.push(item.name);
      if (item.isSymbolicLink()) throw Error('Link simbólico na raiz de códigos.');
      if (item.isDirectory() && normalizarCodigoManual(item.name, perfil.manual)) await visitar(item.name);
    }
  }
  return {ocupados,manuais,arquivos};
}

export async function montar(estagio: string, base?: string) {
  const saida = resolve(estagio);
  const caminho = relative(process.cwd(), saida);
  if (!(isAbsolute(caminho) || caminho.startsWith('..' + sep) || caminho.startsWith('_i.')))
    throw Error('Use estágio temporário fora do checkout ou sob um nome reservado _i.');
  const estado = await carregarEstado();
  const {manuais,ocupados,arquivos} = await inventariar();
  const destinos = new Set(manuais.map(([,url])=>url));
  const reservas = new Set(ocupados.map(nome=>nome.toLowerCase()));
  const pares: [string,string][] = estado.registros.map(({codigo,destino}) => {
    if (destinos.has(destino) || reservas.has(codigo.toLowerCase())) throw Error('Colisão entre o banco e a raiz publicada.');
    return [codigo,destino];
  });
  const shards = distribuirShards(pares, perfil.dados, perfil.banco);
  await mkdir(saida, {recursive:true});
  if (!(await lstat(saida)).isDirectory()) throw Error('Raiz de publicação inválida.');
  if ((await readdir(saida)).length) throw Error('O estágio deve estar vazio.');
  const pathname = base ? basePages(base).pathname : '/';
  const html = await readFile('404.html', 'utf8');
  if (!html.includes(perfil.resolvedor.marcador404)) throw Error('404 incompatível.');
  await writeFile(join(saida, '404.html'), pathname === '/' ? html :
    html.replace('<head>', '<head><meta name="caminus-base" content="' + pathname + '">'), {flag:'wx'});
  await copyFile('index.html', join(saida,'index.html'));
  for (const [caminho, bytes] of [...arquivos, ...shards]) {
    const alvo = join(saida,caminho);
    await mkdir(dirname(alvo), {recursive:true});
    await writeFile(alvo,bytes,{flag:'wx'});
  }
  await validarArvorePublica(saida, ['404.html', 'index.html', ...arquivos.keys(), ...shards.keys()]);
}
