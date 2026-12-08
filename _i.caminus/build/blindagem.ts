import { readdir, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import perfil from '../config/caminus.json' with { type: 'json' };
import estrutura from '../config/estrutura.json' with { type: 'json' };
import { classificarRota } from '../produto/src/rotas.ts';
import { caminhoShard } from '../produto/src/shard.ts';

/** Os três espaços precisam continuar disjuntos mesmo em um host sem distinção de caixa. */
export function validarNamespaces(config = perfil, politica = estrutura): void {
  const reservados = config.prefixosInternos.map(p => p.toLowerCase());
  const iniciais = config.manual.iniciais.toLowerCase();
  const banco = config.banco.prefixo.toLowerCase();
  if (!/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(config.manual.arquivo) ||
      /^(?:index|default)(?:\.|$)/i.test(config.manual.arquivo)) throw new Error('Nome de arquivo manual incompatível.');
  if (!reservados.length || !banco || iniciais.includes(banco[0]) ||
      [banco, config.banco.alfabeto, iniciais, config.manual.adicionais].some(s => /[.%/\\]/.test(s)) ||
      reservados.some(p => !/^[a-z0-9_-]*\.$/.test(p) || p.startsWith(banco))) {
    throw new Error('Namespaces internos, manuais e distribuídos incompatíveis.');
  }
  const raizes = [...politica.raizesInternas, politica.acervo.raiz, politica.site.montagem, config.banco.shard.raiz];
  for (const raiz of raizes) {
    if (!/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/i.test(raiz) || !reservados.some(p => raiz.toLowerCase().startsWith(p))) {
      throw new Error('Raiz fora do namespace interno: ' + raiz);
    }
  }
  if (new Set(raizes.map(r => r.toLowerCase())).size !== raizes.length) {
    throw new Error('As raízes do projeto, acervo, site e shards devem ser distintas.');
  }
  for (const nome of [...politica.arquivosDaRaiz, ...politica.entradasPages]) {
    if (!/^[\w-]+(?:\.[\w-]+)+$/.test(nome)) throw new Error('Entrada de raiz ambígua: ' + nome);
  }
  for (const nome of [...politica.diretoriosDeFerramentas, ...politica.arquivosDeFerramentas]) {
    if (!/^\.[\w-]+(?:\.[\w-]+)*$/.test(nome)) throw new Error('Entrada de ferramenta ambígua: ' + nome);
  }
  const { manual, banco: registros } = politica.acervo;
  if (manual.split('/')[0].toLowerCase() === registros.split('/')[0].toLowerCase()) {
    throw new Error('As fontes manual e distribuída precisam de diretórios distintos.');
  }
  for (const caminho of [...Object.values(politica.fontesProduto), manual, registros]) {
    if (!caminho.split('/').every(parte => /^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/i.test(parte))) {
      throw new Error('Fonte do produto fora da árvore interna: ' + caminho);
    }
  }
}

/** Confere entradas reais, inclusive itens ignorados pelo Git. */
export async function validarRaizRepositorio(raiz: string): Promise<void> {
  validarNamespaces();
  for (const item of await readdir(raiz, { withFileTypes: true })) {
    if (item.isSymbolicLink()) throw new Error('Link na raiz do checkout: ' + item.name);
    const admitido = item.isDirectory()
      ? item.name === estrutura.acervo.raiz || estrutura.raizesInternas.includes(item.name) || estrutura.diretoriosDeFerramentas.includes(item.name)
      : item.isFile() && (estrutura.arquivosDaRaiz.includes(item.name) || estrutura.arquivosDeFerramentas.includes(item.name));
    if (!admitido) throw new Error('Entrada fora da estrutura reservada do checkout: ' + item.name);
  }
}

/** Confere todo o estágio contra os arquivos derivados das entradas válidas do build. */
export async function validarArvorePublica(raiz: string, esperados: Iterable<string>): Promise<void> {
  validarNamespaces();
  if (!(await lstat(raiz)).isDirectory()) throw new Error('Raiz de publicação inválida.');
  const arquivos = new Set(esperados);
  const pastas = new Set<string>();
  const nomes = new Map<string, string>();
  for (const arquivo of arquivos) {
    const shard = perfil.banco.shard;
    if (arquivo.startsWith(shard.raiz + '/')) {
      const prefixo = shard.raiz + '/' + shard.layout + '/';
      const sufixo = '.' + shard.extensao;
      const digitos = arquivo.slice(prefixo.length, -sufixo.length).split('/');
      let valor = 0n;
      for (const digito of digitos) {
        const indice = shard.digitos.indexOf(digito);
        if (digito.length !== 1 || indice < 0) throw new Error('Shard fora do layout: ' + arquivo);
        valor = valor * BigInt(shard.digitos.length) + BigInt(indice);
      }
      if (caminhoShard(valor, shard) !== arquivo) throw new Error('Shard fora do layout: ' + arquivo);
    } else if (!estrutura.entradasPages.includes(arquivo)) {
      const codigo = arquivo.slice(0, arquivo.lastIndexOf('/'));
      const rota = classificarRota('/' + codigo, { ...perfil, basePublica: '/' });
      if (rota?.modalidade !== 'manual' || rota.arquivo !== '/' + arquivo) {
        throw new Error('Arquivo fora dos namespaces públicos: ' + arquivo);
      }
    }
    let caminho = '';
    for (const parte of arquivo.split('/')) {
      if (!parte || /[.%\\\s]$|[%\\]|^\./.test(parte) || /^(?:con|aux|prn|nul|(?:com|lpt)[1-9])(?:\.|$)/i.test(parte)) {
        throw new Error('Componente não portável: ' + arquivo);
      }
      if (caminho) pastas.add(caminho);
      caminho = caminho ? caminho + '/' + parte : parte;
      const chave = caminho.toLowerCase();
      const anterior = nomes.get(chave);
      if (anterior && anterior !== caminho) throw new Error('Colisão de caixa: ' + caminho);
      nomes.set(chave, caminho);
    }
  }
  async function visitar(relativo: string) {
    for (const entrada of await readdir(join(raiz, relativo), { withFileTypes: true })) {
      const caminho = relativo ? relativo + '/' + entrada.name : entrada.name;
      if (entrada.isDirectory() && pastas.has(caminho)) await visitar(caminho);
      else if (!entrada.isFile() || !arquivos.delete(caminho)) throw new Error('Recurso público imprevisto: ' + caminho);
      else if ((await lstat(join(raiz, caminho))).nlink !== 1) throw new Error('Arquivo público com hard link: ' + caminho);
    }
  }
  await visitar('');
  if (arquivos.size) throw new Error('Arquivo público ausente: ' + [...arquivos][0]);
}
