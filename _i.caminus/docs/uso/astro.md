# Consultar links no Astro

O adaptador está em desenvolvimento e ainda não tem pacote de release. No checkout de desenvolvimento, use a exportação `linksAstro` de `_i.caminus/integracoes/astro/preparar.ts` em um módulo de build compartilhado pelos componentes. Ajuste o caminho do import à sua árvore e mantenha o [mapa confirmado da gestão](jekyll.md#exibir-a-url-curta-no-liquid) fora de `public/`.

```ts
import { linksAstro } from "./_i.caminus/integracoes/astro/preparar.ts";
import itens from "./caminus-links.json" with { type: "json" };
export const config = { dominios: ["go.example", "curto.example"], principal: "curto.example", itens };
export const links = linksAstro(config);
```

No frontmatter do componente, consulte `links.url("art-42", "post")`, `links.url("art-42", "post", "go.example")` ou `links.codigo("art-42", "post")`. O tipo padrão é `pagina`. Omita o link quando o resultado for `null`. No primeiro build, use uma lista de itens vazia.

Na captura de inventário, `prepararAstro(construir, carregar, ambiente, config)` valida os links antes do build e passa a consulta como segundo argumento de `construir(integracao, links)`. Preserve os hooks `astro:config:done` e `astro:build:done`. A configuração é opcional. O endereço editorial continua sendo definido por `site` e `base`.
