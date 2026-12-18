import { Buffer } from "node:buffer";

export async function pacoteEleventy(
  versao: string,
  revisao: string,
  ler: (caminho: string) => Buffer,
  compilar: (fontes: Map<string, Buffer>) => Promise<Buffer>
): Promise<Map<string, Buffer>> {
  // Validação de strings
  if (typeof versao !== "string" || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(versao)) {
    throw new Error("Versão inválida. Deve ser X.Y.Z sem zeros iniciais.");
  }
  if (typeof revisao !== "string" || !/^[0-9a-f]{40}$/.test(revisao)) {
    throw new Error("Revisão inválida. Deve ser SHA-1 de 40 caracteres hexadecimais minúsculos.");
  }

  // Lista exata dos 11 arquivos exigidos
  const caminhos = [
    "LICENSE.md",
    "_i.caminus/nucleo/campos.ts",
    "_i.caminus/nucleo/lote.ts",
    "_i.caminus/nucleo/entrada.ts",
    "_i.caminus/nucleo/inventario.ts",
    "_i.caminus/integracoes/eleventy.ts",
    "_i.caminus/integracoes/entrega-node.ts",
    "_i.caminus/integracoes/compilar-eleventy.ts",
    "_i.caminus/integracoes/caminus.config.mjs",
    "_i.caminus/integracoes/eleventy-editorial.yml",
    "_i.caminus/integracoes/jekyll/caminus-gestao.yml"
  ];

  // Leitura única e validação de Buffer não vazio
  const buffers = new Map<string, Buffer>();
  for (const caminho of caminhos) {
    const dado = ler(caminho);
    if (!(dado instanceof Buffer) || dado.length === 0) {
      throw new Error(`Arquivo ausente ou vazio: ${caminho}`);
    }
    buffers.set(caminho, Buffer.from(dado));
  }

  const fontes = new Map([...buffers].filter(([nome]) => nome.endsWith(".ts")));

  // Única chamada ao compilador
  const moduloCompilado = await compilar(fontes);
  if (!(moduloCompilado instanceof Buffer) || moduloCompilado.length === 0) {
    throw new Error("Compilação retornou Buffer vazio ou inválido.");
  }

  // Construção do Map final com exatamente 7 entradas
  const resultado = new Map<string, Buffer>();

  // caminus.mjs com cópia do módulo compilado
  resultado.set("caminus.mjs", Buffer.from(moduloCompilado));

  // VERSION e REVISION com LF final
  resultado.set("VERSION", Buffer.from(versao + "\n"));
  resultado.set("REVISION", Buffer.from(revisao + "\n"));

  // LICENSE.md da raiz
  const license = buffers.get("LICENSE.md");
  if (!license) {
    throw new Error("LICENSE.md ausente.");
  }
  resultado.set("LICENSE.md", Buffer.from(license));

  // Modelos com nomes corretos
  const config = buffers.get("_i.caminus/integracoes/caminus.config.mjs");
  if (!config) {
    throw new Error("caminus.config.mjs ausente.");
  }
  resultado.set("caminus.config.mjs", Buffer.from(config));

  const editorial = buffers.get("_i.caminus/integracoes/eleventy-editorial.yml");
  if (!editorial) {
    throw new Error("eleventy-editorial.yml ausente.");
  }
  resultado.set("caminus-editorial.yml", Buffer.from(editorial));

  const gestao = buffers.get("_i.caminus/integracoes/jekyll/caminus-gestao.yml");
  if (!gestao) {
    throw new Error("jekyll/caminus-gestao.yml ausente.");
  }
  resultado.set("caminus-gestao.yml", Buffer.from(gestao));

  return resultado;
}
