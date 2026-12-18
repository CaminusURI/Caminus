# Issue #4 · controle da gestão

Em 18/12/2026, o solicitante autorizou norma, implementação, commits, push e publicação. O adendo autoriza pelo GitHub somente CaminusURI/institucional e CaminusURI/demo para a #4, preservando o acervo. Fontes em .ia.rules/state/requests/FT-006, incluindo a [issue de JeanCarloEM](https://github.com/CaminusURI/Caminus/issues/4) sem comentários. Acervo de recusas vazio. Todas as demais FTs permanecem pausadas.

1. FT-006 (negócio e técnica). Partir do RCF aprovado em d7b68d0, v0.2.1. Centralizar em cadastros a política lida pela CLI e pelos administradores, referenciar em integrações, publicação e verificação. Preservar titularidade, isolamento, prova de origem, gestão manual e histórico. Conferir os 13 critérios da fonte e links antes de implementar.
2. FT-007 (técnica). Reusar a política instalada e o executor confiável. Negar por omissão, combinar limites e rever antes de gravar. Ensaiar perfis, revogação, múltiplas instalações, erros e montagem. Atualizar os guias, preparar e publicar via npm run release os três ZIPs da mesma revisão, sem aceitar nova integração. Confirmar hashes, site, portal e demo com acervo intacto. Registrar resultados e pendências aqui.

EC270040D38ECBB7B8085273C2DAE8A44F0962B53C88AAF4ACAA7FE51E5D1D88 adendo-01.md
C90E0C0073336A92546DFEA59F861113AE0DEB8A0BC6D29C1A26D2231D5B085E issue.md
7C428E7BA846EA11C63D3FA4DBFF5C1DB0523A99D831650DA0DC74CEB4DF71B9 request.md

FT-006 definida. As 13 condições da issue estão cobertas por cadastros §Autorização e configuração, integrações §Identidade, publicação e verificação. Três módulos normativos com acréscimo de 1.141 bytes (cerca de 380 tokens estimados), sem módulo adicional. A centralização evita repetir níveis e regras de precedência. O validador global já acusa RCF_SENTENCA_NAO_MAPEADA em RCF.md:7. Usar a opção mapPath do gerador para os seis vínculos em traceability/FT-007.json sem concluir pendências da FT-004. A solicitação original autoriza a implementação após a norma.
Adendo-02.md (DCA9969A125D7854ECEF8B907B8CCECE73E5C2E2FA0497340CCFC5FE82790DB7) autoriza também CaminusURI/tests para a #4. Commit 93c81f9 cobre habilitação, níveis, identidade, delegação múltipla, limites e pacotes. Validação local de 7 casos, 143 links e 6 vínculos com 20c132b, sincronizados em e5df8ab.

## Aceite de 18/12/2026

- FT-006 e FT-007 validadas para a [v0.2.2](https://github.com/CaminusURI/Caminus/releases/tag/v0.2.2), tag e revisão c8b493fa962e221c42cd9c877f16472ac0aeecc6. Base v0.2.1. Os comandos npm run release -- preparar e publicar reconstruíram os três ZIPs da mesma revisão. Conferidos latest, tag, inventário e SHA-256 de cada anexo com as notas.
- A [suíte de distribuição](https://github.com/CaminusURI/tests/actions/runs/50358854256) passou nos 183 testes. Dois ensaios adicionais cobrem a CLI extraída com respostas simuladas da API GitHub, troca de identidade e revogação durante a gravação de Issues e lotes. A leitura do histórico continua válida após a revogação. A [suíte ampliada](https://github.com/CaminusURI/tests/actions/runs/50359729293) passou nos 185 testes da revisão publicada, sem falhas nem omissões.
- [Portal](https://github.com/CaminusURI/institucional/actions/runs/50359289597) publicado a partir do ZIP documental. Conferidos a apresentação e o [guia](https://caminus.jcem.pro/docs/v0.2.2/uso/instalacao.html#permissões-de-gestão).
- [Demo](https://github.com/CaminusURI/demo/actions/runs/50359341941) publicada na revisão 6e997e0. Os dois objetos do acervo permanecem f16a361ff889352500f8ed8d76eb1ae2db92ac7f e b632e9a785b47fabb4ed475cd02b7134cd6aff44. Conferidos no domínio os dados de git e ~A e a resposta 404 para a política, a CLI e o diário.
- A análise auxiliar de leitura do LocalWorker b967bde8-c703-46c7-aad9-1adc950c344a ficou na fila durante a entrega. Nenhuma conclusão foi atribuída a ela. Continuação das FTs 001 a 005 suspensa pelo pedido. O arquivo prévio do Astro foi preservado em stash local, objeto c2993c65c07bddc8c7cc61bdb3e62787f39d430e.

## Revisão do despacho em 18/12/2026

O job de leitura terminou sem erro de infraestrutura. Q8S registrado em revisão 1 com nota 1/10. O runtime não comprovou leituras, comandos ou commits. O relatório confundiu o upstream da governança com o remoto do produto. A árvore limpa em main, sincronizada com origin/main, confere com o registro determinístico. A análise não sustentou o aceite.

Conferência independente na raiz CaminusURI/Caminus e na tag v0.2.2, com as entradas de gestão já presentes na v0.2.1. Os caminhos de fonte abaixo partem de `_i.caminus/`.

- Issues passam por solicitar e verificarAcesso em `gestao/cli.ts` e por exigirIssue em `gestao/operacoes.ts`. A gravação reconfirma identidade, acesso e política sob trava.
- CMS/SSG passam por lerPolitica em `gestao/canal-github.ts` e por delegar em `gestao/aplicar-lote.ts`. O núcleo verifica cada operação em `nucleo/plano.ts` e `nucleo/autoridade.ts`. A persistência exige a segunda prova.
- O empacotador `build/montar-produto.ts` entrega a CLI e a política em `_i.actions/`. Os dois testes de identidade e revogação foram repetidos com sucesso. Reconfirmados os três digests, os 185 testes na revisão c8b493f, o guia, o site e o isolamento da demo. Nenhuma mudança no produto ou nova publicação foi necessária.
