import { validarDestinoCanonico } from './destino.ts';
import { caminhosNaPublicacao } from './montagens.ts';
import { caminhoDoResolvedor, type PerfilRotas } from './rotas.ts';

/** Valida o destino sem modificar a URL que será usada na navegação. */
export function validarDestinoSemLaco(
  destino: string, paginaAtual: string, perfil: PerfilRotas, aliases: readonly string[],
): string {
  const canonico = validarDestinoCanonico(destino);
  const atual = new URL(paginaAtual);
  const caminhos = caminhosNaPublicacao(new URL(canonico), atual, perfil.basePublica, aliases);
  if (caminhos.length) {
    const origem = caminhosNaPublicacao(atual, atual, perfil.basePublica, aliases);
    if (caminhos.some(caminho => origem.includes(caminho) || caminhoDoResolvedor(caminho, perfil))) {
      throw new TypeError('O destino retorna à página atual, ao resolvedor ou aos dados da publicação.');
    }
  }
  return canonico;
}
