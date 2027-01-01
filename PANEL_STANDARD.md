# Elyndra — Living Chronicle and Dynamic Panel Standard
**LC-01 · Binding presentation specification · 29 November 2026**

## 1. Authority and scope
This is the single presentation standard for Elyndra development reports and gameplay panels. Consult it before rendering either. It consolidates the user's approved Living Chronicle direction and prior dynamic-panel decisions from the 28 November discussions, the Campaign Bible §§105–115, 140, 147, 160 and the transfer reference § presentation. Later explicit user decisions override earlier ASCII examples and always-visible resource bars. The two presentation modes share a visual language but are not interchangeable. Do not redesign them merely because a new chat starts. Changes to this standard require explicit user approval. The existing engine's system-windows.mjs supplies data, not a visual design mandate. This standard does not change game mechanics, saves, or the development roadmap.

## Gameplay panels in chat

For a series of compatible checks, use the renderer’s shared engraved frame. It retains each confirmed check in order, including unsuccessful attempts, exact modifiers, earned practice and individual interactive disclosures. Send the whole preview once. Use the original renderer fallback for specialised or mixed receipts. Private encounter judgements, independent readings and witness records stay outside the preview.

**Use the existing templates on every campaign and every return to play.** This section governs gameplay presentation, including after a development discussion or a change of chat. It takes precedence over older HUD examples, the engineering reference, handoff illustrations and generic text fallbacks. The character record stays available on request. It does not stay open over ordinary dialogue.

1. Read the current viewpoint, clock, last observation and exchange. On entry or resume, show the scene once at that instant. A place change or material change of circumstances can warrant another scene. Do not replay the last turn or its gains. Continue conversation without repeating the frame for each line.
2. Call `renderChatPanel(source, options)` from [gameplay-renderer.mjs](gameplay-renderer.mjs), or use [the read-only panel command](README.md#chat-panel-command). Send the returned **complete** `html preview` block unchanged. Each block is self-contained. Keep the story, dialogue and choices outside. An empty return means omit the panel. Do not invent a replacement when the result is empty.
3. Use native interactive previews whenever supported. Do not substitute Markdown quotes, headings, tables, typed ornament, ASCII frames, a code listing, a link, a still image or a generic HUD. An absent browser, development server or image tool does not imply that chat previews are unavailable. Only an explicit text-only request or an actually unsupported surface calls for a concise accessible transcription of the same visible facts. Return to the template on a capable surface.
4. Use the same authorised data and controls for any discipline, profession or campaign. Always omit hidden knowledge, private context, proposed actions and undisclosed roster entries. Retain warnings and earned changes. Opening a disclosure, reading a tab or rendering a panel costs no time and issues no game command.

| Panel option | Source and template |
| --- | --- |
| `scene` | Current compact scene. Use the **A First Heat** frame with four engraved corners, Elyndra and era, contextual seal, place and ward, subject and optional disclosures, then the local date, clock and season. The GM supplies only known public details. Never infer attendance from an area roster. |
| `records` | Selected current windows. A personal request uses the **Lady Wren Vale** treatment with available identity, lineage, abilities, possessions and estate leaves. The same record renderer covers all context windows, including combat, trade, professions, travel, institutions, family, native arts and divine affairs. Respect actual access and earned insignia. |
| `receipt` | Confirmed player steps. Use the engraved work, practice, discipline, activity, combat or other outcome frame. Put a single resolved check on the face of the panel. Keep its exact terms under the disclosure. |
| `method` | One completed skill demonstration. The **Internal Melody** treatment keeps progress, modifier changes and the exact check together. Reserve the melody engraving for the corresponding method. Include only witnessed or personally established observations. |
| `renewal` | A completed rest with the matching current view. Use **Morning Renewal** for actual recovery. Give the real period and condition. Show maxima only when disclosed. Mixed work, partial intervals and stale views keep their ordinary receipts. |
| `archive` | **Archive of Attainment** with all nine selectors, stage art and local navigation. This reference grants no progress. |
| `origin` and `origin-record` | Use **The Thread of Origin** from a filled creation view and the personal record after publication. The chat draft lets the player review choices before sending them. Only the authenticated creation flow can seal them. |

For all receipt types, supply `afterReceiptRevision` from the last player receipt already displayed. A receipt may use one treatment only. Never combine a historical gain with a later balance. Use the recovery path for the exact original request after an uncertain publication. Do not repeat an action to obtain its panel.

### Illustrated panels for ordinary play

Carry the illustrated opening of **Beyond the Crystal Veil** into scene changes, the **Lady Wren Vale** book into personal records, and the visible die from **Root & Motion** into checks. Use the artwork in the renderer. Leave room for dialogue outside it.

- **Scenes.** Choose a public subject with `seal`. Use `festival` for lanterns above a bridge, `forge` for the hammer and lit hearth, or `martial` for the training court. Other seals retain the landscape. Set `vista` separately when the location and the emblem differ. For example, `{"panel":"scene","seal":"arcane","vista":"festival"}` keeps the Arcane emblem at a festival. The sun or moon follows the supplied hour. These illustrations are decorative. They establish no witness, item or map detail. Use `sections` for known people and surroundings when there is something useful to inspect.
- **Personal records.** The winged book opens on the available tabs. Let the first three known traits, the family tree and the earned stage emblem identify the subject. Keep longer character details available under Temperament. Retain the native stage titles and measured progress.
- **Checks.** Show the die, modifier, total, public target when present, and verdict together. Keep all contributing terms accessible. Leave a failed check visible even when it awards no practice. A group of rolls has no single verdict. Never draw a die for a result that has none.
- **Methods and attainments.** Keep an ordinary stamina cost with the method, its progress and the check. Use `seal: "melody"` only for that method. A successful Martial proof can display the realm and insignia recorded in that proof. Never take them from a later character record. Keep warnings, costs and capacity changes visible. A lone resource cost can use a single narrow line.

## 2. Common visual identity

When cost or availability matters, give the local total and what can be supplied now in the same response. A simple purchase can fit in dialogue. In a larger estimate separate confirmed terms from projected costs, specify quantities, timing and any shortfall, and identify recurring or contingent charges. Label hypothetical contributions and leave private finances out. Reserve transaction receipts for resolved actions.

Use the Sites and buildings record when the player examines a proposed or occupied site. Group rooms by plot. Give floor area, phase, outstanding materials per shift, time, dependencies and price before work. During construction show actual expenditure and progress. After completion show access, condition, quality and demonstrated use. Keep private unfinished rooms and financial terms out of visitors’ records.

For profiles and status panels, give each earned manifestation one heading per personal discipline. Indent named forms beneath it and show their applications, mastery, active state, costs and limits where relevant. Separate available forms from deployed effects. A beast’s native manifestation has one heading at every stage where it has earned a release. Do not repeat it under utilities. Respect the viewer’s knowledge and omit hidden and unearned entries.

- Ancient, sophisticated, mysterious, living high fantasy: a civilisation documenting itself, not a software dashboard wearing fantasy decoration.
- Dark indigo foundation, antique gold framing, restrained violet accents; engraved geometric/seal ornamentation. Clear titles and a calm, readable typographic hierarchy. Native in-chat layout; actual text and usable controls, not an image of a panel. Never use crude ASCII boxes, block-character meters or screenshot mockups as the normal presentation.
- Use purposeful, original geometric seals, inscriptions, diagrams and heraldic emblems; each has a meaning. No unrelated stock images, internet fantasy artwork, generic icon grids, neon HUD, emoji decoration, repeated generic cards, badge walls or statistical tile mosaics. Not every paragraph needs a container.
- Prefer one coherent, restrained framed record with meaningful sections. Let prose and compact tables breathe outside it as appropriate. Visual ornament must not compromise mobile legibility. Follow the chat delivery rule above for accessible presentation. No fabricated heraldry presented as established canon.
- Contextual palette families: arcane academy records (indigo/violet, geometric seals); noble/royal chronicles (antique gold, heraldic); military dispatches (crimson/bronze); temple archives (ivory/gold, celestial); engineering/artisan records (restrained engraved geometry); travel/exploration accounts (cartographic). These are visual conventions, not new faction or setting canon.

### Approved ornamental interactive treatment (2 December 2026)
The user rejected generated-image panels for their latency and lack of interactivity, and explicitly approved the native Lady Wren Vale personal record with Identity, Lineage and Estate tabs. This is the visual reference for future records, superseding plainer card-like implementations. Do not use generated images as system windows or require an image-generation call to render a panel. This is presentation only, not a change to world canon or mechanical ownership.

- Use a dark indigo ground (reference #141220), fine nested antique-gold frames (#B49A60 and #645234), warm illuminated title lettering (#F0D9A4), muted violet accents, mirrored filigree corners, botanical or geometric engraving, ornamental diamond dividers and a subject-specific seal or wax-seal footer. Native vector decoration, live text and actual controls compose one coherent record. The approved example uses a richly detailed crowned shield with willow, bridge and river motifs; decorative heraldry is a presentation proposal unless separately established in the world.
- For substantial records, show a distinctive ornamental header and a clearly named identity, then compact interactive sections. The approved noble personal record has Identity (core attributes of identity, temperament medallions, education and occupation), Lineage (a legible branching family diagram with relationships and recognised heir), and Estate (a contextual illustrated vector emblem and economic foundations). Tab changes are local read-only presentation, not turns, new mechanical calls or changes to campaign state.
- Adapt the treatment to the subject: use actual native structures for cultivation diagrams, appropriate heraldry and genealogy for houses, meaningful geographic diagrams for travel, tactical geometry for combat, and appropriate ceremonial symbols for earned milestones. Do not reuse the noble shield or the same generic iconography for all systems. Use compact ornamented receipts for routine changes and richer windows for detailed records and major events. Maintain readable live text on mobile; no filler icons, forced tabs, fake interactivity, invented values or repeated panels during ordinary narrative.
- Preserve the approved design across chats; apply it through the native chat interface using authorised state and receipts. No separate panel engine, image pipeline or verification framework is required. This approval covers the visual treatment, not a newly approved complete cultivation-stage emblem gallery or a change to canonical house heraldry.

### Compact practice and work receipts (23 December 2026)

Use the established nested indigo and antique gold frame, mirrored engraved fronds and central diamond seal for small receipts too. Keep the change and the earned total visible together when both are known. Use the native path motif for a discipline, engraved workshop geometry for professional work and a leaf for everyday practice. A skill check made near a cultivator is still an ordinary check unless the native law separately records a change. Keep the action, dialogue and teacher's voice in the story. Let the player open the full calculation locally. Keep the verdict and any warning visible while that section is closed.

The confirmed-receipt path in `renderChatPanel` shares its eligibility, cursor and compact frames with `renderReceiptPanel`. The latter returns an embeddable fragment for existing hosts. `renderGameplay` remains the local field record. Follow the chat rule above when speaking to the player.

Only player steps marked `playerReceipt` contribute to a batch window. Never feed private narration guidance, NPC histories, pupil reviews or authoring data to a player record. Consecutive practice checks can share one seal while keeping each roll inspectable. Long activities use their recorded totals only when all component receipts belong to the displayed interval. Use the latest authorised scene projection for any separate current balances. Never reconstruct a historical balance from a later scene.

### Approved campaign creation and opening baseline (6 December 2026)

The actual GM-led starting-world filling stage and diverse historical/cosmological setting are mandatory parts of this baseline under [WG-02 in NARRATIVE_STANDARD.md](NARRATIVE_STANDARD.md). Complete substantive world-draft authorship before player finalisation; a polished introduction alone is not sufficient. Expose campaign-era preferences or Leave to fate, and make the prologue reflect the established world and historical period rather than repeat a universal First Dragons/Concord Era origin.
The user explicitly approved both the interactive creation interface **The Thread of Origin** and the complete opening of Chronicle II, **Beyond the Crystal Veil** (Osard Lowmoor, Glassreach Haven), as the baseline for all subsequent new campaigns. Retain their structure, ornamental quality, narrative depth, and player agency; the particular character, setting, outcomes and imagery are examples, not mandatory repeated content. This supplements CC-01 and NC-01 in NARRATIVE_STANDARD.md and does not change mechanics.

- Open creation with the Elyndra geometric seal, indigo/gold engraved framing and a brief in-world invitation. Use five genuinely interactive sections: Identity and blood; Homeland and lineage; Life before the story; The path of power; The unwritten soul (personality, aspirations and review). Keep selections when switching sections, show meaningful option descriptions and conditional ancestry details, allow freeform contextual requests, individual Leave to fate choices and explicit full randomisation. Provide a review and one explicit submission (Seal my origin); no extra confirmation ritual or generation before submission. Keep the full existing applicable creation options, not a simplified questionnaire; adapt options to actual native, age, locality and lineage constraints.
- After authorised generation and persistence, present a substantial opening in this order: ornamental Chronicle title and thematic epigraph; historical prologue (ancient ages, present political/cultural world, distinct power systems and divine traditions, realms/rifts and local homeland); personalised character origins (family, childhood and established circumstances); actual family relationships in a legible ornamental lineage diagram where useful; character portrait/description and interactive personal record; date/time/location panel; immersive grounded opening scene and freeform handover. Use headings, rich prose and context-appropriate visual references selectively; illustrations are illustrative, never substitutes for live controls or proof of canonical appearance. Scale detail to the actual campaign, preserving unknown information and distinguishing GM-authored descriptive details from mechanically established facts.
- The personal record follows the approved Osard example: ornamental dark indigo/gold treatment, portrait and identity heading, relevant interactive tabs (Identity, Lineage, Abilities, Possessions in that example), temperament markers, native/anatomical capabilities where known and actual personal possessions. Adapt tabs to the character, e.g. Estate or Cultivation when applicable. Never expose hidden potential or invent mechanical values. Tabs are read-only and consume no world time.
- End the opening in an ordinary, concrete living-world situation when appropriate, with no imposed destiny, quest, thoughts, dialogue or action. The player chooses what happens next. Do not repeat the full genesis presentation on campaign resume; retain the established aesthetic for subsequent contextual records and let ordinary narrative flow.

### Approved Archive of Attainment (12 December 2026)

The user explicitly approved the live, native-chat **Archive of Attainment** specimen after rejecting static generated concept sheets as slow and non-interactive. Preserve this exact presentation approach alongside the previously approved Lady Wren Vale record and Thread of Origin. The approved design is a live interactive composition, not a screenshot, a new renderer service, a requirement to generate images during gameplay, or an approval of invented progression names. Do not revert to the preceding illustrated approval sheets. No changes to the mechanical engine are required.

- Outer indigo ground #141220, antique gold #B49A60 and #645234, illuminated title #F0D9A4, restrained violet accents; nested gold frame, fine mirrored engraved corner ornaments and a central diamond divider. Centered Elyndra wordmark, Living Chronicle inscription and Archive of Attainment title. Use live text and native vector geometry.
- The archive has a real discipline selector, a large centered vector insignia (200×200 logical coordinates, approximately 196 display units in the approved specimen), the native discipline and numbered/title attainment below it, a concise description, a stage selector and Previous/Next controls. Change discipline resets selection to the first catalogued attainment; previous/next stops at the ends. Inspection state is local, not a new user action, engine call, roll, world-clock advance or save write. A compact gameplay attainment record uses the same insignia and actual known title without forcing the entire gallery into every turn.
- The approved specimen is a design preview, not an active character's attained progress. A catalogue count or previewed stage must never be read as earned progression, equivalent strength across paths or known future technique access. Actual character views follow authorised native fields, declared knowledge and noble presentation limits; unrecognised stages may be labelled only as legitimately known. Render no unearned rank, hidden inheritance, assumed divine consent, invented milestones or arbitrary gates.
- The previous gallery artwork was not recovered. The user approved this replacement visual method and specimen; individual decorative forms are still symbolic and may be refined for clarity. Every stage must have a distinguishable silhouette or internal geometry rather than relying on colour, stars, a numeral, generic rank dots or the title alone. Where two early provisional marks are identical, distinguish them using their native symbolic structure, not a fabricated mechanical count. The eight personal manifestation paths and separately governed Godhood must retain their distinct native laws.

#### Visual grammar retained from the approved specimen

Each vector is framed by a thin circle (centre 100,100 radius 94, fill #1B172D) and a dashed inner engraved border (radius 89); four small cardinal gold diamonds are ornamental only. Use line art with restrained fills, clear mobile contrast and generous negative space. The central motifs below describe presentation, not additional native anatomy or actual counts. Derive the stage from its own law, not a cross-system normalized ladder.

| Discipline | Accent | Native symbolic development |
|---|---|---|
| Martial | #E4AD77 | Standing anatomical figure, tempered torso and bones, vital centre, branching meridian paths, dantian centres, developed embodied outline and intent/domain rays. Distinguish later sovereign and worldborne figures through structural halos and body geometry. |
| Arcane | #BFA1F4 | Central luminous spark, concentric mana circuits, intersecting polygonal formulae, individual circuit ornaments, advanced crossing orbit paths. Spark is zero, not Circle I. |
| Runic | #8DD4E8 | Angular inscribed hexagonal core, root glyph and engraved terminals, branching circuit paths, integrated squares, linked nodes and network cross-bracing. No automatic artifact ownership or mana gain. |
| Soul | #D3B2EE | Layered soul flame, condensed inner light/core, inner palace enclosure, independent projected echo petals and overlapping spiritual boundaries. |
| Dimensional | #90A9F5 | Axes and anchor nodes within an isometric spatial frame, woven boundaries, folded inner planes, nested pockets and crossing world frames/orbits. |
| Living Transmutation | #9AD7A6 | Organic spindle and paired biological strands, cellular bridges, tissue branches, integrated leaf-like organ contours and advanced living architecture. |
| Spirit Covenant | #90D6C7 | Two independent linked loops, harmonic centre, nexus junctions, cooperative connections, network and sovereignty perimeter. Never depict an independent spirit as owned or consent as automatic. |
| Mysticism | #EDE0B4 | Sacred vessel and patron star, consecrated arch, successive ritual geometry, sacred domain enclosure, incarnation wings and theophany structure. Distinguish Sacred Sovereignty from Greater Restoration through its own completed enclosure; no generic divinity grant. |
| Godhood | #F3CA73 | Divine spark, firmament ring, crown, established domain foundation, increasingly articulated authority and firmament constellation; culminate in sovereign celestial architecture. Godhood is separate from personal manifestation, not a ninth equivalent manifestation ladder. |

Preserve the core figures and palette above in native SVG, with structure-dependent additions appropriate to each attained stage. The approved draft included illustrative repetitions; the user did not individually verify every drawing. Ensure adjacent stages remain distinguishable when used (for example, add the domain foundation to Established Divinity and the sovereignty enclosure to Sacred Sovereignty instead of repeating the preceding crown or ritual mark). These are proposed visual refinements only, not new mechanical powers. Use native vector ornamentation, never generated panel images, and no separate image pipeline.

#### Exact released attainment catalogue

The following ordered names are from released revision `c6ab783` (same source tree as qualified `4b4a1a0`). There are 164 catalogue entries including Arcane's Spark at zero; the counts are not a universal progression metric. Live data remains authoritative if the engine's actual law changes. For unreleased or unknown titles, do not invent replacements.

**Martial — Realm I–XXIV** (`martial-mc01.mjs: realms`)

1. Flesh Tempering
2. Tendon Refinement
3. Bone Forging
4. Marrow Purification
5. Organ Refinement
6. Vital Awakening
7. Meridian Opening
8. Meridian Expansion
9. Meridian Unification
10. Dantian Formation
11. Vital Sea
12. Vital Condensation
13. Vital Core
14. Physique Integration
15. Golden Body
16. External Force
17. Martial Intent
18. Intent Manifestation
19. Martial Domain
20. Martial Soul
21. Heavenly Physique
22. Martial Sovereignty
23. Worldborne Body
24. Primordial Physique

**Arcane — Spark (0); Circle I–XX** (`arcane.mjs: circles`)

0. Spark
1. Initiate
2. Apprentice
3. Adept
4. Magister
5. High Magister
6. Grand Magister
7. Archmage
8. Grand Archmage
9. Sage
10. High Sage
11. Grand Sage
12. Mythic Magus
13. Ascendant Magus
14. Transcendent Magus
15. Dominion Magus
16. Sovereign Magus
17. Astral Magus
18. World Magus
19. Realm Magus
20. Absolute Magus

**Runic — Order I–XVI** (`runic.mjs: orderNames`)

1. Glyph Initiate
2. Rune Scribe
3. Circuit Artisan
4. Core Artificer
5. Array Architect
6. Restoration Architect
7. Relic Artificer
8. Network Architect
9. Greater Formation Architect
10. Infrastructure Architect
11. Network Sovereign
12. Array Sovereign
13. Construct Architect
14. Realm Architect
15. Authority Architect
16. Supreme Architect

**Soul — Transformation I–XVIII** (`soul.mjs: transformations`)

1. Soul Awakening
2. Soul Perception
3. Soul Fortification
4. Resonance Formation
5. Soul Condensation
6. Soul Core
7. Inner Soul Palace
8. Soul Refinement
9. Soul Projection
10. Soul Incarnation
11. Soul Multiplicity
12. Soul Dominion
13. True Soul
14. Undying Soul
15. Sovereign Soul
16. World Soul
17. Astral Soul
18. Primordial Soul

**Dimensional — Attainment I–XIX** (`dimensional.mjs: attainments`)

1. Spatial Awakening
2. Axis Initiation
3. Anchor Formation
4. Spatial Weaving
5. Fold Attainment
6. Passage Attainment
7. Boundary Attainment
8. Pocket Dimension Attainment
9. Dimensional Navigation
10. Rift Attainment
11. Dimensional Sanctuary
12. Realmwalker Attainment
13. Spatial Sovereign
14. Dimensional Dominion
15. Inner World Attainment
16. World Boundary Attainment
17. Astral Worldweaver
18. Genesis of Space
19. Primordial Spatial Existence

**Living Transmutation — Stage I–XVII** (`transmutation.mjs: genesisStages`)

1. Biological Perception
2. Vital Attunement
3. Cellular Manipulation
4. Tissue Reconstruction
5. Organ Restoration
6. Organ Modification
7. System Integration
8. Adaptive Physiology
9. Constitution Refinement
10. Hereditary Manipulation
11. Symbiotic Integration
12. Biological Metamorphosis
13. Living Architecture
14. Species Reconstruction
15. Life Dominion
16. Genesis Formation
17. Primordial Life Architecture

**Spirit Covenant — Grade I–XV** (`covenant.mjs: covenantGrades`)

1. Spiritual Perception
2. Spirit Communion
3. Resonant Attunement
4. Covenant Formation
5. Harmonic Channeling
6. Covenant Refinement
7. Harmonic Coordination
8. Spirit Projection
9. Spirit Embodiment
10. Spiritual Transformation
11. Covenant Network
12. Harmonic Integration
13. Spiritual Sovereignty
14. World Covenant Manifestation
15. Primordial Covenant Authority

**Mysticism — Consecration I–XVIII** (`mysticism.mjs: mysticismNames`)

1. Communion
2. Consecration
3. Benediction
4. Intercession
5. Sacred Vessel
6. Divine Manifestation
7. Divine Legate
8. Sanctification
9. Miracle Working
10. Sacred Domain
11. Divine Mandate
12. Sacred Ministry
13. Greater Restoration
14. Sacred Incarnation
15. Sacred Sovereignty
16. World Sanctum
17. Transcendent Communion
18. Divine Theophany

**Godhood — Divine rank I–XVI** (`godhood.mjs: divineRanks`)

1. Divine Spark
2. Nascent God
3. Lesser Divinity
4. Established Divinity
5. Minor God
6. True God
7. Greater God
8. High God
9. Divine Lord
10. Divine King
11. Divine Emperor
12. Divine Sovereign
13. Ancient God
14. Primordial God
15. Primordial Sovereign
16. Supreme Divinity

## 3. Development reports — THE LIVING CHRONICLE OF ELYNDRA
The report is an archival volume, not a gameplay character sheet or project-management dashboard.
1. Open with the recurring geometric Elyndra seal and recognizable wordmark: E L Y N D R A / THE LIVING CHRONICLE. Use the actual Book/Chapter from the current development sequence; do not guess a number. A meaningful thematic title and optional short epigraph introduce the work.
2. The Record of What Has Been Wrought: describe implemented interconnected systems in concise, numbered sections, using the relevant in-world record style (collegium archive, royal chronicle, war dispatch, house ledger, temple record, traveller account). Make the subject understandable and keep technical facts literal. Do not roleplay test results or invent quotes from canon.
3. Extract from the Archives: optionally use a meaningful authored diagram, emblem, or compact specimen/record to explain new mechanics. Not generic KPI tiles, irrelevant pictures, or a card for each attainment. Use tables only where comparison matters; avoid constant statistics, icons and progress bars. A progress indicator is allowed only where the denominator and evidence are real and it genuinely adds value; no fabricated project percentages.
4. The State of the Record: show actual source branch/commit links and concise verified vs authored vs pending vs failed evidence. Test counts must be exact and revision-specific. Mark defects, limitations and independent provisional design decisions plainly. No badge wall, no implication of completed balance from a representative trajectory.
5. The Unfinished Chronicle: name the actual next functional package and its scope, without restating the roadmap or substituting planning for work.
6. End EVERY development report with exactly one functional in-chat continuation button, visibly labelled Continue Development (thematic continuation label may accompany it). Its action must send a continuation request identifying the next package, current roadmap, outstanding tests/repairs, substantial implementation, GitHub commit expectation and this LC-01 standard. No static imitation of a button, no extra unrelated controls. Keep its payload aligned with current work, not a stale package.
The seal/wordmark, section hierarchy, thematic record style and final continuation are stable; subject-specific layouts may vary without changing this identity.

## 4. Gameplay — contextual dynamic system windows
Gameplay windows are distinct from the Chronicle. They are not development reports. Use the established gallery as the design authority, not generic statusWindows rows. All data must come from authorized engine views, confirmed receipts and legitimately known facts. Render no fabricated changes, rank, consent, resource, dice result, progress or hidden knowledge.
- Character record is always available, not forcibly displayed every turn. Person first: name, age, race/subtype, origin, actual occupation/role, affiliation and relevant known condition, identity and responsibilities. An ordinary everyday character record omits HP, stamina, mana, qi and native reserves unless the situation calls for them. Do not display empty rank fields for unrelated systems.
- Cultivation records: one distinct visual identity for each of Martial, Arcane, Runic, Soul, Dimensional, Living Transmutation, Spirit Covenant, Mysticism and Godhood. Each has its own symbolic grammar and increasingly developed stage insignia reflecting its own native architecture; identity and attainment should be recognizable from the emblem alone when the approved emblem set exists. Preserve distinct titles, stages, units and requirements. No shared rank ladder, reused generic progress track, invented potential, or forced CP percentage. Display actual native structure and relevant reserves, mastery, techniques, next requirements only as known. Do not treat a conceptual emblem as a final approved asset.
- Noble and royal standing follows the recognised succession line, personal title record and local house custom. Restricted titleholders see their responsibilities, ancestry and known theory. Permitted houses and untitled relatives may see their actual personal attainments. A title grants no capability. A social restriction does not make a physically possible action impossible. Relinquishing a title ends that claim while preserving bloodline, inheritance, kinship and independently earned knowledge. Apply disclosed local law and actual consequences through their existing owners.
- Combat: tactical context (known opponent, assessed threat, distance, terrain, relevant position/reach, wounds and effects), relevant HP/stamina/native reserves and actual receipts. Known enemy observations only. No omniscient enemy health or abilities. Do not roll merely to populate a panel.
- Separate techniques, abilities, professions, specialised skills, family, clan, organisation and affiliation records. Activate academy, adventurer, party/companion, contract, reputation, business/trade, research, artifact, crafting, treasury, house, domain, political, military/war, negotiation, exploration/dungeon, travel, religion/divine and criminal records when actually relevant and known. No empty filler panes. Each uses the same visual language, but its content and heraldry reflect its function.
- Persistent availability follows a meaningful role, asset, responsibility or learned system. Temporary panels activate for an actual situation and disappear when it ends. Prioritize character/current activity/immediate danger, responsibilities, progression, social/reference information. Show only necessary information and changed values. Expanded records on natural-language request; allow show/hide/inspect commands without rigid syntax. Hiding a panel does not alter state.
- During play, narrative remains primary. Ordinary conversation does not trigger repeated HUDs. Mechanical delta windows report only actual meaningful resolved changes, once. Dedicated ceremonial awakenings, breakthroughs, transformations and evolution displays are reserved for actual earned milestones; never show them in anticipation of an outcome. No invented animation or mechanical effects. Maintain player agency, chronology, and knowledge boundaries.
- The exact older gallery artwork was not recovered. The user subsequently approved the Archive of Attainment visual approach above; use its native vector grammar and exact released attainment titles. Distinguish approved presentation from individually unreviewed decorative refinements.

## 5. Integration and precedence
Before a development report, read this standard and the latest roadmap/repository state. Before rendering gameplay, choose the contextually appropriate record, use authorized state and actual receipts, then apply the established visual language. The Campaign Bible remains authoritative for content not superseded by later approved decisions. Its historical ASCII and generic CP examples are not mandates for the current visual renderer or native laws. The engineering transfer reference is optional, not a second mandatory presentation standard. Do not rebuild existing engine systems solely to implement appearance.

Existing data projection may expose fields beyond the current context. Filter at the rendering layer; do not confuse data availability with a requirement to show every field. The GM-led native chat presentation and local fallback use the authorised records released in PR #52. The Archive of Attainment is the approved interactive presentation reference. Automatic renderer deployment is not required for tool-mediated play and is not claimed; the individual decorative refinements remain provisional. GitHub records the design and mechanical authority, not an automatic native-chat renderer.

## 6. Final presentation check
Is this the correct mode? Is the record recognizably Elyndra, not a generic dashboard? Does every displayed field/diagram have a reason? Are all mechanics and test statuses grounded and knowledge-safe? Is it legible on mobile? Is the actual continuation button present at the end of a development report? If not, correct the presentation before delivering it. Do not create a new verification framework for appearance.
