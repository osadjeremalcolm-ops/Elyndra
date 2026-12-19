# Elyndra — Living Chronicle and Dynamic Panel Standard
**LC-01 · Binding presentation specification · 29 November 2026**

*Guidance for use across models refined on 19 December 2026. See [the GM guide](NARRATIVE_STANDARD.md#at-the-table) for decisions and narration.*

## 1. Authority and scope
This is the single presentation standard for Elyndra development reports and gameplay panels. Consult it before rendering either. It consolidates the user's approved Living Chronicle direction and prior dynamic-panel decisions from the 28 November discussions, the Campaign Bible §§105–115, 140, 147, 160 and the transfer reference § presentation. Later explicit user decisions override earlier ASCII examples and always-visible resource bars. The two presentation modes share a visual language but are not interchangeable. Do not redesign them merely because a new chat starts. Changes to this standard require explicit user approval. The existing engine's system-windows.mjs supplies data, not a visual design mandate. This standard does not change game mechanics, saves, or the development roadmap.

## Choosing a window

Keep the highly ornamental Living Chronicle **inside the conversation**. Use selectable text, native layout, original vector ornament and genuine controls where supported. Never invoke image generation, request artwork, substitute a screenshot, or send the player to an external page to reproduce a chat window. Describe a portrait in words. The existing live compositions remain the visual reference. A model change is no reason to simplify a capable interface.

**Decide first whether a window helps.** Ask what the player needs to see or decide. A spoken answer can stand alone. A full character record should feel like opening an illuminated volume. Keep that difference.

| Moment | Response |
|---|---|
| Conversation, harmless gesture, familiar surroundings | Let the scene breathe. No standing overlay, dice strip, biography or unchanged balance. |
| One requested fact | Give the answer directly with its known unit or uncertainty. Open a larger record only if requested or genuinely useful. |
| A confirmed change that matters | Put one small, ornamented receipt beside the relevant moment. Show what changed once. Put the physical or social effect in the prose. |
| Immediate danger or a decision about resources | Lead with the observable change. Give a compact view of the positions, constraints and resources that affect this decision. Retire it when the situation ends. |
| A personal, family, discipline, professional or civic record | Open one engraved record with live text and a subject-specific seal. Use only the sections actually available to this viewer. Begin on the requested section when possible. |
| An earned awakening, transformation, breakthrough or evolution | Allow a ceremonial reveal with the actual native seal, name, change and demonstrated consequence. Do not show the future as earned. The ceremony consumes no additional action. |
| A comparison, design preview or Archive request | Label the reference clearly. Keep it separate from the character’s history. Inspecting a path grants nothing. |
| A return, refresh or repeat request | Present the current scoped record or the requested past event. Avoid a second announcement of an old gain. A fresh view never advances the story. |

When several apply, answer the explicit request, preserve immediate safety and meaningful changes, then leave reference material available. Keep urgent facts in the scene even if the player hides the panel. A panel preference changes presentation only. “Hide my resources” cannot hide an observable wound from the person experiencing it. “Show everything” expands authorised information only.

### Build it in the chat you actually have

**Use the richest functioning treatment the host supports.** Keep the same meaning, order and permissions across clients. Never route through an image service. Do not print markup, a design brief or instructions to install a renderer in place of a game response.

1. **Live ornamental record.** Use the established in-chat composition if the client supports it. Centre the geometric Elyndra seal, spaced wordmark, small Living Chronicle inscription and warm title inside a double antique-gold frame. Mirror engraved filigree at the corners. Separate the heading from the body with a hairline and a small central lozenge. Keep the text live. Follow the approved colours, emblems and native geometry below.
2. **Styled text with limited controls.** Keep the frame, engraving, subject seal and hierarchy where possible. Show real disclosure controls only if they work. Otherwise use named sections in reading order with the requested section first. A heading needs no pretend button. Where styling is unavailable, use the text treatment below for all records, including creation and the Archive.
3. **Text or Markdown only.** Keep the Chronicle recognisable with an inset quotation, one small typographic seal, a letterspaced inscription, a strong title, a diamond section mark and clean lines. Use a short italic footer only when it conveys something. On a client without formatting, keep the seal, words, whitespace and reading order. Let the player name another section in ordinary speech. Never draw a box out of characters, counterfeit tabs with brackets or claim a colour, click or animation the client cannot deliver.

**Compose for a phone first.** Give the seal and title room. Put detailed values under long labels on a narrow screen. Wrap long names, spoken-language labels, denominations and units. Use one column when two would hide a value. Keep ornaments clear of text. Make focus visible, active sections identifiable without colour, controls operable by keyboard and touch, and decorative geometry silent to assistive technology. A diagram must have a readable equivalent. Keep numeric values visible even when a meter is available. Show a meter only with a meaningful confirmed maximum. Preserve zero. An absent value is unknown or inapplicable.

**Keep controls honest.** Switching a tab, opening Lineage, changing a preview stage or hiding a pane operates on the information already supplied. It never rolls, reveals a secret, consumes an item, makes a request to change the world or advances time. If the player asks for a different record or newer state, use a scoped read. A creation control can submit only when genuinely connected and explicitly invoked. In text chat accept the player’s clear natural-language submission through the authorised GM route. Never imply that a decorative seal committed anything.

### What may enter the frame

Filter before composing. Apply the same limits to narration, title, subtitles, links, labels, emblems, alternatives for diagrams, tooltips, disabled controls and collapsed sections. Do not include secret data in the client at all. Never infer an identity from an internal key, a rumour, a uniform, an emblem or an undisclosed family connection. Use the established public description until a name has been learned. An unknown assailant stays unknown even if their private record supplies a name.

| Source | How to use it |
|---|---|
| Current character view | Use the current campaign, actor and perspective. Use disclosed place names, local calendar, known features, relevant position and visible conditions. Distinguish present condition from a historical receipt. |
| A fact, report, rumour or belief | Preserve the source and certainty. “The ferryman says the road is closed” leaves room for error. Never promote a rumour to a route closure or label a suspicion as the culprit. |
| Actual result of one action | Take costs, gains, time and evidence of achievement from the committed result. Use final state for a remaining balance. Do not add the change to that balance again. |
| A multi-step activity | Use completed steps and the interruption actually returned. A total and its component entries describe the same events. Show one level by default. Totals of player actions may differ from the final balance after world activity. |
| An offer, preview, possible route or requirement | Identify it as a quote, possibility or known requirement. Keep it separate from possessions, permissions, confirmed costs and earned attainment. |
| Missing or withheld detail | Omit unused fields. If asked directly, say what the character can establish without confirming the existence of a secret. An unread record may need a scoped read. |

### Use the existing records

For a personal record the trusted GM can request `gm-scene` with the active actor and `selection.records` set to `["personal"]`. For the original player slot the scene arguments are `{"actorId":"a","selection":{"records":["personal"]}}`. Use the selected actor for any other perspective. These identifiers are for the GM.

- Use `status.personalRecord.title` and `status.personalRecord.sections`. Match each section’s `records` to `kind` in the returned `status.windows`. Preserve the order and omit empty groups. `status.available` is an index. It does not contain the values for a missing section. Honour `hidden`. Never rebuild missing rows from private GM context.
- **Identity** can include the personal chronicle, temperament, known appearance, affiliation, occupation and relationships. **Lineage** follows disclosed edges. Put two confirmed parents together over their child when space allows. Preserve same-named people as distinct individuals. Label guardianship, adoption and step relationships accurately. A common surname proves no kinship. An eldest child is not automatically the heir.
- **Abilities** follows known native structure, earned methods and personal skills. **Possessions** uses actual carried or stored items and their proper owners. **Estate** is for actual administrative responsibility. A resident can request a public settlement report separately through `domain`. A noble surname, known settlement or public balance grants no access to a private treasury.
- Keep a character’s pocket, household wealth, institutional treasury and project funds separate. Preserve the engine’s displayed denominations. In a copper-denominated campaign, 125 copper is 1 silver and 25 copper. Never assign a denomination to an older unlabelled balance. Preserve each native resource and its unit. Divine authority, divine essence and a mortal reserve have distinct meanings.
- Read `action.windows` for a committed player action, `activity.actions` for a routine, or the committed `steps` of a GM batch when applicable. Use `current` or a fresh scoped scene for present state. Do not render outgoing receipts twice. A private NPC step never gives permission to print that actor’s attributes or resources.
- Follow `system-windows.mjs` for authorised fields, `gameplay-renderer.mjs` for record composition, `chronicle-pages.mjs` for the two interactive manuscripts and `attainment-art.mjs` for the native insignia. The local GM pages are private references. Do not share their credentials, expose private drafts or assume the player’s chat can open the GM host.

### A window should belong to its subject

| Subject | Distinctive treatment | What belongs in view |
|---|---|---|
| Identity and family | Personal seal, engraved branches, joined lines for known parentage | Current name, personal history, family relationships and recognised responsibilities |
| Study and cultivation | Native structure, discipline colour and authorised stage seal | What has been attained, what can be used now and what remains to be demonstrated |
| Household, court and estate | Heraldic border and a small account or succession register | Recognised standing, local custom, actual authority and separate funds |
| Battle, pursuit and war | Bronze geometry with restrained crimson marks | Visible lines of approach, reach, conditions and confirmed effects. Opponent intent stays private |
| Journeys, rifts and exploration | Compass engraving or a known route diagram | Observed terrain, known endpoints, time, loads and relevant supplies. Leave unknown territory uncharted |
| Work, trade, research and invention | A maker’s mark and a work ledger | Materials actually present or spent, agreed terms, progress and proven properties |
| Spirits, temples and divinity | Paired Covenant forms or the appropriate sacred seal | Independent parties, known terms, consent, duration and the actual beneficiary |

The design identifies the kind of record. It never grants a coat of arms, an office, a power, a discovery or a binding relationship.

### Worked examples for a text-only conversation

The following insets demonstrate the reading order when the client has no live widget. All people, dates, values and events here are illustrative. Use the full engraved composition whenever supported. Vary the scale. Keep ordinary speech outside the frame.

**A personal record opened to Lineage.** Assume the viewer knows both parents and the guardian, and has no estate authority. A live chat uses a branching design with two parents above their child and the guardian identified separately.

> ✧　**E L Y N D R A**　✧
>
> *THE LIVING CHRONICLE*
>
> ### Mira Vale
>
> **Highland Dwarf**　·　Lantern Haven
>
> ❖　**Lineage**
>
> **Sen Vale** and **Ira Vale**\
> Parents of Mira Vale
>
> **Oren Pell**\
> Guardian of Mira Vale
>
> *Also recorded　·　Identity　·　Possessions*

**A purchase.** Assume a confirmed payment of 25 copper for a wick, a remaining personal balance of 1 silver and an unchanged lamp. The spoken line can come before the receipt.

“Keep the braid loose at the top,” the chandler says. “It draws better.”

> ◇　**The chandler’s counter**
>
> Lampwick　**+1**　·　Paid **25 copper**\
> Purse remaining　**1 silver**

**A tactical pause.** Assume a disclosed wound, an unknown opponent and the visible position from the stair exchange. Neither the enemy’s identity nor a second attack can be inferred.

> ❖　**The lower stair**
>
> **Position**　The stranger holds the step above you.\
> **Condition**　Cut to the forearm.

Use this inset only when it adds tactical clarity. If the prose has already supplied everything and the player needs no record, let the last sentence stand.

**A catalogue entry viewed out of play.** In rich chat the Arcane seal sits above the title. Use the actual selector and controls there. In plain chat a request such as “Next circle” changes only the reference entry.

> ✧　**E L Y N D R A**　✧
>
> *THE LIVING CHRONICLE*
>
> ### Archive of Attainment
>
> *Design preview　·　No character progress*
>
> ❖　**Arcane　·　Circle I**
>
> **Initiate**
>
> A spark lights the centre of the first circuit.

**A milestone that was actually earned.** Suppose the engine has confirmed the first Martial realm. A rich record uses the figure and tempered torso of that specific stage. Let the title carry the ceremony. Give any actual new technique or measured change its own proper name only if the result supplies it.

> ✧　**E L Y N D R A**　✧
>
> *THE LIVING CHRONICLE*
>
> ❧　◇　❧
>
> ### Flesh Tempering
>
> **Martial　·　Realm I**
>
> *Attained*
>
> ❧　◇　❧

Keep an earned stage, a recorded practice session and a catalogue preview visibly distinct. An ordinary session can matter without changing the realm. Describe what improved and what the character could observe, if anything.

**A private question.** If the player asks “Does the captain trust me?” and only the captain’s words are known, answer in prose. “She left you the cabin key. She kept the key to the strongbox.” Use those details only if established. A relationship percentage, concealed motive or invented suspicion would change the answer.

### The Thread of Origin in different clients

Begin by asking for the world or era preference only if missing. Use the filled world to offer actual choices in the five sections. Retain volunteered answers even when the player supplies them out of order. In a limited client keep the same manuscript, mark the current section by name and accept ordinary language to move, revise or delegate. Display the player’s choices, unresolved conflicts and explicitly proposed defaults at review. “Let fate decide my family” delegates only family. “Show me a random example” creates no campaign.

> ✧　**E L Y N D R A**　✧
>
> *THE LIVING CHRONICLE*
>
> ### The Thread of Origin
>
> *Illustrative draft　·　Homeland and lineage*
>
> ❖　**Starting settlement**\
> Ironwatch, through your chosen work
>
> **Childhood home**　Still open\
> **Household**　Leave to fate
>
> *Where did you grow up? You may name a place, describe it or leave it to fate.*

Only an informed submission or explicit full delegation permits creation. “Seal my origin” is a real submit control in a connected creation form and can be an ordinary spoken instruction in chat. Editing, inspection and switching sections do not submit. If there is no engine access, keep the preferences as a draft. Never present a sample as the saved personal record.

## 2. Common visual identity
- Ancient, sophisticated, mysterious, living high fantasy: a civilisation documenting itself, not a software dashboard wearing fantasy decoration.
- Dark indigo foundation, antique gold framing, restrained violet accents; engraved geometric/seal ornamentation. Clear titles and a calm, readable typographic hierarchy. Native in-chat layout; actual text and usable controls, not an image of a panel. Never use ASCII boxes, block-character meters, screenshots or generated artwork as panels.
- Use purposeful, original geometric seals, inscriptions, diagrams and heraldic emblems; each has a meaning. No unrelated stock images, internet fantasy artwork, generic icon grids, neon HUD, emoji decoration, repeated generic cards, badge walls or statistical tile mosaics. Not every paragraph needs a container.
- Prefer one coherent, restrained framed record with meaningful sections. Let prose and compact tables breathe outside it as appropriate. Visual ornament must not compromise mobile legibility. Use accessible native fallback when styling is unavailable; preserve hierarchy and actual data, never claim unavailable effects. No fabricated heraldry presented as established canon.
- Contextual palette families: arcane academy records (indigo/violet, geometric seals); noble/royal chronicles (antique gold, heraldic); military dispatches (crimson/bronze); temple archives (ivory/gold, celestial); engineering/artisan records (restrained engraved geometry); travel/exploration accounts (cartographic). These are visual conventions, not new faction or setting canon.

### Approved ornamental interactive treatment (2 December 2026)
The user rejected generated-image panels for their latency and lack of interactivity, and explicitly approved the native Lady Wren Vale personal record with Identity, Lineage and Estate tabs. This is the visual reference for future records, superseding plainer card-like implementations. Do not use generated images as system windows or require an image-generation call to render a panel. This is presentation only, not a change to world canon or mechanical ownership.

- Use a dark indigo ground (reference #141220), fine nested antique-gold frames (#B49A60 and #645234), warm illuminated title lettering (#F0D9A4), muted violet accents, mirrored filigree corners, botanical or geometric engraving, ornamental diamond dividers and a subject-specific seal or wax-seal footer. Native vector decoration, live text and actual controls compose one coherent record. The approved example uses a richly detailed crowned shield with willow, bridge and river motifs; decorative heraldry is a presentation proposal unless separately established in the world.
- For substantial records, show a distinctive ornamental header and a clearly named identity, then compact interactive sections. The approved noble personal record has Identity (core attributes of identity, temperament medallions, education and occupation), Lineage (a legible branching family diagram with relationships and recognised heir), and Estate (a contextual illustrated vector emblem and economic foundations). Tab changes are local read-only presentation, not turns, new mechanical calls or changes to campaign state.
- Adapt the treatment to the subject: use actual native structures for cultivation diagrams, appropriate heraldry and genealogy for houses, meaningful geographic diagrams for travel, tactical geometry for combat, and appropriate ceremonial symbols for earned milestones. Do not reuse the noble shield or the same generic iconography for all systems. Use compact ornamented receipts for routine changes and richer windows for detailed records and major events. Maintain readable live text on mobile; no filler icons, forced tabs, fake interactivity, invented values or repeated panels during ordinary narrative.
- Preserve the approved design across chats; apply it through the native chat interface using authorised state and receipts. No separate panel engine, image pipeline or verification framework is required. This approval covers the visual treatment, not a newly approved complete cultivation-stage emblem gallery or a change to canonical house heraldry.

### Approved campaign creation and opening baseline (6 December 2026)

The actual GM-led starting-world filling stage and diverse historical/cosmological setting are mandatory parts of this baseline under [WG-02 in NARRATIVE_STANDARD.md](NARRATIVE_STANDARD.md). Complete substantive world-draft authorship before player finalisation; a polished introduction alone is not sufficient. Expose campaign-era preferences or Leave to fate, and make the prologue reflect the established world and historical period rather than repeat a universal First Dragons/Concord Era origin.
The user explicitly approved both the interactive creation interface **The Thread of Origin** and the complete opening of Chronicle II, **Beyond the Crystal Veil** (Osard Lowmoor, Glassreach Haven), as the baseline for all subsequent new campaigns. Retain their structure, ornamental quality, narrative depth, and player agency; the particular character, setting, outcomes and imagery are examples, not mandatory repeated content. This supplements CC-01 and NC-01 in NARRATIVE_STANDARD.md and does not change mechanics.

- Open creation with the Elyndra geometric seal, indigo/gold engraved framing and a brief in-world invitation. Use five genuinely interactive sections: Identity and blood; Homeland and lineage; Life before the story; The path of power; The unwritten soul (personality, aspirations and review). Keep selections when switching sections, show meaningful option descriptions and conditional ancestry details, allow freeform contextual requests, individual Leave to fate choices and explicit full randomisation. Provide a review and one explicit submission (Seal my origin). Only the unpublished world may be prepared before submission. A clear final submission needs no second confirmation. Keep the full existing applicable creation options, not a simplified questionnaire; adapt options to actual native, age, locality and lineage constraints.
- After authorised generation and persistence, present a substantial opening in this order: ornamental Chronicle title and thematic epigraph; historical prologue (ancient ages, present political/cultural world, distinct power systems and divine traditions, realms/rifts and local homeland); personalised character origins (family, childhood and established circumstances); actual family relationships in a legible ornamental lineage diagram where useful; character portrait/description and interactive personal record; date/time/location panel; immersive grounded opening scene and freeform handover. Use headings, rich prose, native motifs and a written character portrait. Only known descriptions support appearance. Never call an image generator for an opening or a panel. Scale detail to the actual campaign, preserving unknown information and distinguishing GM-authored descriptive details from mechanically established facts.
- The personal record follows the approved Osard example: ornamental dark indigo/gold treatment, portrait and identity heading, relevant interactive tabs (Identity, Lineage, Abilities, Possessions in that example), temperament markers, native/anatomical capabilities where known and actual personal possessions. Adapt tabs to the character, e.g. Estate or Cultivation when applicable. Never expose hidden potential or invent mechanical values. Tabs are read-only and consume no world time.
- End the opening in an ordinary, concrete living-world situation when appropriate, with no imposed destiny, quest, thoughts, dialogue or action. The player chooses what happens next. Do not repeat the full genesis presentation on campaign resume; retain the established aesthetic for subsequent contextual records and let ordinary narrative flow.

### Approved Archive of Attainment (12 December 2026)

The user explicitly approved the live, native-chat **Archive of Attainment** specimen after rejecting static generated concept sheets as slow and non-interactive. Preserve this exact presentation approach alongside the previously approved Lady Wren Vale record and Thread of Origin. The approved design is a live interactive composition, not a screenshot, a new renderer service, a requirement to generate images during gameplay, or an approval of invented progression names. Do not revert to the preceding illustrated approval sheets. No changes to the mechanical engine are required.

- Outer indigo ground #141220, antique gold #B49A60 and #645234, illuminated title #F0D9A4, restrained violet accents; nested gold frame, fine mirrored engraved corner ornaments and a central diamond divider. Centered Elyndra wordmark, Living Chronicle inscription and Archive of Attainment title. Use live text and native vector geometry.
- In a client with interactive controls the archive has a real discipline selector, a large centered vector insignia (200×200 logical coordinates, approximately 196 display units in the approved specimen), the native discipline and numbered/title attainment below it, a concise description, a stage selector and Previous/Next controls. Change discipline resets selection to the first catalogued attainment; previous/next stops at the ends. Inspection state is local, not a new user action, engine call, roll, world-clock advance or save write. A compact gameplay attainment record uses the same insignia and actual known title without forcing the entire gallery into every turn.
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
6. Where sending a message from a real native control is supported, end every development report with exactly one functional in-chat button labelled Continue Development. Its action must send a continuation request identifying the next package, current roadmap, outstanding tests/repairs, substantial implementation, GitHub commit expectation and this LC-01 standard. No static imitation of a button, no extra unrelated controls. Keep its payload aligned with current work, not a stale package.
When the client has no such control, leave the next development step in plain text. Never imitate a button or place a development action in a gameplay scene. Preserve the seal, wordmark, hierarchy and thematic record style.

## 4. Gameplay — contextual dynamic system windows
Gameplay uses the Chronicle’s visual language. Keep development status, source links, test counts and continuation controls out of play. Use the engraved personal record and Archive of Attainment above as the visual references. Convert authorised rows into a record that suits the subject. All data must come from authorized engine views, confirmed receipts and legitimately known facts. Render no fabricated changes, rank, consent, resource, dice result, progress or hidden knowledge.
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

Existing data projection may expose fields beyond the current context. Filter at the rendering layer; do not confuse data availability with a requirement to show every field. Use the current authorised records for both native chat and the local fallback. Keep the disclosure, lineage, title and Estate refinements from PR #81. The Archive of Attainment is the approved interactive presentation reference. Automatic renderer deployment is not required for tool-mediated play and is not claimed; the individual decorative refinements remain provisional. GitHub records the design and mechanical authority, not an automatic native-chat renderer.

## 6. Final presentation check

Read the response as the character receiving it. Can they know every displayed detail? Does the window reveal a choice, condition or change that matters, or answer a request? Can someone on a phone read every name and value without guessing what a symbol means? Does each control actually work here? Remove duplicates and any suggestion of an unearned outcome. Keep the engraved identity and let the scene continue. Development reports alone use the development continuation rule.
