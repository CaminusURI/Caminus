# Caminus RCF

[Português (Brasil)](_i.rcf/pt-BR/RCF.md) · **English (US)** · [Español](_i.rcf/es/RCF.md)

Caminus is a URL shortener that runs without an application server. GitHub Pages serves static files and the browser resolves the code and opens the destination. The developer chose the official name on December 8, 2026, for its creative association with paths leading to a destination. The [name assessment](_i.rcf/en-US/planejamento.md#assessment-of-caminus) records other uses of the name. The [data specification](_i.rcf/en-US/arquitetura/dados.md) defines manual destination registration and compatibility with previously published envelopes.

Manual entries correspond to actual directories starting at the domain root. By default the directory's JSON file stores the full canonical URL. The [compressed text format](_i.rcf/en-US/arquitetura/dados.md#optional-manual-entry-with-a-compressed-string) is optional and requires explicit activation. A directory with children but no such file reserves the path without authorizing a redirect. A completely empty directory creates no persistent reservation. The distributed database groups records in shards with their own compression. The reference profile distinguishes the modes locally and makes a single data GET per valid route attempt. Serving `404.html` and navigating to the destination are separate operations from this GET. The [resolver specification](_i.rcf/en-US/arquitetura/resolvedor.md#conditional-exception-for-ambiguous-routes) defines when an exceptional profile may be evaluated.

The [CaminusURI/Caminus](https://github.com/CaminusURI/Caminus) repository maintains the product and the canonical sources for the guides and this RCF. Each new release MUST distribute the installation ZIP and documentation ZIP from the same revision. The portal, the demo with its data collection, and the test suite are consumers with their own repositories and deployments. See [distribution boundaries](_i.rcf/en-US/operacao/publicacao.md#project-structure).

## How to read this specification

**MUST**, **MUST NOT**, and **MAY** indicate a requirement, prohibition, and permission respectively. Examples, estimates, and recommendations identified as such are informative. A pending choice takes effect only when the decision becomes part of the relevant specification. A profile that depends on this choice may be tested in isolation with its parameters published as provisional.

The RCF defines the scope and assigns normative authority to the areas below. Each area's specification is the canonical definition of its contract. Configuration, code, tests, guides, and examples must follow it. If specifications conflict, correct the specification before implementing the disputed rule. The prototypes provide evidence of intent and a starting point for regression tests.

| Specification | Canonical contract |
| --- | --- |
| [Routes and partitioning](_i.rcf/en-US/arquitetura/rotas.md) | Short URI, modes, namespaces, code profile, and file derivation. |
| [Data and canonicalization](_i.rcf/en-US/arquitetura/dados.md) | JSON format, destination equivalence, integrity, and reverse lookup. |
| [Resolver](_i.rcf/en-US/arquitetura/resolvedor.md) | HTTP lookup, response validation, navigation, and the `404.html` interface. |
| [Record management](_i.rcf/en-US/operacao/cadastros.md) | GitHub identity and authorization, manual editing, Issue processing, and transactions. |
| [Core and optional integrations](_i.rcf/en-US/operacao/integracoes.md) | Institutional identity, delegated authorization, editorial synchronization, and equivalence across programming languages. |
| [Build, publishing, and documentation](_i.rcf/en-US/operacao/publicacao.md) | [Centralized configuration](_i.rcf/en-US/operacao/publicacao.md#centralized-configuration), project structure, delivery through Actions, and product independence. |
| [Verification and acceptance](_i.rcf/en-US/verificacao.md) | Automated and operational acceptance criteria. |

## Baseline reviewed

The [consolidated plan](_i.rcf/en-US/planejamento.md#pending-decisions) collects open questions and links to the relevant specifications. The description below reflects the initial inventory.

The initial revision contained the three HTML proposals below, an initial README, and the MPL 2.0 license. The new [interface previews and their contract](_i.rcf/en-US/arquitetura/resolvedor.md#languages-and-visual-previews) are for evaluation only.

| Artifact | What informed the specification |
| --- | --- |
| [404.prop1.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop1.html) | Tests positional conversion and directory distribution. The flow reads configuration, code, and hash in three sequential requests. The condition `true \|\| …` forces XHR and reading `location.href` mixes the route with other URL components. The new contract requires embedded configuration, path-based routing, and the full destination in the first response. |
| [404.prop2.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/404.prop2.html) | Tests asynchronous GET and JSON registration. The expression that removes the last segment requests `/data.json` for `/fulodetal` and `/amendoa/data.json` for `/amendoa/plus`. The `/radio` shortcut starts navigation without terminating resolution. A single-URL array does not identify the record and the `new URL` check does not restrict the scheme. The `noscript` combines inline content with external navigation. |
| [NOSCRIPT.prop.html](https://github.com/CaminusURI/Caminus/blob/90824eed6ab5dc25806a62c733f4688bc0836d42/_i.caminus/prototipos/historico/NOSCRIPT.prop.html) | Provides an editable, previewable source with messages in four languages. The build must extract the fragment content and keep the preview wrapper separate. |
