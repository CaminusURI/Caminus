import perfil from "../config/caminus.json" with { type: "json" };
import { classificarRota, type PerfilRotas } from "../produto/src/rotas.ts";
import { validarDestinoSemLaco } from "../produto/src/lacos.ts";
import { validarDestinoCanonico } from "../produto/src/destino.ts";

type Par = [string, string];
type Registro = { codigo: string; destino: string };

export function reunir(x: {
  base?: string;
  aliases: readonly string[];
  ocupados: readonly string[];
  manuais: readonly Par[];
  registros: readonly Registro[];
  vinculos: readonly Registro[];
}): { banco: Par[]; manuais: Par[] } {
  // A montagem local sem URL não conhece o host. Se houver um alias,
  // utilizá-lo para conferir os laços das montagens já conhecidas.
  const endereco = x.base ?? x.aliases[0];
  const base = endereco === undefined ? undefined : new URL(endereco);
  if (base && !base.pathname.endsWith("/")) base.pathname += "/";
  const perfilLocal: PerfilRotas = { ...perfil, basePublica: base?.pathname ?? "/" };
  const ocupadosSet = new Set(x.ocupados.map(s => s.toLowerCase()));
  const banco: Par[] = [];
  const manuais: Par[] = [];
  const codigosUsados = new Set<string>();
  const destinosUsados = new Set<string>();

  function incluir(codigo: string, destino: string, origem: "manual" | "banco" | "institucional"): void {
    const rota = classificarRota(perfilLocal.basePublica + codigo, perfilLocal);
    if (!rota || rota.codigo !== codigo || (origem !== "institucional" && rota.modalidade !== origem)) {
      throw new Error("Código inválido para a origem do cadastro.");
    }

    // A própria pasta nativa consta no inventário de reservas. Nenhum outro
    // canal pode se apropriar dela, nem por meio de um caminho aninhado.
    const primeiroSegmento = codigo.split("/", 1)[0].toLowerCase();
    if (origem !== "manual" && ocupadosSet.has(primeiroSegmento)) {
      throw new Error("Código em conflito com uma reserva física da raiz.");
    }
    if (codigosUsados.has(codigo)) throw new Error("Código repetido no acervo.");
    if (destinosUsados.has(destino)) throw new Error("Destino repetido no acervo.");
    try {
      if (base) validarDestinoSemLaco(destino, new URL(codigo, base).href, perfilLocal, x.aliases);
      else validarDestinoCanonico(destino);
    } catch {
      // O erro nativo da URL pode incluir a entrada original.
      throw new TypeError("Destino inválido ou laço na publicação.");
    }
    codigosUsados.add(codigo);
    destinosUsados.add(destino);

    const grupo = rota.modalidade === "manual" ? manuais : banco;
    grupo.push([codigo, destino]);
  }

  for (const [codigo, destino] of x.manuais) incluir(codigo, destino, "manual");
  for (const r of x.registros) incluir(r.codigo, r.destino, "banco");
  for (const v of x.vinculos) incluir(v.codigo, v.destino, "institucional");

  return { banco, manuais };
}
