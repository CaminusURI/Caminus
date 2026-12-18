import { validarPolitica } from "./origem.ts";
import { provarGitHub } from "./prova-github.ts";

/** Validação local prévia e chamada segura à rede. */
export async function consultarGitHub(
  p: unknown,
  repositorio: string,
  execucao: string,
  artefato: string,
  bytes: Uint8Array,
  token: string
): Promise<ReturnType<typeof provarGitHub>> {
  if (
    typeof repositorio !== "string" ||
    !/^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/.test(repositorio) ||
    repositorio.endsWith("/..") || repositorio.endsWith("/.")
  ) {
    throw new Error("recusado");
  }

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

  if (
    typeof token !== "string" ||
    token.length === 0 ||
    /\s/.test(token) ||
    /\p{C}/u.test(token)
  ) {
    throw new Error("recusado");
  }

  if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
    throw new Error("recusado");
  }

  const politica = structuredClone(validarPolitica(p));
  const copia = new Uint8Array(bytes);

  const raiz = `https://api.github.com/repos/${repositorio}/`;

  const headers = {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json"
  };

  const ramo = politica.ref.slice("refs/heads/".length);
  const consultar = async (caminho: string): Promise<unknown> => {
    const res = await fetch(raiz + caminho, {
      method: "GET",
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000)
    });

    if (res.status !== 200) throw new Error("indisponivel");
    return res.json();
  };

  let run: unknown;
  let artefatoRecebido: unknown;
  let ramoRecebido: unknown;

  try {
    [run, artefatoRecebido] = await Promise.all([
      consultar(`actions/runs/${execucao}`),
      consultar(`actions/artifacts/${artefato}`)
    ]);
    // Conferir a ponta depois que ambos os metadados estiverem disponíveis.
    ramoRecebido = await consultar(`branches/${encodeURIComponent(ramo)}`);
  } catch {
    throw new Error("indisponivel");
  }

  const prova = provarGitHub(politica, run, ramoRecebido, artefatoRecebido, copia);

  if (prova.execucao !== execucao || prova.artefato !== artefato) {
    throw new Error("recusado");
  }

  return prova;
}
