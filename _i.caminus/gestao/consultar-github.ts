import { validarPolitica } from "./origem.ts";
import { provarGitHub } from "./prova-github.ts";

/** Canal único para metadados da seleção e da prova. Nunca segue redirecionamentos. */
export function clienteGitHub(repositorio: string, token: string) {
  if (
    typeof repositorio !== "string" ||
    !/^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/.test(repositorio) ||
    repositorio.endsWith("/..") || repositorio.endsWith("/.")
  ) {
    throw new Error("recusado");
  }

  if (
    typeof token !== "string" ||
    token.length === 0 ||
    /\s/.test(token) ||
    /\p{C}/u.test(token)
  ) {
    throw new Error("recusado");
  }

  const raiz = `https://api.github.com/repos/${repositorio}/`;

  const headers = {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json"
  };

  return async (caminho: string): Promise<unknown> => {
    if (typeof caminho !== "string" || !/^(branches|actions)\//.test(caminho) ||
        /[\\#\s\p{C}]/u.test(caminho)) throw new Error("recusado");
    const rota = caminho.split("?", 1)[0];
    if (rota.includes("..") || /%(?!2F)/.test(rota) || rota.includes("//") ||
        new URL(raiz + rota).href !== raiz + rota) throw new Error("recusado");

    try {
      const res = await fetch(raiz + caminho, {
        method: "GET",
        headers,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000)
      });

      if (res.status !== 200) throw new Error("indisponivel");
      return await res.json();
    } catch {
      throw new Error("indisponivel");
    }
  };
}

/** Validação local prévia e chamada segura à rede. */
export async function consultarGitHub(
  p: unknown,
  repositorio: string,
  execucao: string,
  artefato: string,
  bytes: Uint8Array,
  token: string
): Promise<ReturnType<typeof provarGitHub>> {
  const consultar = clienteGitHub(repositorio, token);

  if (
    typeof execucao !== "string" ||
    !/^[1-9][0-9]*$/.test(execucao)
  ) {
    throw new Error("recusado");
  }

  if (
    typeof artefato !== "string" ||
    !/^[1-9][0-9]*$/.test(artefato)
  ) {
    throw new Error("recusado");
  }

  if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
    throw new Error("recusado");
  }

  const politica = structuredClone(validarPolitica(p));
  const copia = new Uint8Array(bytes);

  const ramo = politica.ref.slice("refs/heads/".length);
  const [run, artefatoRecebido] = await Promise.all([
    consultar(`actions/runs/${execucao}`),
    consultar(`actions/artifacts/${artefato}`)
  ]);
  // Conferir a ponta depois que ambos os metadados estiverem disponíveis.
  const ramoRecebido = await consultar(`branches/${encodeURIComponent(ramo)}`);

  const prova = provarGitHub(politica, run, ramoRecebido, artefatoRecebido, copia);

  if (prova.execucao !== execucao || prova.artefato !== artefato) {
    throw new Error("recusado");
  }

  return prova;
}
