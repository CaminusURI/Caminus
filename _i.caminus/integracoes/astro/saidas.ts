import { lstat, realpath } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { identificador } from "../../nucleo/campos.ts";

function validarSegmento(s: string): boolean {
  if (!identificador(s) || s.endsWith(".")) return false;
  if (s.includes("%") || s.includes("\\") || s.includes("?") || s.includes("#") || s.includes(":")) return false;
  for (const c of s) {
    const code = c.charCodeAt(0);
    if (code < 0x20 || code === 0x7f) return false;
  }
  return true;
}

// Verificar cada componente antes de descer na árvore. Um link quebrado
// também é uma saída inválida, mesmo se houver uma segunda opção válida.
async function arquivoRegular(raiz: string, relativo: string): Promise<boolean> {
  const partes = relativo.split("/");
  let caminho = raiz;
  for (const [i, parte] of partes.entries()) {
    if (!validarSegmento(parte)) throw new Error("invalido");
    caminho = resolve(caminho, parte);
    let info;
    try {
      info = await lstat(caminho);
    } catch (erro) {
      if (erro instanceof Error && "code" in erro && erro.code === "ENOENT") return false;
      throw erro;
    }
    const ultimo = i === partes.length - 1;
    if (!(ultimo ? info.isFile() : info.isDirectory()) || await realpath(caminho) !== caminho) {
      throw new Error("invalido");
    }
  }
  return true;
}

export async function resolverPaginaAstro(dir: URL, pathname: unknown, formato: unknown): Promise<string> {
  try {
    if (!(dir instanceof URL) || dir.protocol !== "file:" || dir.host || /[?#]/.test(dir.href)) {
      throw new Error("invalido");
    }
    const dirPath = resolve(fileURLToPath(dir));
    if (!(await lstat(dirPath)).isDirectory() || await realpath(dirPath) !== dirPath) {
      throw new Error("invalido");
    }
    if (formato !== "directory" && formato !== "file" && formato !== "preserve") {
      throw new Error("invalido");
    }
    if (typeof pathname !== "string" || pathname.startsWith("/")) throw new Error("invalido");
    const caminho = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    if (caminho && !caminho.split("/").every(validarSegmento)) throw new Error("invalido");
    return await localizar(dirPath, caminho, formato);
  } catch {
    throw new Error("invalido");
  }
}

async function localizar(dirPath: string, caminho: string, formato: "directory" | "file" | "preserve"): Promise<string> {
  // Casos especiais: vazio, 404, 500
  if (caminho === "") {
    if (!await arquivoRegular(dirPath, "index.html")) throw new Error("invalido");
    return "/";
  }
  if (caminho === "404" || caminho === "500") {
    if (!await arquivoRegular(dirPath, caminho + ".html")) throw new Error("invalido");
    return "/" + caminho + ".html";
  }

  const existeDir = formato !== "file" && await arquivoRegular(dirPath, caminho + "/index.html");
  const existeFile = formato !== "directory" && await arquivoRegular(dirPath, caminho + ".html");
  if (existeDir === existeFile) throw new Error("invalido");

  const partes = caminho.split("/");
  const partesCodificadas = partes.map(p => encodeURIComponent(p));
  let url = "/" + partesCodificadas.join("/");

  // Escolher sufixo pelo arquivo encontrado (existeDir), mantendo encodeURIComponent por segmento
  if (existeDir) {
    url += "/";
  } else {
    url += ".html";
  }

  return url;
}
