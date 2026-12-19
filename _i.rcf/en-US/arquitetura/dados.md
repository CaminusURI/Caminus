# Data and canonicalization

[Português (Brasil)](../../arquitetura/dados.md) · **English (US)** · [Español](../../es/arquitetura/dados.md)

## Identity and representation

Across both modes, each active canonical code identifies exactly one canonical destination and each active canonical destination has exactly one code. The repository is the source of truth. Global verification MUST cover both modes using code equivalence from [Routes](rotas.md) and destination equivalence from this specification.

For manual entries the file path identifies the code. The new literal format for `amendoa/plus/data.json` is a UTF-8 JSON array with exactly one string containing the full canonical URL. This lets another origin serve the file byte for byte. The installation domain, code, marker and version numbers stay outside this record.

```json
["https://example.org/guia#inicio"]
```

In the published database profile, compact UTF-8 JSON uses the `["to.jcem", versaoDados, versaoCanonizacao, registros]` envelope. Versions are positive integers recognized by the reader, initially 1. The data version determines how to interpret the destination. In version 1 each record is the pair `[codigoCanonico, urlCanonica]` with a literal destination. A shard contains one or more bucket entries sorted by ASCII code without duplicates. Each key is complete and relative to the base, with the database discriminator and no outer slashes. The generator omits empty shards.

The client MUST obtain the full canonical destination from the single data response and embedded profile. A shard MUST group records when that improves utilization within budget. Minimize bytes per query, accounting for shard occupancy and tree cost. A single record is legitimate when distribution requires it. Exclude authorship, user identifiers, history, audits, counters, deletion markers, reverse indexes and administrative settings from the runtime projection.

Management owns the reverse index and [mapping from authorship to code](../operacao/cadastros.md#identity-and-authorship). Reverse lookup MUST apply active canonicalization and return the code by comparing the full canonical URL. Rebuild the index by reading the whole repository or materialize it deterministically. If persisted it MUST be recomputed for verification on every mutation and build. A hash used to locate an entry never replaces exact equality. Treat public data and its history as public even when the reverse index stays off Pages.

In the implemented database profile the generator chooses between compact JSON and the same JSON compressed with level 6 DEFLATE, zlib framing and a 32 KiB window. A generated shard starts with `0x5B` for direct JSON or `0x78` for zlib. The binary reader requires the checksum, the end of a single stream and full body consumption within the configured expansion limit. The shard URL is representation independent. The 404 accepts the binary file served as `application/json` or `application/octet-stream`. To serve it without additional HTTP compression the host sends the stored bytes without `Content-Encoding`.

## Manual entry file

The literal manual profile uses UTF-8 JSON text in both source and publication. Write the full destination. Valid whitespace and line breaks are allowed for ease of editing. This reader rejects aliases, abbreviations and encoded values. Transport compression by the host is transparent to editing. The previously published manual envelope uses the fixed format identifier `to.jcem`, both versions and a single code and destination tuple.

Central configuration defines a single filename outside the code. A directory present in the examined tree occupies its path even without JSON. An intermediate manual directory with retained children keeps its reservation in the revision. A completely empty directory has no entry or reservation to recover once it disappears. Only a valid record for the directory itself authorizes navigation. Reject incompatible or invalid files with a diagnostic and never try another format or resource. While the published reader accepts only the legacy envelope, the installation MUST continue serving compatible data. The 40% target applies to distributed database files.

### Manual entry transition

On manual routes the reader MUST interpret the body of a single GET and distinguish both formats by the structure of the JSON received.

- In the new format require an array of exactly one string. The directory supplies the code. Prefixes `http://` and `https://` identify a literal destination. Prefix `a1:` identifies the [optional representation](#optional-manual-entry-with-a-compressed-string) when enabled. All other prefixes are invalid.
- Require exactly four elements in the legacy manual envelope, namely format marker, literal version, canonicalization version and record list. The published profile uses `["to.jcem",1,1,[[codigo,url]]]`. Require the recognized marker and versions and exactly one tuple of two strings. The stored code MUST match the requested directory's canonical code.

In both cases apply byte and time limits for the attempt, validate the [canonical destination](#destination-canonicalization) and rule out [loops](#prohibited-destinations-and-loops) before navigating. Unknown or invalid forms end the attempt without reinterpreting the body or making another GET.

Update resolver and management readers first. Serve the legacy format while a cached old reader could consume the fixed-path file. Enable writes in the new format only after verifying publishing compatibility with the host's cache policy. Preserve existing entry bytes without automatic conversion of the collection.

For rollback, suspend new-format writes. From the current collection revision prepare and verify a projection readable by the old reader, accounting for entries created, changed or removed during transition. Publish it before reactivating the old reader and account for cached data responses too. Acceptance requires identical active code and destination pairs in both projections.

### Optional manual entry with a compressed string

Manual editing defaults to the full canonical URL. The maintainer MAY enable the text representation with aliases and select it for a record. Generate it only if the complete UTF-8 JSON array including the tag is smaller in bytes than the equivalent literal array, both serialized without spaces. Enabling the option preserves existing files.

In the example `["a1:0example!fguia#inicio"]` must expand exactly to `https://example.org/guia#inicio`.

Tag `a1:` fixes canonicalization 1 and the reference profile's prefix, segment and escape rules. Embed tables `dados.aliases.prefixos` and `dados.aliases.segmentos` from the [configuration defining a1](https://github.com/CaminusURI/Caminus/blob/9fba595e4b1195e43c72a0f61c8b1fe11f4367b1/_i.caminus/config/caminus.json) into the reader at build time. A custom table or different interpretation rule requires a distinct tag. Local budgets can be stricter without changing the tag's meaning.

Build, management and resolver MUST use the same JavaScript codec. Limit bytes during expansion and verify canonical encoding, reconstructed URL and absence of loops before navigating. Management compares expanded destinations for global uniqueness. Unknown tags, disabled options, invalid escapes, ambiguous encoding or excess bytes end the attempt on the same GET. Follow the manual transition activation and rollback order when enabling or disabling the option too.

## Minimum shard format

In the new layout the logical body is a compact nonempty UTF-8 JSON list of `[codigo,valor]` pairs. The path identifies the bucket. Several codes may point to the same file, so each pair needs the full canonical key relative to the base. The layout configured in the reader before the GET fixes canonicalization and the immutable alias table. The body needs no envelope, installation domain or version numbers.

In the 256-bucket profile the following codes belong to bucket zero.

```json
[["~A","https://exemplo.org/caminho"],["~EA","https://exemplo.org/outro"]]
```

A shard MUST be homogeneous. In a literal shard all values start with `http://` or `https://`. In an alias shard all start with a table selector (`0` through `3` in the reference profile). Configuration MUST guarantee unambiguous discrimination before publishing. Reject mixed representations, unknown selectors and ambiguous profiles. Validate every pair including neighbors of the requested key for types, strict ASCII key order, bucket membership, unique canonical destinations, byte limits and cumulative expansion. Omit empty buckets. Return the destination or report absence only after validating the whole shard.

The writer MUST compare actual transfer bytes independently of HTTP compression. For each JSON within the uncompressed limit (literal or aliased), consider the direct form and that same JSON in zlib. Choose the smallest eligible output. Break ties in favor of the direct form, then literal JSON within the same form. If no representation meets limits, publication fails and preserves the valid revision.

Publish the new layout at a different path from the envelope layout. During the [cache transition](rotas.md#shard-derivation-and-scaling) generate both from the same revision, including changes and removals. Each resolver queries only its profile path with one data GET. Before retiring the previous projection or rolling the reader back, verify cache policy and equivalence of active pairs.

## Reversible database URL representation

Write by validating and canonicalizing, encoding the URL, serializing the shard as compact JSON and applying profile file compression, in that order. Reading reverses these steps, checks the version and revalidates the reconstructed URL before navigation. Management, build, verification and client MUST share the same bidirectional interpretation. The data version defines each mode's representation. During transitions preserve earlier readers only for formats actually published, without adapters for experiments. Change canonicalization version only when destination equivalence changes.

In the alias profile the first character of the encoded value identifies a complete prefix. Reference selectors are `0` for `https://`, `1` for `http://`, `2` for `https://www.` and `3` for `http://www.`. Choose the longest literal prefix match. In the rest of the string an alias consists of `!` followed by a single ASCII character identifier from the version table. Always encode a literal `!` as `!!`. Copy other literal characters unchanged. At each position consume the longest matching segment or one literal. Require unique identifiers and expansions, nonempty expansions and reserve identifier `!` for escaping. Expand once without reinterpreting output. Reject unknown versions, selectors or identifiers, incomplete escapes and noncanonical representations.

For example, `2example!fa!!b?x=%2F#` reconstructs exactly `https://www.example.org/a!b?x=%2F#`. Initial position distinguishes the selector from ordinary destination digits. Protect a literal sequence such as `!a` as `!!a` even if `!a` is an alias in that version. Sequences `%2F`, `%25` and `$2` follow normal URL rules. HTTP and HTTPS remain the accepted schemes. Being able to represent `ftps://` does not authorize it as a destination.

Each data version with aliases unambiguously identifies an immutable table and escape rule. Changing an identifier's meaning requires a new version with [layout compatibility](rotas.md#shard-derivation-and-scaling) even for cached resolvers. The definition belongs to versioned configuration and its required projection is embedded in the resolver. Evaluate recurring host, path and query segments by net savings in the sample, including escapes and table cost. The list in the [exploratory measurement](../planejamento.md#measuring-compression-on-public-urls) is an evaluated candidate. Adoption in a published profile depends on acceptance.

## HTTP-independent compression

The database profile MUST support compression and decompression in browser JavaScript. The writer and build may apply the same transformation before publication. The artifact MUST be ready for reduced transfer even when the host omits `Content-Encoding`. Compressing after download saves no bytes on that request. The launch profile MUST work in browsers without a native decompression API. Bundle the required reader. Gzip via Web APIs was measured as a baseline. For the next test the developer recommends DEFLATE on the UTF-8 bytes of the JSON string. Prioritize binary blocks for dense shards and use direct JSON as the sparse baseline. Also compare text representation, accounting for Base64 when used, the local decoder, CPU time, memory and savings on sparse and dense shards. Specify framing explicitly in the profile version. [RFC 1951](https://www.rfc-editor.org/rfc/rfc1951) Logical content remains compact JSON. The profile known before the GET defines physical encoding, path and permitted response types. Keep the required dictionary and decompressor local. Reading cannot fetch a library, table, manifest or alternative file. [Compression Streams](https://compression.spec.whatwg.org/)

Choose physical representation by actual savings even for nearly empty shards. A profile may serve aliased JSON directly when packaging increases cost. Distinguish representations deterministically through the profile or unambiguous framing in the same response. Optional HTTP compression adds a transport layer. Acceptance requires operation with it disabled and identical results when the browser processes it. Reject over-budget expansion before materializing the full content. Also limit destination reconstruction before navigating.

## Destination canonicalization

Use the same versioned function for registration, changes, removal by URL, reverse lookup and validation. The initial version compares the actual navigation destination produced by a WHATWG URL-compatible parser with the precautions below. The runtime MUST validate before navigation and reject inputs differing from expected serialization for the declared version. Never query a destination to infer equivalence. [WHATWG URL standard](https://url.spec.whatwg.org/)

| Component | Rule |
| --- | --- |
| Input | Require an absolute text URL with scheme `http://` or `https://` in any case, nonempty authority in the original spelling and a host after parsing. Reject credentials including empty `@` in the authority, literal ASCII spaces and controls, backslashes, incomplete percent escapes and parser-rejected inputs. Percent-encode spaces in the resource. |
| Scheme, host and port | Use browser serialization for scheme and host including case and IDNA. Omit the scheme's default port according to serialization. Preserve nondefault ports and the host's trailing dot when accepted. Handle accepted IPv4 spellings by their serialization and validate the normalized host. Never switch HTTP to HTTPS, add or remove `www` or merge hosts by DNS. |
| Path | Use the parser's path, which inserts `/` for an empty path and resolves literal or encoded dot segments as the browser does. Preserve case, repeated slashes, trailing slash and escapes present in serialization. In particular, never treat `%2F` as a slash. |
| Query and fragment | Preserve parser serialization byte for byte including empty `?` or `#`, order, repeated parameters, separators and escape case. Never rebuild with `URLSearchParams`, remove trackers, decode escapes or change signatures or fragments. |

If serialization is unstable for a case accepted by Node and supported browsers, the implementation MUST reject the ambiguous form or adopt an explicitly versioned and tested transformation before admitting it. Version migration MUST recompute the entire database, rebuild the index and present collisions for human decision before applying any changes. Preserve the destination scheme and every component that could change the resource, including elements used in signed URLs.

## Prohibited destinations and loops

In management and at runtime reject destinations matching the resolver itself, short routes or data files in the same deployment, including configured Pages aliases and the current request. Detect loops by comparing canonical host, base and path, including slash and case aliases for the same code. Treat trailing DNS dot variants and schemes forwarded by the host to the same deployment as equivalent for this check. Ignore query and fragment for loop detection. Internal reservations can be checked offline through [local classification](rotas.md). The resolution guarantee ends at navigation to the validated destination.
