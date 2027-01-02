// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { readFileSync } from "node:fs";
import { criarLinks } from "./links.ts";

// Uma mensagem JSON por build. Nunca interpolar configuração em comandos do shell.
try {
  const links = criarLinks(JSON.parse(readFileSync(0, "utf8")));
  process.stdout.write(JSON.stringify(links.exportar()));
} catch {
  console.error("Configuração ou mapa de links do Caminus inválido");
  process.exitCode = 1;
}
