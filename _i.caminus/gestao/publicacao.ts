import { reunir } from "../nucleo/acervo.ts";
import { validarCadastroManual } from "../build/validar-cadastro-manual.ts";
import { distribuirShards } from "../produto/src/distribuir-shards.ts";
import { serializarDestinoManual } from "../produto/src/dados-manual.ts";
import { reconciliarEstado, type Estado, type EstadoIntegrado } from "./operacoes.ts";
import perfil from "../config/caminus.json" with { type: "json" };

export async function projetarDados(
  estado: Estado | EstadoIntegrado,
  inventario: { ocupados: readonly string[]; arquivos: ReadonlyMap<string, Uint8Array> },
  base?: string
): Promise<{ arquivos: Map<string, Uint8Array>; shards: Map<string, Uint8Array> }> {
  const copiaEstado = structuredClone(estado);
  // O inventário também pode conter pares derivados. Só os bytes originais
  // e as reservas da mesma revisão são autoridade para publicar.
  const { ocupados, arquivos } = structuredClone({
    ocupados: inventario.ocupados, arquivos: new Map(inventario.arquivos)
  });

  const { vinculos } = await reconciliarEstado(copiaEstado);
  const reservas = new Set(ocupados);
  const manuaisNativos: [string, string][] = [];
  for (const [caminho, bytes] of arquivos) {
    const par = validarCadastroManual(caminho, bytes, perfil);
    manuaisNativos.push(par);
    reservas.add(par[0].split("/", 1)[0]);
  }

  const { banco, manuais } = reunir({
    base,
    aliases: perfil.aliasesPublicacao,
    ocupados: [...reservas],
    manuais: manuaisNativos,
    registros: copiaEstado.registros,
    vinculos,
  });

  // reunir preserva primeiro os nativos. Só as novas rotas do CMS precisam de JSON.
  const encoder = new TextEncoder();
  for (let i = manuaisNativos.length; i < manuais.length; i++) {
    const [codigo, destino] = manuais[i];
    const caminho = codigo + "/" + perfil.manual.arquivo;
    if (arquivos.has(caminho)) throw new Error("Colisão com cadastro manual.");
    arquivos.set(caminho, encoder.encode(serializarDestinoManual(destino, perfil.dados)));
  }

  // Gerar shards
  const shards = distribuirShards(banco, perfil.dados, perfil.banco);

  return { arquivos, shards };
}
