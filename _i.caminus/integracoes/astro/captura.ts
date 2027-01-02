import { listarRotasAstro } from "./rotas.ts";
import { destinosAstro } from "./destinos.ts";

type Configuracao = {
  readonly buildOutput: string;
  config: { output: string; site?: string; base: string; build: { format: string } };
};

export type Integracao = {
  name: "caminus";
  hooks: {
    "astro:config:done": (evento: Configuracao) => void;
    "astro:build:done": (evento: { dir: URL; pages: unknown }) => Promise<void>;
  };
};

type Estado = {
  origem?: Configuracao;
  site?: string;
  base?: string;
  formato?: string;
  destinos?: Map<string, string>;
};

export async function capturarAstro(
  construir: (integracao: Integracao) => Promise<unknown>
): Promise<Map<string, string>> {
  const estado: Estado = {};
  let chamadas = 0;
  try {
    await construir({
      name: "caminus",
      hooks: {
        "astro:config:done": evento => {
          if (++chamadas !== 1) throw new Error("invalido");
          const { output, site, base, build: { format } } = evento.config;
          if (evento.buildOutput !== "static" || output !== "static") throw new Error("invalido");
          Object.assign(estado, { site, base, formato: format, origem: evento });
        },
        "astro:build:done": async evento => {
          if (++chamadas !== 2 || !estado.origem) throw new Error("invalido");
          const rotas = await listarRotasAstro(evento.dir, evento.pages, estado.formato);
          estado.destinos = destinosAstro(estado.site, estado.base, rotas);
        },
      },
    });
    // Outro plugin pode alterar o modo de saída ou falhar após a captura.
    if (chamadas !== 2 || !estado.destinos || estado.origem?.buildOutput !== "static") {
      throw new Error("invalido");
    }
    return estado.destinos;
  } catch {
    throw new Error("invalido");
  }
}
