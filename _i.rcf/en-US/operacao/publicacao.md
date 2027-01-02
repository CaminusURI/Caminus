# Build, publishing, and documentation

[Português (Brasil)](../../operacao/publicacao.md) · **English (US)** · [Español](../../es/operacao/publicacao.md)

## Project structure

The structure below defines boundaries. Source and artifact names guide implementation subject to fixed entry points, [public paths](../arquitetura/rotas.md) and directories required by GitHub.

| Repository | Authority and outputs |
| --- | --- |
| [CaminusURI/Caminus](https://github.com/CaminusURI/Caminus) | TypeScript and SCSS product, editable `404.model.html` and `noscript.html` sources, compilers, profiles, installable management tools, guides and RCF. Delivers product and documentation ZIPs from one revision. |
| [CaminusURI/institucional](https://github.com/CaminusURI/institucional) | Serves `caminus.jcem.pro`. The institutional page MUST have one **Documentation** entry to the technical and user guide portal. A single download button MUST open the [official releases page](https://github.com/CaminusURI/Caminus/releases). GitHub owns the catalog, release history and stable version highlight. The portal offers an accessible selector of up to ten distinct documentation versions, counting `main` when used as fallback. |
| [CaminusURI/demo](https://github.com/CaminusURI/demo) | Owns the persistent demo collection and publishes codes from the root of `d.caminus.jcem.pro`. Gets the product from the release and the profile and builders from its revision. |
| [CaminusURI/tests](https://github.com/CaminusURI/tests) | Owns the suite, fixtures, trials and verification workflows. Tests an identified upstream revision and publishes results at `t.caminus.jcem.pro`. |

The main repository MUST keep implementation under `_i.caminus/`, specifications under `_i.rcf/`, canonical guides in `_i.caminus/docs/` and fixed checkout entries authorized by structure configuration. The Issue template, initial policy and installation workflow stay in `_i.caminus/gestao/distribuicao/` until packaging. Product, packages and namespaces MUST remain independent of actual records, institutional assets and test infrastructure.

Demo versioned sources are `_i.acervo/manual/` and `_i.acervo/banco/registros.json`. In a release installation each manual directory occupies its code path from the publication root and the installed repository owns the administrative journal. Build and resolver must use the same canonicalization, grammar, uniqueness and partitioning rules from the selected revision.

The database is a distinct logical unit with two data sources and one management channel. The build supplies only the public projection to the redirector. Identity, authorization, history and allocation stay in management. Central configuration supplies the build with the same revision of paths, profiles and dictionaries used in validation. Embed the required browser projection in the redirector. The extracted product has no runtime dependency on site pages, management services, documentation sources or build tools.

Markdown files in `_i.caminus/docs/`, `_i.rcf/` and `RCF.md` are canonical editorial sources. Each new release MUST include the documentation ZIP from the same revision as the product. The portal MUST default to the documentation packaged with the current stable release. When this package is absent it MUST generate technical and user guides from one SHA of `main`, display that SHA and label documentation **in development** without attributing a tag. If an existing package is invalid or sources are insufficient to generate current documentation, publication MUST explicitly fail and preserve the last valid deployment.

When a historical version contains only one guide type, the portal MUST identify the missing type and explicitly offer its current documentation. Exclude versions without documentation from the selector. The portal MUST render each version from its own sources, escape input and check links and anchors. The institutional repository owns interface and navigation components.

## Centralized configuration

Maintain a versioned, schema-validated source of truth in `_i.caminus/config/`. All namespaces, alphabets, character sets and canonical internal paths MUST be customizable at a single configuration point. Changing a supported value requires only editing that configuration and running the relevant build or migration. Code, workflows and RCF apply general rules. Values shown in the RCF describe the reference profile and serve as examples.

| Area | Configurable values |
| --- | --- |
| Deployment and namespaces | Deployment base, aliases, mode and version prefixes, reservations and optional site mounting. Production configuration must mount codes at the domain's `/` with direct physical mapping for manual mode. |
| Characters and profiles | Character sets and positions per mode, ordered digit alphabet, bucket representation sets, case sensitivity, normalization, size and depth limits, versions, allocation and partition parameters. |
| Canonical internal paths | Source and publication path roots and templates, data filenames and extensions, metadata and administrative index paths, build inputs and artifact destinations. |
| Operations | Budgets, publishing ref, Issue vocabulary and [management policy](cadastros.md#authorization-and-configuration) initially restricted to the manual channel. Query GitHub directly for permissions and ref protection. |

Platform-required entry names such as `404.html` in the GitHub Pages artifact and `.github/workflows/` in the repository are external contracts. Internal source paths and artifact assembly for those entry points remain configurable.

Management, build, validation and guide generation read the same configuration revision through the same schema. Embed only the public projection the resolver needs. Never duplicate configurable route values as independent constants or fallbacks. Reject missing, invalid or incompatible configuration before registration or publication, including ambiguous profiles, path collisions and incompatibility with issued codes. Apply [layout and profile compatibility](../arquitetura/rotas.md#shard-derivation-and-scaling) when changes affect published data or URLs. Store secrets only in GitHub's dedicated mechanisms.

## Reproducible build

Use Node.js 24 or later, TypeScript, SCSS and HTML as sources and JavaScript/HTML in the browser. Pin Node and dependencies in CI and maintain a lockfile. Target the annual ECMAScript edition three years before the configured reference year, for example ES2023 for 2026. Update explicitly and rerun the compatibility matrix. Syntax targets do not guarantee browser API availability. Check resolver APIs in supported browsers and document support requirements. [Node.js release cycle](https://nodejs.org/en/about/previous-releases) · [esbuild syntax target](https://esbuild.github.io/api/#target)

Manual command `npm run build` MUST generate and validate the product including `404.html`. Prepare ZIPs from a clean checkout of the selected SHA. Each consumer owns its site build and deployment. Start with small compilation, packaging and minification tools. Vite is justified if asset integration and local development simplify the build without external dependencies in the final bundle. Jekyll may help with documentation if explicitly run in Actions. Pages assembly for the demo must preserve configured data roots even when tool filters match their names.

Compile and minify HTML, CSS and JavaScript compatibly with the [resolver](../arquitetura/resolvedor.md). The pipeline MUST validate syntax, HTML structure, 404 marker continuity, isolation of the `noscript` fragment, size and absence of external resources. Use context-appropriate escaping for sequences that could close inline tags. Product build inputs include sources, fragments, assets, scripts, settings, workflows and relevant dependencies. Demo assembly also reads versioned collection sources in its repository. The test repository suite and local command must use the same product builders and record the examined revision. The result MUST identify the revision and be rebuilt in a clean directory without reusing outputs from another commit.

### Required operational entry points in the first version

`dev-live` must preview the working revision locally with the same product configuration, manual URI, 404 and data lookup in both modes. Acceptance requires opening routes and observing responses. Exit zero or `DEV_LIVE_NAO_APLICAVEL` alone is insufficient.

Preparing and publishing main repository releases must be separate local operations, authenticated when interacting with GitHub. The repository serving an installation's or consumer's files owns the Pages publication workflow. Maintainers can start and monitor runs through the authenticated CLI. Record the run, artifact SHA and host confirmation. A dispatch ID alone confirms only request forwarding.

## Releases by integration

Starting from the last confirmed stable version, Caminus MUST follow [SemVer 2.0.0](https://semver.org/) for its public API, including formats, routes and integrations. Use `MAJOR.MINOR.PATCH` and tag `vX.Y.Z` without leading zeros. Even in the zero series, a breaking change increments the first component, a compatible feature the second and a compatible fix the third. Apply the highest impact once and reset all components to its right. [PENDENTE-CODIGO]

Each new integration meeting the [conformance criteria](integracoes.md#conformance) MUST get its own feature release. Retain accepted packages and include the new integration and both required ZIPs from the same revision. Exclude adapters under development. Intermediate commits, trials and retries do not increment versions. [PENDENTE-CODIGO]

Each release MUST be accompanied by publication of the product website and documentation portal. Confirm access on the institutional domain to the release and current documentation from its ZIP. Record version, revision and outcome of each publication. If the release is public and a publication fails, resume the pending step for that version, preserving the tag and published artifacts. [PENDENTE-CODIGO]

An explicitly authorized security patch without a new integration MUST increment only the final component, retain the exact published integrations and describe the fix and migration in the notes. Version v0.2.2 applies issue #4 to v0.2.1. [94a8616]

Final acceptance has no reserved number and MUST require all in-scope Issues and integrations to be implemented, working and tested after the last individual release. Revalidate native operation, integration compatibility, packages, site and portal. [PENDENTE-CODIGO]

## Artifacts and Pages publication

The two mandatory ZIPs remain independent. Each delivered [integration](integracoes.md) MUST have an additional distribution identified by platform and version with inventory and digest verified at the same revision. Group only after proving coexistence, installation and import through target mechanisms without cross-activation or file or dependency conflicts. Document reasons for grouping or isolation. The native product excludes adapters, credentials, collections, portal and CMS dependencies. The portal must distinguish capabilities available per version from goals awaiting acceptance.

The installable package MUST work in an external repository and contain exactly the following files.

| Installed path | Purpose |
| --- | --- |
| `404.html` and `index.html` | Self-contained resolver and minimal static domain entry point. |
| `.github/workflows/caminus.yml` and `.github/ISSUE_TEMPLATE/caminus.md` | Installation workflow and link request form for Issues. |
| `_i.actions/caminus.mjs` and `_i.actions/politica.json` | Node.js 24 management executable with bundled application dependencies and initial installation policy. |

The packager MUST generate `caminus-X.Y.Z.zip` from the explicit list above, convert management TypeScript into a standalone executable and require no demo collection. The second archive `caminus-docs-X.Y.Z.zip` MUST contain `VERSION` with the package version, `README.md`, `LICENSE.md`, `RCF.md` and the Markdown trees of `_i.rcf/` and `_i.caminus/docs/` at the same SHA. Preserve exact membership of both. Verify SHA-256 hashes, install the extracted product outside the checkout and check isolated documentation assembly before accepting delivery. The local release process must rebuild packages from the authorized revision, compare them with prepared files and verify their GitHub digests before making the draft public. Preserve historical tags and distribution files.

Pages assembly MUST include only HTML files and the projection of that installation's entries with manual directories at code paths and shards under the configured public root. The workflow, CLI, policy and administrative metadata belong to the management repository and MUST stay outside the public tree. Preserve each manual entry's chosen format and check top-level occupancy during the build. The institutional portal has its own domain, assets and index. Demo codes start at root without an artificial prefix. Deployment to another host must preserve route mapping, same-origin data and compatible 404 service.

Pages MUST use GitHub Actions as its source. The workflow generates and checks an allowlisted public tree, uploads the artifact and publishes through Pages deployment. Use `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages` or equivalent Pages interfaces at controlled revisions. Never upload the checkout root. The institutional site can include the license and public links without exposing sources, prototypes, tools, management metadata or reverse indexes. Inspect the tar to prove all configured roots and required hidden files are present. Configure any custom domain in Pages. [Workflow publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Publishing source and domain](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Use protected deployment environment `github-pages` with publication restricted to the authorized branch. Grant `pages: write` and `id-token: write` only to the deployment job. PRs can validate product and collisions with read access and no deployment permission. Match published artifact to approved repository revision. Serialize deployments. If a revision becomes obsolete before publication, rebuild the current revision in a new authorized run. Reconcile the latest accepted revision with the published one to recover from delays, cancellations or failures.

A change accepted by Issue automation must trigger the same pipeline. Commits using `GITHUB_TOKEN` do not automatically start a new `push`-triggered workflow. Explicitly trigger `workflow_dispatch` with minimal credentials and expected revision validated at destination, or invoke the reusable build/deployment within the same authorized workflow. Respect branch protection and retain revision traceability. A recovery workflow must be able to resubmit the revision without reapplying URL operations. [Events triggered with GITHUB_TOKEN](https://docs.github.com/en/actions/concepts/security/github_token#when-github_token-triggers-workflow-runs)

## Product documentation

- Technical documentation covers architecture, structure, data, algorithms, canonicalization, configuration, interfaces, scripts, workflows, build and maintenance. Use JSDoc/TypeDoc for public TypeScript entry points and critical rules, documenting parameters, results, errors and invariants as applicable.
- User documentation explains in accessible language how to open short URLs, create and look up records and submit change or removal requests. Explain who can act in each mode, how management options affect requests and what to do on failure. Reverse lookup must point to the administrative tool or data review through the authorized channel and never require the resolver to automatically download the index.
- The main `README.md` must summarize purpose, operation, requirements, essential instructions, license and authorship by **JeanCarloEM**. Link to the user guide, technical reference, RCF and its specifications, license, repository and releases. Include version, tests and build only with current verifiable indicators, using badges when informative. [Author](https://www.jeancarloem.com) · [Repository](https://github.com/CaminusURI/Caminus) · [Releases](https://github.com/CaminusURI/Caminus/releases) · [License](../../../LICENSE.md)
- The public page presents the product, specifications and guides in a responsive, keyboard-navigable layout. Generate documentation from canonical Markdown at build time, checking references and escaping rendered content. The institutional repository publishes its own artifact through Actions with links to author, repository, license, releases, demo and test reports.

The portal header MUST present one **Version** selector shared by technical and user guides with an accessible label, visible selection and keyboard operation on large and small screens. Sort versions newest first by product versioning convention or official chronology. Group identical documentation into one option preserving association with each release. Apply the ten-option limit including `main` fallback before transpilation and publication. Identify current, historical and development versions. Offer direct access to the current version from historical versions. On switching, open the equivalent page or section when available. Otherwise open the selected version's home page.

Portal acceptance MUST exercise 0, 1, 10 and more than 10 available documentation versions, check desktop and mobile navigation and prove excess versions were neither generated nor published. With ten versions record build time, published bytes and measured load time with test conditions.

The institutional page MUST display only mobile captures of the actual running `404.html`, one labeled demonstration per implemented state. Include animated processing, missing code, error and all other observed product states. Check each capture against its state before publishing.

### README and RCF languages

Brazilian Portuguese (pt-BR) remains the primary language and authoritative reference in case of discrepancies. Only the product README and full RCF (index, modules and planning) MUST be available in pt-BR, US English (en-US) and Spanish (es). This rule MUST NOT extend to governance, guides, license or product interface. GitHub and Pages entry points MUST open in en-US when no language is selected. Each document MUST start with direct, keyboard-accessible links to the same document in all three languages at the same revision. Links between these documents MUST preserve the language and reach the corresponding section. [7167e0e]

Every addition, change or removal MUST be reflected in all three languages in the same revision. Editorial review MUST verify meaning, normative force, conditions, exceptions, examples and consistency between README and RCF. Build and documentation ZIP checks MUST block publication for missing, outdated or orphaned translations, incompatible structure, mismatched technical literals or broken internal references. The ZIP MUST include all three versions without modifying historical packages. [7167e0e]

When updating these documents on Pages requires a new stable ZIP, the documentation release MUST increment only the last version component and preserve the product and published integrations. All three languages MUST pass `npm run verificar:idiomas`. After joint review, `npm run verificar:idiomas -- --registrar` records editorial acceptance. Build and publication MUST NOT renew acceptance automatically. [7167e0e]
