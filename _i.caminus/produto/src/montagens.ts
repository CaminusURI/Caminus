/** Converte um endereço em caminhos relativos às bases pelas quais esta publicação é servida. */
export function caminhosNaPublicacao(
  endereco: URL, paginaAtual: URL, basePublica: string, aliases: readonly string[],
): string[] {
  if (!basePublica.startsWith('/') || /[?#\\]/.test(basePublica) || basePublica.startsWith('//')) {
    throw new TypeError('Base da publicação inválida.');
  }
  const principal = new URL(basePublica, paginaAtual.origin);
  if (principal.origin !== paginaAtual.origin || principal.pathname !== basePublica) {
    throw new TypeError('A base deve preservar a origem e o caminho configurados.');
  }
  const montagens = [principal, ...aliases.map(alias => new URL(alias))];
  const hostDestino = endereco.hostname.replace(/\.$/, '');
  const caminhos = new Set<string>();
  for (const montagem of montagens) {
    if (!/^https?:$/.test(montagem.protocol) || montagem.username || montagem.password ||
        montagem.href !== montagem.origin + montagem.pathname) {
      throw new TypeError('Montagem da publicação inválida.');
    }
    const hostMontagem = montagem.hostname.replace(/\.$/, '');
    if (!/^https?:$/.test(endereco.protocol) || hostDestino !== hostMontagem || endereco.port !== montagem.port) continue;

    const base = montagem.pathname.endsWith('/') ? montagem.pathname : montagem.pathname + '/';
    if (endereco.pathname === base.slice(0, -1)) caminhos.add('/');
    if (endereco.pathname.startsWith(base)) caminhos.add('/' + endereco.pathname.slice(base.length));
  }
  return [...caminhos];
}
