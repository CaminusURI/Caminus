import { lerParLiteral } from './dados-literais.ts';
import { gerarArquivoShard, type PerfilGeracaoShard } from './gerar-arquivo-shard.ts';
import { arquivoDoCodigoBanco, type PerfilBanco, perfisDePublicacao } from './rotas.ts';

/** Processa registros para um único perfil e gera os arquivos correspondentes. */
function distribuirShardsParaPerfil(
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

/** Monta em memória somente os arquivos dos buckets ocupados, para todos os perfis válidos. */
export function distribuirShards(
  registros: readonly (readonly [string, string])[], dados: PerfilGeracaoShard, banco: PerfilBanco,
): Map<string, Uint8Array> {
  const perfis = perfisDePublicacao(banco);
  const arquivos = new Map<string, Uint8Array>();
  for (const perfil of perfis) {
    const parciais = distribuirShardsParaPerfil(registros, dados, perfil);
    for (const [caminho, bytes] of parciais) {
      if (arquivos.has(caminho)) {
        throw new TypeError('Caminho duplicado entre perfis: ' + caminho);
      }
      arquivos.set(caminho, bytes);
    }
  }
  return arquivos;
}
