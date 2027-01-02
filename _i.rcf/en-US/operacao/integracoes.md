# Core and optional integrations

[Português (Brasil)](../../operacao/integracoes.md) · **English (US)** · [Español](../../es/operacao/integracoes.md)

## Authority

Each CMS or SSG installation represents **a single institutional identity**. The platform alone manages accounts, permissions, authentication and editorial audits. Caminus MUST NOT request, import or persist individual editorial user identities. Administrative proof of who enabled the integration stays in the management infrastructure.

Installing or detecting a CMS/SSG MUST NOT grant privileges. Apply the [central policy](cadastros.md#authorization-and-configuration) per installation, even when several use the same platform. Validate each source independently. The local binding can only restrict delegation. Integration requires neither Issues nor per-operation confirmation and grants no additional editorial rights. Reconstructing previously accepted events after revocation does not authorize new requests. [94a8616]

The administrator MUST bind a unique, stable, opaque identifier to an authenticated source, publication scope and policy. Check the binding and its validity at the trust boundary before applying the request and again before committing. Identity comes from the authorized runner for the source, never from content. In Actions, separate the editorial build without write access from the trusted management job. The latter checks the source repository by stable ID, protected ref, revision and artifact provenance. Editorial code cannot run in the job with management authority. A platform name, domain, path, standalone identifier or generic write token does not prove delegation.

The core verifies ownership through the stored binding. Reject operations on records from another installation, even on the same platform, or from [native channels](cadastros.md). A matching URL or slug cannot establish a claim. Disabling, revoking, uninstalling or losing access suspends new mutations and preserves records and static resolution. Reinstallation recovers the association only after proving the binding. Changes of version, domain, path or team do not transfer ownership. Without proof, require administrative reconciliation.

## Core interface

The core handles validation, authorization, allocation, association, transactions, persistence and projections. Each adapter translates events, settings and content and presents the results. The first core uses TypeScript compiled to JavaScript. Other languages can invoke it locally without a shell using UTF-8 JSON over standard input and output, or implement the same contract with the same test vectors. The browser requires no adapter.

1. Separate verified context (installation, source revision, expected administrative revision, policy and coverage) from the request. Reject unknown or duplicate keys, incompatible versions, authority fields supplied by content and invalid types before any effect. Keep credentials out of messages, history and public projections.
2. In version 1, identify each entity by the tuple of installation, type and stable source ID. Title, URL, position, path and slug can change. Require a persistent ID where native identity is insufficient. Never guess an association after a rename. A revision cannot declare an entity twice.
3. The request specifies incremental synchronization or inventory, revision, explicit operations and, for additions or changes, the published destination. Each entry declares intent to keep the destination current or remove it. Without customization, use the shared counter. A custom short path, including a taxonomy path, uses the grammar and directory projection of the [route profile](../arquitetura/rotas.md) with recorded institutional ownership. It leaves third-party directories untouched. Admit only entities with real destinations. Reject unsupported capabilities without substituting another path.
4. A URL change preserves the code. Changing the short path itself requires an explicit request and authorization for removal and creation in the same transaction. Prohibit improper reuse and changes disguised as deletion and insertion. Check global uniqueness across both modes and all sources, reservations, loops, [canonicalization and limits](../arquitetura/dados.md). Never fetch destinations during validation.
5. The versioned response identifies the operation, result, code if applicable and publication. Distinguish application, no change, replay, conflict, refusal, invalid input, unavailable capability and failure. Administrative acceptance and confirmed publication are distinct states. Failure yields a diagnostic free of secrets, an error signal to the caller and no false indication of success.

### Version 1 messages

Transmit one object per invocation. This example shows an incremental editorial batch already bound to the source by the runner.

```json
{"versao":1,"operacao":"lote-42","revisao":"r42","modo":"incremental","itens":[{"tipo":"post","id":"art-42","acao":"sincronizar","destino":"https://example.org/blog/inicio/"}]}
```

All five fields are required. `operacao` is the stable batch key within the installation. `revisao` must match the verified source. `modo` accepts `incremental` or `inventario`. Each item requires `tipo`, `id` and `acao`. For `sincronizar`, require `destino`. The optional `caminho` field customizes the route. Omitting it preserves the existing route or requests automatic allocation on creation. For `remover`, omit destination and path and resolve through the association. Identifiers are nonempty strings. Reject duplicate entities in a batch.

Example administrative response after writing and before deployment.

```json
{"versao":1,"operacao":"lote-42","resultado":"aplicado","publicacao":"pendente","itens":[{"tipo":"post","id":"art-42","codigo":"~A"}]}
```

Stable results are `aplicado`, `inalterado`, `repetido`, `conflito`, `recusado`, `invalido`, `indisponivel`, `falha`. Publication states are `pendente`, `confirmada`, `falhou` or `nao_aplicavel`. Return results in input order. On batch error, return an empty list and a stage diagnostic without exposing destinations. If no key can be interpreted, use `null` for the failed operation.

## Short links in site generators

The static resolver, allocation and journal MUST remain independent of shortener domains. Only the shared integration layer reads the optional link configuration. Require a nonempty list of distinct DNS names in `dominios`, a `principal` from that list and `itens` with `tipo`, `id` and canonical `codigo`. Compare domains case-insensitively. Reject invalid settings, duplicate pairs or codes and unauthorized domains before returning a link. [PENDENTE-CODIGO]

Management MUST return the synchronized items from the accepted response in `caminus-links.json`, excluding removals and destinations. Verify deployment before using the installation's map in the next build. Preserve code case and segments. URLs use `https://`, the selected or primary domain and the code from the root, independently of the editorial site. A missing pair yields no link. [PENDENTE-CODIGO]

Jekyll MUST load links at `site:pre_render` and Eleventy during configuration. Both provide `caminus_url` and `caminus_codigo` filters by ID and type, with an optional domain for the URL. Astro provides `linksAstro` before the build and in components. The Node API exposes `url` and `codigo` with the same arguments. Every new integration MUST reuse this layer before rendering and preserve inventory without configuration. [PENDENTE-CODIGO]

## Synchronization and recovery

The core MUST recognize retries by installation, revision and operation identity. Bind the key to the SHA-256 digest of the normalized request in [canonical JSON](https://www.rfc-editor.org/rfc/rfc8785.html) with an explicit version, independent of property order. Use decimal strings for large integers and numeric IDs without rounding, and explicit UTC timestamps. Preserve meaningful list order. Retain historical hashes and their algorithm to verify old retries. The same key with different content creates a conflict. A replay does not advance the counter or restore a superseded revision and can resume pending publication.

Deletion requires authorized intent and a matching revision. A missing item, draft, filter, incomplete configuration, plugin removal or partial build is insufficient. Automatic reconciliation by difference requires a complete verified inventory of the same scope, an explicit deletion-by-difference policy and evidence of deletion at the source. Without proof, preserve the binding and flag it as pending. Reject writes based on incomplete inventories when they compromise integrity.

Apply the [common transaction](cadastros.md#transactions-concurrency-and-recovery) to the entire batch. Revalidate all sources against the same revision and produce one state with bindings, ownership, records, removals, gaps, counter and journal. No partial effects if any entry fails. Serialize all writers per Caminus installation and check the expected revision at write time. On mismatch, reread and revalidate without overwriting concurrent changes. Preserve native data and history. Incompatible writers must reject the new state. Never simulate Issue numbers or GitHub accounts. If deployment fails, retain the last intact publication and retry only delivery of the accepted state.

## Conformance

Keep a core per language and an adapter per platform under distinct internal roots. Apply identical vectors to each implementation, comparing state, canonical pairs, response, rejections and absence of unintended effects. The first integration is Jekyll in Ruby with an Actions build. After writing, inventory only published pages and documents, without duplicating posts listed in collections. Account for the site base and only taxonomies with generated pages. Keep the administrative inventory out of the public artifact. Deliver the shortener through [native publishing](publicacao.md).

Require the same evidence for Hugo, Eleventy, Astro, Zola, Pelican, MkDocs, Docusaurus, VitePress, Hexo, Sphinx, Gatsby, Next.js with static export, Nuxt with static generation and SvelteKit with adapter-static. For each target, verify installation, import, editorial flow, publication, update, uninstall, failure, isolation and native operation without a plugin. Announce platform availability only after these checks.
