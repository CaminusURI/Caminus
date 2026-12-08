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
