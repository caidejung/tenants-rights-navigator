# National geographic data stewardship

For R43, reconcile the county layer against a declared Census Bureau release covering all 50 states and the District of Columbia. Keep each in-scope equivalent even where there is no county government. Never infer a housing authority, court, or provider from that layer. The local prototype recognizes the 2024 snapshot. The remaining stewardship rules below describe the intended publication process.

## Development snapshot

The [parser](../navigator/census.py) joins the [2024 national county Gazetteer](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_counties_national.zip) with the [county population estimates file](https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/counties/totals/co-est2024-alldata.csv) from the same Census vintage. See the [Gazetteer release page](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2024.html) for context. The second file supplies state names and an independent county list for reconciliation. No population values are persisted. Both sources come from the same agency.

- Run `.venv/bin/python -m navigator.locations` to validate and stage a development snapshot. Use `--activate` to select it locally after inspection. The [loader](../navigator/locations.py) pins source URLs and SHA-256 digests, caches files under .local, and rejects changed inputs. Activation and persistence share a transaction. No geographic file belongs in Git.
- Decode the Gazetteer as UTF-8 and the estimates file as Windows-1252. Preserve leading zeros, names, and diacritics. Match the reference's 040 and 050 summary levels to state and county roles. Exclude Puerto Rico from the Gazetteer comparison under the current scope. Reject inconsistent state abbreviations, missing identifiers, duplicate rows, and name mismatches.
- The [national test](../tests/test_nationwide.py) compares API output with the reference by code, name, and parent. The local run matched 51 state-level areas and 3,144 county-level areas. The figures describe this release only. Neither count is a hardcoded list of jurisdictions.
- Before a vintage change, select compatible source files, independently review their digests and layouts, and document changes before updating the pins. Stage without activation and compare the candidate with the prior snapshot. Keep the prior release active if scope, compatibility, or provider impact is uncertain.

The [place loader](../navigator/municipal.py) compares [Gazetteer places](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip) with the [2024 subcounty estimates](https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv). See the [file layout](https://www2.census.gov/programs-surveys/popest/technical-documentation/file-layouts/2020-2024/SUB-EST2024.pdf). It selects the 162 identities and joins 157 county parts, excluding place code 99990. The matched set contains 19,479 places and 20,727 county links. It excludes Gazetteer places outside that set. Do not infer that every community, court, or municipality is present.

The state and county load precedes the separate place transaction in `make load`. If the place load fails, check both input hashes and restore the missing layer before using municipal results. A partial load cannot establish city coverage. The optional distance order uses a Gazetteer internal point and public office coordinates. It measures straight-line distance and never resolves a tenant's address.

The implementation lacks polygons, successor review, production rollback controls, and independent sign-off. A development activation grants no publication authority.

## ZIP suggestions

The [postal loader](../navigator/postal.py) reads the Census Bureau’s [2020 relationship files](https://www.census.gov/geographies/reference-files/time-series/geo/relationship-files.2020.html) for [counties](https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt) and [places](https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_place20_natl.txt). It verifies pinned digests, preserves leading zeros, and restricts suggestions to land intersections with in-scope state prefixes. Matching area codes and names must exist in the 2024 edition. A missing or renamed county can suggest only its state. An unmatched place is omitted. The loader rejects a conflicting stored set.

[ZIP Code Tabulation Areas](https://www.census.gov/programs-surveys/geography/guidance/geo-areas/zctas.html) approximate postal geography. These files cannot resolve an address, establish jurisdiction, or cover every delivery ZIP. Even unchanged names and codes can conceal boundary changes. Keep the 2020 comparison separate from the date of the active location list. Review both vintages before changing pins.

The browser offers candidate places, counties, and states. A combined suggestion names a county only when the selected place has a single county and that county is among the postal candidates. A split place can be selected without supplying any county. No candidate is applied until selected. Users can fall back to manual entry or skip the location entirely.

## Identity across releases

Maintain an enduring internal place identity and dated representations for each source. Keep source agency, geographic level, identifier scheme, original code, release, boundary date, effective interval, official name, aliases, type, and legal or statistical role. Retain the [K identifiers](coverage-strategy.md) as stable planning references to authorities. Link geographic identities to authorities explicitly with evidence. A statistical area need not have a K entry.

The [Census GEOID guide](https://www.census.gov/programs-surveys/geography/guidance/geo-identifiers.html) describes a county identifier made from 2 state digits and 3 county digits. Keep applicable Federal Information Processing Standards (FIPS) codes as text with leading zeros. Validate widths by scheme and level. Never use a county suffix, a display name, or an unversioned code alone as a national key. Keep other agency identifiers in their own namespaces.

| Situation | Required treatment |
| --- | --- |
| Counties, Louisiana parishes, Alaska boroughs, and census areas | Honor the published type. Verify separately whether an authority exists for the topic. |
| Independent city | Permit county-equivalent and municipal roles without assigning a surrounding county or double-counting the county-level identity |
| District of Columbia | Support state-equivalent and county-equivalent selection with 1 result at each level and no fictitious county office |
| Changed statistical geography | Preserve historical references and check provider terminology against the period used |
| Municipality spanning counties or an unincorporated area | Allow multiple partial intersections or no municipality. Require independent county confirmation for ambiguous matches. |
| Court district or provider territory | Version inclusions, exclusions, and partial intersections separately. Require the court or provider's own evidence. |

Use the [Census geography glossary](https://www.census.gov/programs-surveys/geography/about/glossary.html) for classification terms. The [Connecticut county-equivalent change notice](https://www2.census.gov/geo/pdfs/reference/ct_county_equiv_change.pdf) illustrates why a shift to planning regions requires historical mapping. It cannot establish how an individual provider defines its area.

## Future release procedure

1. **Inventory.** The geographic steward selects matching code lists and [TIGER/Line boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html). Record publisher, official URLs, version, as-of date, retrieval time, file digests, usage terms, layout, coordinate system, and scope filters. Keep original releases immutable. Document differences in source dates before combining them.
2. **Stage.** Load into an isolated candidate set using documented field mappings by release and level. Keep source rows traceable through normalization. Preserve punctuation and diacritics for display. Accept aliases for lookup only. Reject unexpected schema changes. Repeating the same release must not duplicate identities.
3. **Reconcile.** Compare the candidate and independent reference lists in both directions by state and nationally. Require 0 unexplained missing, extra, or duplicate county identities. Validate codes, parent references, date intervals, geometry validity, coordinate systems, and expected containment. Investigate unexpected gaps or overlaps without rejecting legitimate cross-level intersections.
4. **Investigate changes.** Compare names, types, codes, geometry, and relationships with the prior release. Consult [Census change notices](https://www.census.gov/programs-surveys/geography/technical-documentation/county-changes.1970.html) and issuing governments for unresolved differences. Record predecessor and successor links with reason, dates, and evidence. Retain identity for confirmed continuity. Assign new identities for new entities. Never copy prior coverage through a split or merger by default.
5. **Review impact.** List every affected claim, court, program, eligibility area, alias, and search result. Block ambiguous local matches pending review. Check name collisions, retired codes, unchanged codes with changed boundaries, and J13 and J25 against the candidate. A regression in scope must block promotion.
6. **Approve and recover.** An independent reviewer signs the reconciliation report and unresolved exclusions. Publish a consistent release together with reviewed dependencies. Keep the previous release available for rollback. On error, restore the last safe set, retain withdrawals, suppress known-invalid matches, and record the incident and restoration checks.

Check for new releases quarterly and when an official change is announced. Record the next check and steward. Quarantine failures with source row, reason, and owner. If no safe match remains, disclose the gap, preserve broader confirmed options, and withhold a nationwide recognition claim until reconciliation succeeds. Never use a fixed national row count as the acceptance test.
