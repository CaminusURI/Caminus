/** Normaliza a base do site e confere cada segmento sem resolver pontos ou separadores. */
function caminhoPublico(valor: string): string {
  if (valor === "/") return valor;
  if (!valor.startsWith("/") || valor.includes("//")) throw new Error("invalido");
  const barra = valor.endsWith("/") ? "/" : "";
  const partes = valor.slice(1, valor.length - barra.length).split("/");
  const segmentos = partes.map(parte => {
    const texto = decodeURIComponent(parte);
    if (!texto || texto === "." || texto === ".." || /[\u0000-\u001f\u007f-\u009f/\\%?#:]/.test(texto)) {
      throw new Error("invalido");
    }
    return encodeURIComponent(texto);
  });
  return "/" + segmentos.join("/") + barra;
}

export function destinosAstro(site: unknown, base: unknown, rotas: readonly string[]): Map<string, string> {
  try {
    // Conferir a forma bruta antes de URL normalizar caminhos ou descartar controles.
    if (typeof site !== "string" || !/^https?:\/\/[^/\\@?#%\s\u0000-\u001f\u007f-\u009f]+\/?$/i.test(site)) {
      throw new Error("invalido");
    }
    const urlSite = new URL(site);
    if (typeof base !== "string") throw new Error("invalido");
    const baseSemBarra = base === "" ? "" : caminhoPublico(base).replace(/\/$/, "");

    if (!Array.isArray(rotas) || rotas.length === 0) throw new Error("invalido");
    const destinos = new Map<string, string>();
    for (const rota of rotas) {
      // listarRotasAstro já devolve o caminho codificado usado como chave nos metadados.
      if (typeof rota !== "string" || destinos.has(rota) || caminhoPublico(rota) !== rota) {
        throw new Error("invalido");
      }
      destinos.set(rota, urlSite.origin + baseSemBarra + rota);
    }
    return destinos;
  } catch {
    throw new Error("invalido");
  }
}
