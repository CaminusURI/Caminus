import Eleventy from "@11ty/eleventy";
import { compilarEleventy } from "./_i.eleventy/caminus.mjs";

// Informe a origem pública com o prefixo do site, por exemplo https://exemplo.org/blog/.
const base = "";

// Remoções explícitas do lote, por exemplo [{tipo:"post",id:"antes"}].
const remover = [];

// Opcional. Consulte o guia para importar o mapa confirmado da gestão.
const links = undefined;

function prefixo(base) {
  if (typeof base !== "string" || base.trim() !== base ||
      !/^https?:\/\/[^/?#\\@]+(\/[^?#\\]*)?$/i.test(base) || /[\u0000-\u001f]/.test(base)) {
    throw new Error("Informe uma base HTTP(S) absoluta sem credenciais, consulta ou fragmento");
  }

  // URL normaliza os segmentos de navegação. Valide o texto original primeiro.
  const inicio = base.indexOf("/", base.indexOf("://") + 3);
  const caminho = inicio < 0 ? "/" : base.slice(inicio);
  if (/\/\/|%2f|%5c/i.test(caminho) || decodeURIComponent(caminho).split("/").some(
    s => s === "." || s === ".." || /[\u0000-\u001f:]/.test(s)
  )) throw new Error("Prefixo de publicação inválido");

  let url;
  try {
    url = new URL(base);
  } catch {
    throw new Error("base deve ser uma URL válida");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("base deve usar protocolo http ou https");
  }

  if (url.username || url.password) {
    throw new Error("base não deve conter credenciais");
  }

  return url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
}

const pathPrefix = prefixo(base);
const criar = config => new Eleventy(undefined, undefined, { config, pathPrefix }).write();
await compilarEleventy(criar, base, remover, process.env, links);
