# Integração de produção do Caminus

Solicitação de 8 de dezembro de 2026. A [fonte original](../../requests/FT-001/request.md) registra a aprovação visual, o [primeiro adendo](../../requests/FT-001/adendo-01.md) confirma a retomada e o [segundo](../../requests/FT-001/adendo-02.md) determina commit e push a cada evolução. O [RCF](../../../../RCF.md) define os contratos de produto.

| Ordem | Unidade | Evidência para aceitar |
| --- | --- | --- |
| 1 | Canonização compartilhada por gestão e leitor | Vetores independentes para destinos aceitos e rejeitados, estabilidade da serialização e preservação de query e fragmento |
| 2 | Configuração, classificação de rotas e derivação dos shards | Casos manuais, banco, reservas, limites e inteiros de 64 bits a partir do perfil |
| 3 | Dados públicos e compactação | Envelope mínimo, ida e volta exata, descompactação JavaScript limitada, medidas por ocupação |
| 4 | Resolvedor e interfaces aprovadas | Modelo e NOSCRIPT editáveis, bundle inline, uma consulta por tentativa válida, navegação e erros verificados no navegador |
| 5 | Gestão e automação de Issues | Provas de autoria, unicidade, alocação e lacunas, revisão concorrente, idempotência e reconciliação |
| 6 | Build, prévia local, publicação e documentação | Artefatos reproduzíveis e segregados, dev-live e publish, guias e workflows exercitados |
| 7 | Aceite integrado | Conferir a matriz de verificação, distinguir os ensaios locais dos obtidos no host e verificar o SHA entregue |

A supervisão revisa o resultado de cada unidade e registra sua evolução no Git. O hook do Desktop pertence à instalação local. Cada despacho recebe somente os arquivos e permissões da unidade em execução.

### Unidade 1 · primeira tentativa

O LocalWorker deixou `produto/src/destino.ts` com as duas funções pedidas. O estado Git determinístico indicava `?? produto/`. A inspeção confirmou um único arquivo e a ausência da suíte solicitada. A execução terminou em `WORKER_INCOMPLETE` na etapa 17 após 5.715.457 ms. O diagnóstico registrou quatro ações consecutivas sem progresso, incluindo uma tentativa de comando rejeitada. A última listagem repetia informação disponível. Na última compactação, o contexto passou de 22.798 para 22.205 tokens em uma janela de 32.768.

Oito verificações da supervisão produziram três resultados esperados e cinco divergências. O código preservou a serialização dos dois controles positivos e rejeitou credenciais vazias. Aceitou espaço literal e escapes percentuais finais incompletos, rejeitou arroba legítima fora da autoridade e normalizou uma entrada que o leitor deveria rejeitar. Q8S registrado com nota 3/10, revisão 1. A suíte independente ampliada em `testes/destino.test.mjs` tem 49 testes, dos quais 37 passaram e 12 falharam na implementação parcial, em Node 22.21.0. A branch de trabalho preserva essa linha de base até o aceite.

A falha funcional é reproduzível no código do Caminus. A hipótese operacional é que a repetição da inspeção consumiu o restante da tentativa. O diagnóstico não demonstrou indisponibilidade da instalação ou falta de memória. A consulta em modo de leitura à fonte do LocalWorker retornou zero Issues no catálogo acessível e índice de recusas ausente. A retomada restringe a escrita a `produto/src/destino.ts`, com testes já existentes, caminho conhecido e comando de aceite autorizado por ID. A integração com o navegador pertence à unidade 4.
