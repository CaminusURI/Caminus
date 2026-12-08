const repo = 'https://github.com/JeanCarloEM/Caminus';
export const repositorio = repo;
export const escapar = (valor: string) =>
  valor.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

export function pagina(
  titulo: string,
  base: string,
  corpo: string,
  descricao: string,
  entrada = base + '/',
  canonica?: string,
) {
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(titulo)} · Caminus</title><meta name="description" content="${escapar(descricao)}">
${canonica ? `<link rel="canonical" href="${escapar(canonica)}">` : ''}
<link rel="stylesheet" href="${base}/site.css"></head><body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a><div class="wrap">
<header><a class="wordmark" href="${entrada}"><i aria-hidden="true"></i>Caminus</a>
<nav aria-label="Principal"><a href="${entrada}#guias">Documentação</a><a href="${entrada}#downloads">Downloads</a><a href="${repo}">GitHub ↗</a></nav></header>
${corpo}
<footer class="foot"><span>Caminus · <a href="https://www.jeancarloem.com">JeanCarloEM</a></span>
<nav aria-label="Rodapé"><a href="${repo}/blob/main/LICENSE.md">Licença MPL 2.0</a><a href="${repo}/releases">Releases no GitHub ↗</a></nav></footer></div></body></html>`;
}

export function inicio(downloads: string, base = '.', entrada = './', canonica?: string) {
  const descricao =
    'Publique links curtos no seu domínio. O Caminus encontra cada destino no navegador usando os arquivos da sua hospedagem estática.';
  return pagina(
    'Links curtos no seu domínio',
    base,
    `<main id="conteudo">
<section class="hero"><div><h1>Links curtos no seu domínio.</h1>
<p>Guarde os destinos em arquivos do seu site. O Caminus lê o endereço curto e leva quem o abriu até a página certa, direto no navegador.</p>
<form id="abrir-codigo" hidden><label for="codigo">Abrir um código deste domínio</label>
<div class="entrada-codigo"><input id="codigo" name="codigo" required spellcheck="false" autocapitalize="none" autocomplete="off"><button class="button" type="submit">Abrir</button></div></form>
<div class="actions"><a href="${base}/uso/instalacao.html">Instalar no meu site</a></div>
<script data-cfasync="false" defer src="${base}/abrir.js"></script>
</div><figure><img src="${base}/paisagem.webp" width="852" height="626" alt="Placa de estrada com uma seta luminosa, ilustração da interface do Caminus."></figure></section>
<section class="band"><h2>De onde vem o destino?</h2><div class="features"><div><h3>Uma pasta para cada nome</h3><p>Use caminhos que façam sentido para quem lê, como <code>/guia/inicio/</code>. O destino fica em um pequeno arquivo de texto nessa pasta.</p></div>
<div><h3>Um arquivo para vários códigos</h3><p>Para uma coleção de links, vários destinos podem compartilhar um arquivo compacto. O navegador calcula qual arquivo consultar e faz um único pedido de dados.</p></div></div></section>
<section class="band" id="guias"><h2>Documentação</h2><div class="guides">
<a href="${base}/uso/instalacao.html"><span><strong>Instalar e usar</strong><small>Da extração do pacote ao primeiro link.</small></span><span aria-hidden="true">→</span></a>
<a href="${base}/tecnica/arquitetura.html"><span><strong>Arquitetura e operação</strong><small>Entenda o resolvedor, os dados e o build.</small></span><span aria-hidden="true">→</span></a>
<a href="${base}/rcf/index.html"><span><strong>Especificação do Caminus</strong><small>Consulte os contratos e critérios de aceite no RCF.</small></span><span aria-hidden="true">→</span></a></div></section>
<section class="band" id="downloads"><div><h2>Downloads</h2><p>Pacotes para hospedagem estática.</p></div><ul class="downloads">${downloads}</ul></section>
</main>`,
    descricao,
    entrada,
    canonica,
  );
}
