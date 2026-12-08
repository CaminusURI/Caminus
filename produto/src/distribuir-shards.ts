import { lerParLiteral } from './dados-literais.ts';
import { gerarArquivoShard, type PerfilGeracaoShard } from './gerar-arquivo-shard.ts';
import { arquivoDoCodigoBanco, type PerfilBanco } from './rotas.ts';

/** Monta em memória somente os arquivos dos buckets ocupados. */
export function distribuirShards(
  registros: readonly (readonly [string, string])[], dados: PerfilGeracaoShard, banco: PerfilBanco,
): Map<string, Uint8Array> {
  if (!Array.isArray(registros)) throw new TypeError('Esperada uma lista de registros do banco.');
  const grupos = new Map<string, [string, string][]>();
  const destinos = new Set<string>();
  for (const registro of registros) {
    const par = lerParLiteral(registro);
    const [codigo, destino] = par;
    const caminho = arquivoDoCodigoBanco(codigo, banco);
    if (caminho === null) throw new TypeError('Código de banco inválido: ' + codigo);
    if (destinos.has(destino)) throw new TypeError('Destino repetido no banco.');
    destinos.add(destino);
    const grupo = grupos.get(caminho);
    if (grupo) grupo.push(par);
    else grupos.set(caminho, [par]);
  }
  const arquivos = new Map<string, Uint8Array>();
  for (const [caminho, pares] of [...grupos].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    arquivos.set(caminho, gerarArquivoShard(pares, dados, banco));
  }
  return arquivos;
}
