# Record management

[Português (Brasil)](../../operacao/cadastros.md) · **English (US)** · [Español](../../es/operacao/cadastros.md)

## Channels and state

This module's GitHub account, Issue, requester permission and change policy requirements govern native channels. In [delegated management](integracoes.md) the enabled installation owns the records and supplies operation evidence. The institutional contract replaces only Issue-specific identity, event, policy and response requirements for these records. Inventory, issuance authority, transaction, integrity, ref protection and publication confirmation remain common. No integration may modify maintainers' manual entries or Issue records. An Issue cannot change or remove an institutional record.

Only maintainers can create, change or remove [manual directory and JSON entries](../arquitetura/rotas.md), always via a commit identified as a maintainer's. An Issue, third-party commit or approval alone of a third-party PR cannot authorize manual mutation. Creation requires a code and destination. Changes preserve the code and update its URL. Removal deletes the code's JSON while preserving subdirectories with other entries. The build MUST apply the same route, [data and uniqueness](../arquitetura/dados.md) checks as the automated channel.

GitHub Issues is an optional distributed database channel. Automation creates codes under the [allocation policy](../arquitetura/rotas.md#initial-code-profile) and changes only database records. When administrative lookup finds a manual entry, the response points to editing through Git. Reverse lookup, collision detection and integrity cover both modes.

### Roots with existing records

By default Git registration uses the [literal canonical URL](../arquitetura/dados.md#manual-entry-file) in the directory JSON. When optional encoding is enabled management must decode it before comparing the destination with other records. Distinguish nonexistent paths, reserved directories without records, valid entries and invalid files during administrative checks. Record the cause and revision examined. Name reservation is independent of proven authorship and alone cannot authorize navigation.

In this project the **existing collection** consists of manual directories already created at the root and their nested directories. Distinguish directory existence, presence of an interpretable record and proof of authorship for integration. Include actual root directory names in collision checks even without a record file or proven authorship. Completely empty directories create no persistent record or reservation. A directory with tracked children and no JSON of its own reserves its path while in the tree. Include any database records in the global check. Manual directory discovery requires no database issuance history and does not prove the counter issued its name.

Management MUST accept configured roots both new and empty and already populated with content recognized by [Routes](../arquitetura/rotas.md) and [Data](../arquitetura/dados.md). Before integration or issuance it MUST determine coverage of both modes at the same configuration and data revision. Distinguish valid records, intermediate directories, unrelated content, conflicting or invalid entries and unexamined portions. An inaccessible or partially examined root MUST NOT be treated as empty. A URI's public base identifies resolution paths. Its mere existence provides no remote enumeration contract.

Discovery MUST preserve found content. Inconsistencies in code, destination, path, version or required provenance MUST be identified before accepting affected integration. Never infer ownership, overwrite one copy to resolve duplication or automatically interpret disappearance as authorized deletion. Rechecking a revision MUST yield the same logical inventory without issuing codes or reapplying operations. If the collection changes, revalidate the current revision under the transaction contract below. Discovery is administrative and adds no resolver queries.

### Administrative issuance state

For each applicable revision and profile, management MUST correlate configuration, issuance counter, reservations, active codes, evidence of earlier issuance or removal, ownership, operations and acceptance and publication revisions. This information must explain which code can be issued next or why issuance is blocked. Management decides its physical format. The [public representation](../arquitetura/dados.md) contains only resolution data specified by its version.

When skipping a candidate occupied at the root, record the value and reason for the gap in the revision confirming sequence advancement. Distinguish skipped values from codes issued and later removed. If the obstacle disappears the monotonic counter never moves back to fill the gap. A rerun never advances it twice. If no eligible value remains through the limit, report exhaustion without wrapping to zero.

Issue only values eligible under profile policy, grammar and reservations with sufficient integrity and history to rule out collision and reassignment. A value missing from the active set may have been removed, reserved or simply outside read coverage. Authorized removal ends the active binding. In the reference sequential profile it preserves issued identity and counter monotonicity. The largest still-active value alone cannot recover a lost counter. Apply the transaction and replay protection below to issuance state changes too.

## Identity and authorship

When integrating existing records correlate covered root and revision, namespace, code, canonical destination, profile version, creation event and current state. For each relevant change identify operation, revision, actor and verifiable time evidence. In the database associate issuance with the accepted Issue. For manual entries link it to the proven creation commit. Distinguish proven, inferred and unknown authorship in diagnostics. The latter two keep operations requiring proven ownership pending.

GitHub alone governs repository identity and permissions. The project MUST only identify the account, record its association with the short code and consult that association to apply registration rules. Never implement independent user registration, editing, authentication or monitoring or maintain credentials, profiles or local lists of authorized users.

- The workflow MUST identify who opened the accepted Issue by the numeric account ID GitHub supplies in `issue.user.id`. Check repository and Issue identity in the trusted Actions event, confirming current revision and authorship via the authenticated API when needed. To authorize each request, separately identify the account responsible for the action or revision actually applied through the authenticated event or API. Issue authorship, edit or comment authorship and the workflow rerunner's account are distinct evidence. Material edits require an authorized author or authenticated revision confirmation. Login changes and reruns do not transfer ownership. [GitHub Actions contexts](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#github-context) · [GitHub events](https://docs.github.com/en/webhooks/webhook-events-and-payloads#issues) · [Issues API](https://docs.github.com/en/rest/issues/issues#get-an-issue)
- Store the creating GitHub account's stable, nonsensitive numeric ID without loss of precision alongside each canonical code in administrative metadata in the same versioned state as the record. For database entries also store the repository, number and ID of the accepted creation Issue. Only its opener owns the record even if someone else clarified or processed the request. For manual entries store the maintainer ID verified in the creation commit as provenance. Every manual mutation still requires maintainer authorization by commit.
- Compare authorship by this ID. Names, IDs, emails or roles stated in Issue titles, bodies or comments never prove identity or permission. Keep creation pending if the required author ID cannot be verified. [GitHub accounts API](https://docs.github.com/en/rest/users/users#get-a-user-using-their-id)

## Flexible, deterministic input

The Issue template offers fields and plain-language examples. Automation must accept the same information as free text in variable order. Read the title and body of the event or API-confirmed revision as data. These Portuguese requests illustrate the three operations.

- Shorten a URL — “Encurte https://example.org/guia.”
- Change a destination — “Troque o destino do código `~7k` para https://example.org/guia-novo.”
- Remove a code — “Remova o código `~7k`.” The current destination can also explicitly select the code through reverse lookup.

Keep a versioned vocabulary of operations and field labels, including synonyms and unaccented forms of command words. The parser MUST identify a single affirmative intent and associate each value with its field while preserving URL and code text. Limit spelling correction to command vocabulary with one match within the parser's fixed threshold and structure confirming the same intent. Never autocorrect values or infer a mutation from a quotation, negation or example.

| Intent | Required data |
| --- | --- |
| Create | One destination. The initial profile issues the code automatically. |
| Change destination | One unambiguous selector (code or current destination identified as such) and the new destination. |
| Remove | One unambiguous selector. A selector URL must be identified as the current destination. |

Accept punctuation, Markdown and wording variations when value boundaries are clear. A URL with punctuation potentially belonging to the destination requires clear delimiters or clarification. Never modify data for a negated or multiple operation, ambiguous selector, missing value, conflicting values or out-of-policy request. Identify the uncertain field and ask for a specific correction. By default resume through an authorized requester's Issue edit or a new authenticated request. Treat comments as data only. They become commands only with explicit validation of the flow and comment author's identity.

## Authorization and configuration

Maintainers are exclusively collaborators to whom GitHub grants effective write permission for commits, merges and pushes on the repository under the applicable ref and route. Verify account ID and effective write access through the authenticated API. Effective `write` permission qualifies even through team or custom role assignment. Apply branch protections and other current GitHub rules for the operation. A PR-required branch must follow the authorized merge route. Role names, association labels and workflow credential permissions cannot replace checking collaborator authorization. The project keeps no maintainer list and does not replicate GitHub permissions. [Effective collaborator permissions](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user) · [Branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

The installation MUST supply `_i.actions/politica.json` on the management branch with both channels disabled. Only manual entry is available. Require explicit administrative editing even during migration. Missing, outdated, ambiguous or invalid policy does not authorize automation. Validate in the trusted runner and revalidate before writing. Disabling a channel preserves choices, history and links. The next run uses current policy without reinstalling. [94a8616]

For each action `criar`, `alterar` and `remover` the runner MUST require `issues.ativa` and the action level in `issues`. `nenhum` disables it, `autenticado` accepts an authenticated personal account, `colaborador` requires a current relationship confirmed by API even for read access and `proprietario` requires an ID matching the repository's current personal owner. In organizations no individual administrator satisfies the last level. Never treat public access as proof of collaboration. [94a8616]

Creation MUST be confirmed by the Issue opener. Changing or removing also requires ownership or effective write access. Preserve protection against replay and against deleting and registering a code again with a different destination. In the manual channel require a maintainer commit for all three operations regardless of Issue levels. [94a8616]

To delegate, the runner MUST require `integracoes.ativa`, the action in `integracoes.permissoes`, the active installation in `integracoes.instalacoes` by authenticated ID and the action in its `permissoes`. Only boolean `true` grants each condition. Intersect these permissions with those explicitly granted by the source binding. An action omitted, revoked or forbidden at any layer disqualifies the entire dependent batch. The [institutional source](integracoes.md) restricts management to its own records. [94a8616]

In manual mode GitHub evidence MUST link the authenticated maintainer account to the exact commit applying the data change on the publishing branch. This includes patches applied by maintainers through new commits of their own. Locally set Git author metadata and PR approval alone are insufficient. Without proof of identity and permission preserve the published state and leave any related Issue open.

## Transactions, concurrency and recovery

1. Identify the operation by repository, Issue and confirmed request revision. Store an idempotency key and the observed record revision when applicable. Recheck revision, policy, authorization, uniqueness and preconditions against the current revision before writing. Rerunning a confirmed operation resumes tracking without generating another code or reapplying data.
2. Prepare one versioned state with data changes, ownership and operation metadata and any persisted index. Validate the complete database. Write to the authorized branch comparing the expected revision and preserving history. On concurrent changes load the new revision and revalidate. If the same record or precondition was affected, require confirmation of the revised operation. If the branch requires a PR confirm the change in the approved, validated merge commit.
3. Serialize automated writers by repository independently of event order. Manual updates must pass the same integrity check before entering the published branch. The event queue may cancel or drop runs. Retain open Issues as recoverable input and reconcile pending requests through an authorized internal flow. Respect branch protection and regenerate indexes from data when necessary. [GitHub Actions concurrency](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#concurrency)
4. Record repository acceptance and initiate publication under the [delivery specification](publicacao.md). Close the Issue only after confirming on Pages the corresponding published revision or a successor preserving the intended state, checking the expected code response including absence after removal. On deployment failure resume publication from the accepted state without reapplying the change. If a later operation superseded the result before confirmation, report this and keep the Issue open for reconciliation.
5. Reply in the Issue with result, code or failure stage and next action. Error messages must identify the data or stage without logging credentials, unnecessary full URLs or sensitive content. Include a verifiable identity and operation ID in replies so the reconciler can update notices and finalize exactly once. Ambiguity, blockers, errors or publication failure leave the Issue open.

## Trust boundaries

The workflow MUST read scripts and settings from a trusted revision and treat Issue text, labels, destinations and external metadata as untrusted input. Never interpolate them unescaped into code, shell scripts, unvalidated paths, workflow expressions or generated Markdown. Never fetch destinations for validation. Separate validation, writing, response and deployment into jobs with least privilege per responsibility. Use reviewed dependencies and Actions, repository-scoped credentials and a flow that fails closed if the token cannot prove required authorization. Automation write access cannot replace requester permissions.
