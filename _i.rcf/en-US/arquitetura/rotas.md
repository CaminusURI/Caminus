# Routes and partitioning

[Português (Brasil)](../../arquitetura/rotas.md) · **English (US)** · [Español](../../es/arquitetura/rotas.md)

## Public base and short path

Each build MUST embed the absolute public pathname base, publication aliases and projection of public profiles and paths from [centralized configuration](../operacao/publicacao.md#centralized-configuration). In the Caminus deployment codes start at `/` on the domain. A subpath mount such as `/to.jcem/` can exercise configuration in tests but does not satisfy the product's required public mapping. Never infer the repository segment, data origin or mode by probing or by searching relative to the error page.

1. Read only `location.pathname` and compare the complete base at a segment boundary. Exclude the base root, host entry points, paths outside the base and internal resources from resolution. Incoming query and fragment neither identify codes nor carry over to the destination.
2. Split at literal slashes and retain the presence of a single trailing slash until mode classification. A trailing slash unambiguously identifies a manual directory. Remove it only to obtain the directory's canonical code. Reject empty internal segments, repeated trailing slashes, any `%` in the short path and characters outside the grammar. This prevents escaped dots, slashes or backslashes from being reinterpreted as parts of a code.
3. Select mode and version by local rule before normalizing segments and building the data path. For manual directory `guia`, both `/guia` and `/guia/` identify the same entry, destination and file. An explicit slash prohibits trying the database even if the directory file is missing. In the reference profile `/~BA` belongs to the database and `/~BA/` fails manual grammar before GET. Generator, resolver and administrator use the same validator and equivalences. Browser validation starts with the exposed path, which may have lost dot segments. Never register such spellings or promise that scripts can recover the original request bytes.

Characters `.` and `\` are forbidden in all code segments. Literal `/` separates manual segments exclusively. A distributed database record has one segment. The active profile MUST explicitly define case handling, aliases, prefixes, length and depth limits and alphabet for each mode.

## Modes and public tree

| Mode | Data path |
| --- | --- |
| Manual | Every canonical code segment including the last corresponds to a real directory at the same position from the public root. A directory may have subdirectories and, as its only record file, the globally named JSON file. The directory reserves its path even with children alone. Registration requires the expected JSON with a valid record for that directory. An invalid file is an integrity error. |
| Distributed database | Configured root, layout identifier and path template. Each shard can hold multiple codes. A code resolves directly to one shard even if it does not exist yet. |

With the global name `data.json`, short URI `/guia` leads to file `/guia/data.json` and `/guia/inicio` leads to `/guia/inicio/data.json`. The filename never forms part of the code. Published manual directories may contain only the data file and permitted subdirectories. Never install `index.html` or anything equivalent that serves content automatically when opening the directory. The institutional index at the site root is a separate entry.

The reference profile uses disjoint grammars even for one segment. `guia` identifies a manual directory and `~BA` identifies the database. Internal slashes distinguish only nested manual paths. Publication reserves the **first** position for internal database and documentation namespaces and protects every code URI against incompatible occupancy. The actual directory corresponding to the manual code itself is required. The host must serve the project 404 for the accepted manual route. Validate spellings with and without a trailing slash on the deployment host.

Apply configured reservations before classifying the code, considering host case and encoding equivalences. Reference configuration reserves first segments beginning with literal prefix `_i.` for internal paths such as `_i.s` and `_i.docs`. The resolver performs no data lookup for reserved paths.

The prefix's literal dot guarantees separation even if the alphabet includes underscores. Distributed code `~D_` and manual directory `meu_guia/parte_2` retain their spelling. Reject alphabets allowing dots and internal roots without the reservation. The visible form `_i.s` lets Pages include shards in the artifact under default hidden-file filtering.

The checkout keeps product sources under `_i.caminus/` and specifications under `_i.rcf/`. Tool entries and individual files allowed at root appear in `_i.caminus/config/estrutura.json`. Build and continuous integration check the physical root. In public staging every manual file must match the exact registered route and every shard the calculated path for a database code. Traverse all directories and reject unexpected files, subdirectories, links or spellings even in reserved roots. Reserving a name never authorizes publication of a checkout copy.

Every actual public root directory, including those containing only children, excludes same-name candidates from automatic issuance. For root files a **direct name collision** requires the full name to be dotless and equivalent to a valid code. `guia.html` does not reserve code `guia` by its basename. A dotless file such as `~BA` blocks issuance of `~BA`. A dotted file may interfere for another reason, such as automatic serving of `guia/index.html` by the host. Validate this behavior separately.

A completely empty manual directory has no persistent project value. Check its name for collisions while it physically exists in the examined tree. If it disappears on checkout, create no marker, administrative reservation or artificial directory to restore it. Intermediate directories with retained children remain present and reserved. In the database area create each directory with the first required data file. Omit empty structures.

The issuer MUST skip occupied values, record each value and reason for the gap and continue until the next eligible value or exhaustion. Revalidate reservations at the integration revision and compare the final generated tree before deployment. If a later directory or file takes an issued code's URI, block the conflicting revision, report the responsible path and preserve the last valid publication. Missing root coverage blocks dependent issuance.

The build MUST check grammar and equivalences against the entire public tree including roots, `index` pages, aliases, normalized paths, case, encoding and file/directory combinations. It MUST also check portability of source and published trees. Reject Windows reserved device names, trailing dots or spaces, components colliding under case-insensitive comparison and symbolic links in publishable entries. A case-sensitive alphabet requires physical representation preserving distinctions even on case-insensitive systems. The profile MUST allow headroom for filenames and checkout paths on Windows. [Windows naming rules](https://learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file)

## Alphabet and encoding

Each mode's grammar MUST derive from active profile limits and sets. For positional conversion the index in the ordered alphabet defines the digit and alphabet size defines the base. Check digit uniqueness after configured normalization. Canonical form MUST distinguish zero from empty input, prohibit alternate representations of the same number (such as leading zeros) and preserve large integers exactly. The allocator MUST validate every issuance against existing entries and reservations.

| Database candidate | Six-symbol capacity excluding prefix | Consequence |
| --- | ---: | --- |
| Case-insensitive ASCII base 32 excluding visually ambiguous symbols | 1,073,741,824 combinations | Easier to dictate. Document omitted symbols and handling of similar spellings. |
| Case-insensitive alphanumeric base 36 | 2,176,782,336 combinations | Uses all ASCII letters and digits, risking visual confusion between some pairs. |
| Case-sensitive alphanumeric base 62 | 56,800,235,584 combinations | Greater capacity per symbol. Changing case changes the code. |
| Case-sensitive base 64 with additional `-` and `_` | 68,719,476,736 combinations | Uses two URL-safe signs. The underscore remains available in codes. The dot in `_i.` separates internal roots from all sequences of this alphabet. |

These are theoretical combinations of six free positions. In variable-width positional encoding the number of canonical six-digit forms is `(N-1) × N^5` before reservations. Ignoring case reduces 52 letters to 26 symbols. Even adding every unreserved URL character allowed by this RCF (`-`, `_` and `~`) gives only 39 symbols before reservations. Higher bases would require end-to-end validation of additional characters. [Generic URI syntax](https://www.rfc-editor.org/rfc/rfc3986#section-2.3)

### Initial code profile

These values describe the initial reference configuration. The loaded profile determines validation and allocation.

- **Manual.** One to four segments of 1 to 32 characters. Every segment MUST match `[A-Za-z0-9][A-Za-z0-9_-]*`. Lowercase only `A–Z` before comparison, storage and path derivation. Apply tree name reservations even in nested segments. `fulodetal` and `Amendoa/Plus` are valid examples, with `amendoa/plus` the canonical form of the second.
- **Database.** One segment consisting of `~` followed by a base 64 positional identifier. Use `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_` as the digit array in that order. The `~` marker distinguishes the mode and falls outside the numeric alphabet. Any first segment starting with `~` that matches no published grammar is invalid. The format reserves `~~` for future explicit version identification. Use base64url symbol order with positional integer interpretation, no padding and no byte conversion. [Base64url alphabet](https://www.rfc-editor.org/rfc/rfc4648#section-5)
- **Allocation.** The initial counter issues ascending values from zero using an unsigned 64-bit integer and exact arithmetic. In this alphabet `~A` represents zero and `~P__________` is the maximum. With 11 digits the first ranges from `B` through `P`. Derive the representation limit from the configured base and numeric range. Preserve issued code identities and the monotonic counter to prevent reassignment. Issuance and counter advancement belong to the same registration transaction.

## Shard derivation and scaling

The profile MUST specify inputs, algorithm, parameters, path component representation, file extension and test vectors. Build, resolver and registration MUST use the same calculation. Derivation must depend only on canonical code and embedded profile. Never compute depth by probing, load runtime manifests or infer format from a successful GET.

For remainder partitioning compute modulo `M` in base `N` by applying `resto = (resto × N + dígito) mod M` to each digit starting at zero with exact arithmetic. Use only a suffix of `k` digits if `N^k` is a multiple of `M`. The active alphabet supplies base and digit indices. The active layout supplies path template and bucket representation.

| Partitioning | Benefit | Cost and conditions of use |
| --- | --- | --- |
| Literal prefix in blocks of one or two symbols | Easy to locate manually. Two-symbol blocks create up to 1,296 branches in base 36 and 4,096 in base 64. | Common prefixes and sequential IDs can concentrate records. Use only after verifying distribution and physical naming. |
| Sequential identifier modulo a fixed bucket count | Predictable distribution for sequential allocation and direct calculation. | Depends on numeric IDs. Human-selected IDs can concentrate records if the profile allows them. |
| Stable code hash prefix in low fan-out directories | Independent of chosen spelling and spreads similar codes. Physical names can be lowercase even for case-sensitive codes. | Less readable paths. Expect bucket collisions and resolve them by full code in JSON. Measure hashing cost and actual concentration. |

Example estimate with 100,000 uniformly distributed records averaging 120 bytes per JSON record excluding envelope, compression and headers.

| Possible buckets | Mean records per bucket | Mean JSON size per bucket |
| ---: | ---: | ---: |
| 64 | 1,562.50 | 183.1 KiB |
| 256 | 390.63 | 45.8 KiB |
| 1,024 | 97.66 | 11.4 KiB |
| 4,096 | 24.41 | 2.9 KiB |

The mean does not bound the largest shard. Compare with a real or simulated sample stating URL lengths, code distribution, largest shard, P50/P95 bytes per **query**, file count and fan-out. Measure host compression and Git, build, deployment and maintenance costs. As external reference points, GitHub recommends up to 3,000 entries per repository directory. Pages documents a 1 GB published size limit, 10-minute deployment timeout and 100 GB soft monthly bandwidth limit. Recheck these figures at implementation and during operation. [Repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) · [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

The chosen profile MUST define a client body limit, an operational build shard limit and a capacity expansion strategy. Both limits must fit existing valid records. Changes to prefix, alphabet, normalization or path MUST preserve issued code classification and associated destinations. Reject ambiguous combinations during build. For grammar changes configuration can retain previous profiles alongside a disjoint prefix reserved for new codes. For layout-only changes the build can repackage the whole database with the resolver in one artifact if it preserves paths used by older bundles during cache transition. No migration permits another query to discover the version.

### Initial shard profile

For up to 10,000 entries reference layout `p1` uses 256 buckets. Since `64²` is a multiple of 256, only the last two digit indices are needed, using zero for a missing penultimate digit. Compute `bucket = (penultimo × 64 + ultimo) mod 256`. The root is `_i.s` and the result uses two lowercase hexadecimal digits with leading zero preserved. The first identifies the directory and the second the JSON basename. The tree has up to 16 directories of up to 16 files each.

| Code | Bucket | File relative to base |
| --- | --- | --- |
| `~A` | `00` | `_i.s/p1/0/0.json` |
| `~BA` | `40` | `_i.s/p1/4/0.json` |
| `~Qa` | `1a` | `_i.s/p1/1/a.json` |
| `~qa` | `9a` | `_i.s/p1/9/a.json` |
| `~D_` | `ff` | `_i.s/p1/f/f.json` |
| `~EA` | `00` | `_i.s/p1/0/0.json` |

Layout `p1` keeps the envelope. Layout `p1l1` uses the [pair list](dados.md#minimum-shard-format), canonicalization 1 and the fixed `a1` table without the manual tag. In the six vectors above replace only segment `p1` with `p1l1`. Each reader MUST accept only its own layout's body. During transition generate both projections from one revision and verify active pair equality before publishing. A missing or failed response never permits querying the other path.

With 10,000 consecutive allocations each bucket holds 39 or 40 records, about 4.6 KiB per shard assuming 120 bytes per record. Initially limit data files including manual ones to 16 KiB of decoded UTF-8 JSON at build time and 32 KiB when read by the client. Both limits cover all JSON including any envelope and belong in central configuration. Track the largest shard and start evaluating expansion at 75% of the build limit. If data exceeds that limit before expansion, preserve the valid publication and keep the triggering operation pending with a diagnostic.

To grow beyond 100,000, first test expansion to `p2` with `mod 4096` over the same digit pair using three padded hexadecimal digits and path `_i.s/p2/<primeiro>/<segundo>/<terceiro>.json`. At 100,000 allocations this gives about 24 records per bucket under the same assumption without changing public codes. Before activating `p2`, measure limits and validate coexistence of old and new resolvers. Generate both layouts from the same snapshot throughout compatibility and update both with every publication during that period. Each bundle continues querying only its embedded layout. End compatibility only after checking host cache policy and the established window for older bundles. If expansion exceeds the compatibility budget, schedule transition earlier or publish a separate route version for new codes.
