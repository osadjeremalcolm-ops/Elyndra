# Elyndra

For all campaigns, read [Growing up in Elyndra](LIVING-PROGRESSION.md) for lived progression, individual learners and teachers, creative work, quiet practice and native opportunities. The [private examples](LIVING-PROGRESSION.md#private-operation) show how to use the existing GM turn and campaign journal.

Persistent fantasy RPG engine (Node.js 22+, Linux for local transaction locking). Run only relevant named tests, e.g. `node --test engine.test.mjs`, plus the existing small smoke coverage as appropriate. Whole-engine regression is explicitly retired; see [AGENTS.md](AGENTS.md).

For play, start with [Everyday high fantasy](NARRATIVE_STANDARD.md#everyday-high-fantasy) and [GM judgement during play](NARRATIVE_STANDARD.md#gm-judgement-during-play). The private `gmGuide` in `gm-scene`, `gm-context` and committed GM batch results reminds the GM to make creative decisions, use existing rules and preserve consequences. It stays outside campaign state and player panels. See [Local prices and availability](NARRATIVE_STANDARD.md#local-prices-and-availability) for the standing rule on all economic decisions, including previews and unlisted requests.

## People behind the stories

**Start with the fiction.** Use [GM judgement during play](NARRATIVE_STANDARD.md#gm-judgement-during-play) and `privateGM.judgement` even without a matched lead. Improvise inside established history and native laws. A novel idea can use several existing actions. A glimpse, joke or possibility may need none. Keep meaningful consequences with the existing engine and preserve the player's decisions.

**Revisit what changed.** For any subject, an ordinary entity can carry separate `rumour`, `belief` and `fact` entries. Add a new account when the change matters. Attribute it and use `gm-reveal` for what a listener actually learnt in narration. Discoveries gated by an action still require that action. For a reported figure, reuse the subject ID and give the next `report` a new ID. Its `sources` can cite earlier versions and actual findings. A citation does not teach the cited facts. Track who still has the old account. A new registration can describe an old event. The private lookup gives revision, knowledge and relevant earlier accounts alongside recent material. Check the in-world date and source before deciding what happened. A summary is selective. Use the full record if the distinction affects play.

The trusted brief automatically returns a short `privateGM.connections` when there is local or topical material. The same references appear in the play and character development reads. Use a deeper read on a change of region, a new name, a lead, an old rival, a disputed position or a talent search. In `gm-turn.mjs` brief mode this can be part of the opening request.

```json
{"actorId":"a","selection":{"topics":["the forest crossing"],"worldbuilding":{"location":"reach-elaris-wilds","query":"the bridge","limit":6}}}
```

The same `selection.worldbuilding` works alone on `gm-context`. Supply an entity ID as `subject` for a particular name, house, place or publication. The optional limit is 1–24. Compare the focus with `viewerLocation`. Roads and contacts are leads. Confirm actual travel, presence, restrictions, time, knowledge, terms and consent through the ordinary owners. The lookup returns the current jurisdiction, settlements, offices, objectives, family links, nearby or associated lives, separate accounts, possible witnesses, reading locations and ranked editions. A witness can know something and decline to share it. A district can have a different ruler from its original patron.

**Regional foundations.** In compatible continental openings the Great Flourishing also establishes rural communities in Valedorn, Asteria, Dravaryn, Lythria, Elaris and, where present, Windholm Ward. Each has an outlying range, a return route, a family with a public role, an employer, two independent contacts, food, civic government, trade stock, finite commissions, a dispute and an unresolved local account. Follow links to existing capitals, houses, beasts, archives and organisations. Jobs draw wages and advance actual objectives. A service appointment confers no ancestry. A trusted `gm-register` with `{"regionalNetworks":{}}` can add compatible missing districts and publications separately. Use it only on an appropriate continental foundation. Old saves do not acquire additions through a read. Unrelated worlds can use the same authoring actions with their own people and places.

**Record the account.** Every example below is a separate `gm-register` input, using the existing request identity and current revision. Use only decisions supported by the story. Check the private references first. An existing reported name takes a subject ID. A new one takes an object. The GM can record conflicting accounts for the same ID and cite earlier facts through `sources`.

```json
{"report":{"id":"bank-witness","subject":{"id":"ash-guide","kind":"person","name":"The Ash Guide"},"location":"reach-elaris-village","source":"The second ferry pilot","text":"A guide brought the children back over the closed bridge before dawn.","anchors":["reach-elaris-clan"],"witnesses":["reach-elaris-speaker"],"tellers":["reach-elaris-speaker"],"trail":{"location":"reach-elaris-wilds","description":"Examine the footprints in the ash.","finding":"Two pairs of feet doubled back towards the old ropeway.","seconds":300,"cost":1,"dc":12}}}
```

Only named listeners who are there receive `fact-report-bank-witness` as a rumour. Include a teller only if that witness could discuss it. The resulting request still uses normal interaction. Omit the trail for a simple story. Where a check is appropriate, `trace-bank-witness` requires the account and a successful investigation at the specified place. A finding proves only its own contents. Charge elapsed conversation, investigation, travel or combat through play. A registration itself costs no world time.

**Resolve an identity privately.** First check `development.newCharacter` at the proposed location and the ordinary life, chronology, culture and native evidence. Several reports can refer to one actor. Use `actorId` for an existing individual, including one who died or moved. Use `dismissed:true` for an invented figure. Use `character` for a genuinely omitted life. Supply an account of discrepancies and relevant source fact IDs. An example of the last case follows.

```json
{"developSubject":{"subject":"ash-guide","sources":["fact-report-bank-witness"],"account":"The pilot saw a path retainer return for two stranded walkers.","character":{"id":"sorel-ash","name":"Sorel Ash","race":"beastfolk","age":42,"location":"reach-elaris-wilds","story":"Sorel spent twenty seasons guarding the outer paths. She wants the council to hear her before it names a new keeper.","gender":"woman","context":["fact-public-reach-elaris-clan"],"memberships":{"reach-elaris-clan":{"event":"biography","role":"affiliate","standing":9}},"relationships":{"reach-elaris-speaker":{"respect":54}},"training":{"discipline":"martial","years":20,"talent":"B"}}}}
```

A rank, nickname or rumour grants no powers. Distinguish established factual context from claims. Apply normal contextual household fields for earlier events, parents, birth order, personal attitudes, work, legitimate memberships, known facts and independent goals. Confirm house descent separately through `houses`. The biography is private by default. Share only justified history. An NPC's attitude gives no reciprocal opinion. Use existing appointment and succession rules for offices. If a missing clan matters, `createClan` alongside `character` accepts `id`, `name`, `seat`, `history`, optional `anchors`, a new `chief` and up to four new `kin` in contextual household form. This creates a family and a closed institution. Its treasury begins empty unless a separate, supported [economic history](#economic-histories) establishes earlier holdings. The subject joins its family and ordinary membership. Name actual parents explicitly. A failed late check leaves no partial clan.

**Prior ability.** Omit `training` for an ordinary life. Otherwise use years of actual practice and grouped talent. Optional `hours` can lower that budget. Martial, Arcane, Soul, Runic, Dimensional, Living Transmutation, Spirit Covenant and Divine Mysticism use their own historical curricula, evidence, resources and proof. A traveller can supply an earlier Dimensional `school`. Mysticism requires the local `site` and completed `consecration`. Covenant requires the appropriate grade and shared evidence with the spirit. A more advanced former partnership can be authored between two new parties with individual biographies, spirit nature, axis, talent, communion, pact and the applicable refinement and coordination records. See `linked-character.test.mjs` for worked declarations. Read `development.actorId` after registration. Use actual combat options and expression costs. Never tune a stranger to the player's stage.

**Wildlife and spirits.** Record a new reported subject as `beast` or `spirit`. Bind an existing individual with `actorId` or supply `creature` with `id`, `name`, `location`, `age`, `story` and factual `context`. For a beast supply `beast` with species, anatomy, hp, mana and attribute grounded in the habitat. A living untracked local population slot is required. For an independent spirit use `spirit` with nature and axis. Use the existing lineage, history and evolution owners for further development. Beastfolk have their own personal histories. A wild creature needs the actual personification route for personal study.

**Rankings.** Retrieve `worldbuilding.rankings`. The surviving continental youth, academy and noble house registers retain their own criteria and sources. Competition boards remain tied to their actual owners. Dated editions can follow a new talent, a sports season, a beast, a guild or a company. For another edition, register the actual result through `publicIssue` with entity links to each subject. Begin the text with the exact basis followed by printed results such as `Sealed lamps. Veyra Tal (8). Torren Vask (9).` Then use `rankingIssue` with id, series, title, source, basis, location and entries of `{subject,score,source}`. The entry source is the result publication's entity ID. Cite the last edition's entity as `previous` for an update. Equal scores tie. Readings cost time and reveal only the sheet read. Earlier imprints survive corrections. An identified name points to the same actor across publications. Use new dated results when events justify a change. No ranking automatically confers a combat grade, genius aptitude, title, office or introduction.

## The Great Flourishing

The abundant Golden Age of Cultivation uses the common calendar. Years 1–100 are the Awakening, 101–250 the Renaissance and 251–315 the Acceleration. Year 316 opens the Great Flourishing. See [What the town remembers](NARRATIVE_STANDARD.md#what-the-town-remembers) for portraying the period. The changing geography, individual histories and public accounts share the existing clock and registration records.

**Opening a world.** The generated continental Golden Age registers its local conditions, dated records and eligible living cohort after the annals. The plain calendar label in an older save changes nothing by itself. On an explicitly authorised existing Golden Age world, one trusted `gm-register` with `inputs: {"greatFlourishing":{}}` adopts the same material at the current revision. Use a normal versioned GM turn with a unique request ID. A replay returns the original receipt. A second opening is rejected. Inspect the actual registered entries. No passage, birth rolls, player rewards, world replacement or historical simulation is needed. Other calendars retain their own histories. Fully authored worlds can continue to use ordinary registrations.

**Local conditions.** Use `greatFlourishing.except` to exempt independently governed regions of Elyndra from this climate. A different local era, another world and individually surveyed ground retain their own Aether conditions. A public account can circulate beyond its place of origin. The age of a common-calendar edition can differ from local years. A person living abroad may have trained elsewhere.

Underlying land and site variation set a finite natural rise. Potential leads available density. The first wave has an initial delay of up to 88 days by site and approaches its local increment over roughly three to six years. That describes the first rise in supply, not the length of the age. Damage, demand, plants, techniques, maintained conduits and long residence keep their existing effects. Read current density before quoting paid work and potential before considering an investment. Never multiply the existing historical teaching and provision advantages again. Neither an inactive reserve nor a distant place supplies usable energy.

| Path | What to check in the current place |
|---|---|
| Martial | Physical foundations first, then intake through the awakened network |
| Arcane | Ignition, channel stability, actual mana circulation and capacity |
| Soul | Meditation, integrity and retained coherence |
| Runic | Paid charging time with the same core and input |
| Dimensional | Recovery, strain and the actual anchors and opening windows |
| Living Transmutation | Metabolic conversion, supplies and tissue compatibility |
| Spirit Covenant | Resonance, independent spirit intent, current permissions and strain |
| Divine Mysticism | Rite, sacred source and patron conditions, separate from Godhood |

Current surplus can support an eligible beast or spirit trial by one point from density 115 and two from 150. Den recovery gains at most five. Gathering qualifying raw deposits can take up to 15 percent less search time. Healthy common plant beds at 120 or more can yield an additional portion on every fifth successful collection. Check the actual available stock, habitat, reserve, effort, owner, tool, law and receipt. Movement, an idle wait, a flyer or a promising habitat cannot produce a free harvest, evolution or agreement.

**Earlier lives.** Where the continental institutions, eight native curricula and era fit, the opening registers a cohort of eight practitioners and an independent spirit in their historical generation. Their occupations, paid histories, schools, released permissions and personal knowledge remain distinct. New practitioners and returning ones use the same private `development` read. A new person can supply `location` to inspect the intended site, for example `{"development":{"newCharacter":true,"location":"era-polity-wilds","discipline":"covenant"}}`. Recheck the actual person and use the original action plans for work, teaching, training and conflict.

**Public memory.** The compact private brief includes local conditions and a small selection of relevant publications. Use an authenticated GM selection such as `{"era":{"query":"year of two harvests","limit":12}}` to follow subjects, place, edition, earlier citations, court accounts, current news arrivals and the reader’s own reputation evidence. Keep the private selection outside player panels. Read `known` separately from `discoverable`. A source can be far away. The local `targetId` is an available reading route subject to the actual action check. Printed identities do not disclose a private biography. For a regional dispute compare the archival claim with the linked local tradition. A modern retelling can have a different date from the underlying event.

**New publications.** A GM can issue a subsequent report using the existing `gm-register`. The following example illustrates the input shape. Only publish an actual account appropriate to that location and date.

```json
{"publicIssue":{"id":"open-oar-draw","location":"era-polity-capital","name":"The public boat draw","source":"Open Oar stewards","text":"The stewards invite crews to collect the new rules.","announced":{"year":316,"month":"Highsun","day":9}}}
```

A dated fact can add a new timed public reading. Beliefs and rumours require their own attributed telling. Use a fresh slug and `links` to cite earlier publication entity IDs in a correction. A report can carry `actor`, `audience` and `attitude` together for earned local standing. Only attribute public knowledge to someone with grounds to know it. A later report changes the evidence its readers hold. It cannot erase older copies, enroll spectators or decide a match. An optional `announced` date uses that place’s civil calendar. The private read marks it upcoming, today or past. Check subsequent reports before relying on an old notice. Use the existing contest, contextual action and social owners for real participation.

## Civilisations and living history

**Phase I covers settlements, civic homes and public memory.** A boat pilot from Highmere can be counted among the people standing in Windholm Ward, keep a home on the river and know very little about the Three Fires. The ward's provision district still has the same number of mouths to feed. Each record answers a different question.

### Peoples in a district

A district can record the makeup of its existing civilian population. A named ferry pilot with two parents still has a single body and stays outside these figures. Travellers, family membership and local traditions do not establish a resident's ethnicity.

A GM can supply `communityRolls` once for each counted district through the existing registration action. The district below already has 60 residents, five people away from their homes and four serving in a unit.

```json
{
  "communityRolls": {
    "river-district": {
      "resident": {"human": 32, "beastfolk/river-beastfolk": 18, "elf+human": 10},
      "displaced": {"dwarf": 5},
      "allocated": {"elf": 4}
    }
  }
}
```

Each entry counts people once. The optional slash identifies a registered subtype. A plus marks secondary ancestry, which cannot supply a second set of attributes. Use `?` for unrecorded origins. Each pool must match the existing civilian figures exactly. Registration cannot change the total or replace a prior return.

Use the GM's `peoples.population` survey for district rows and aggregate counts by geographic scope. Primary counts plus unknowns reconcile to the covered living population. Secondary and subtype totals overlap primary counts. Named actors, including people whose physical rules use the historical human default, remain separate. The private `civilisation.atlas.ties` entry distinguishes recorded origin from that fallback. It lists actual household and office links, local cultural seats and possible ancestral connections. A seat grants no knowledge, rank or loyalty.

Relocation carries the sampled group to its destination. Evacuation, resettlement, recruitment and return move existing people between pools. Anonymous growth follows the current resident mix, with deterministic proportional rounding. An unrecorded group remains unrecorded at a counted destination. Random introductions use the resident distribution including mixed backgrounds when known, subject to the requested path. Family births continue to use the parents and ordinary descent rules. No clock or gameplay randomness is spent on a survey.

### Reading a place

For a trusted GM read, select `{"peoples":{"actorIds":["another-actor"]}}` and give the principal actor separately. Look under `peoples.people[].civilisation`. A single-person read uses `{"peoples":{}}`. The private atlas is available even for people who cannot take a local action.

| Record | What it measures |
| --- | --- |
| `atlas.local.present` | Live named people and beings physically present, by origin, recorded ancestry, careers and path. An individual may follow several paths. The total counts each individual once. |
| `atlas.local.communities` | Authored settlement links for peoples and subtypes. A link establishes a presence without specifying its size. |
| `atlas.local.districts` and `cohorts` | Anonymous residents and displaced civilians at provision districts. Allocations remain separate because some may be deployed away from home. |
| `namedHomes` | Voluntary registrations, absences, newcomers and visitors with a home elsewhere. A traveller can be away from a village while still present in its province. |
| `jurisdiction` and `institutions` | Lawful sovereign, current administration, control, and organisations anchored by actual sites or offices. A visiting official has no power to relocate a government. |
| `province`, `polity`, `region`, `world`, `realm` | Totals over the corresponding mapped sites. Jurisdiction and physical geography can overlap. Habitat counts stay ecological. |
| `history` | Existing birth and displacement records, development and political events at their places of origin where recorded. A past conquest and present control can differ. |

Check `coverage` before quoting a population. A missing district leaves the anonymous count unknown. Even a registered provisioning district can serve just one neighbourhood. Never add the named tally to the anonymous roll, extrapolate a race from an absent field, infer an allegiance from ancestry or reveal the private atlas through dialogue.

### Playing a community

Each choice under `civilisation.options` belongs to one actor and revision. Submit only `actorId`, `intent` and `targetId` with the usual request envelope. Refresh after a commit. An exact retry uses the original request. The ordinary clock, health, stamina, knowledge and NPC permissions apply. No routine skill check or automatic enrolment is involved.

**A civic home.** At a settlement a visitor can read the local guest custom and choose whether to sign the roll. This declares a personal civic connection. It grants no legal citizenship, land, job, bloodline or claim on the treasury. Travel leaves the roll intact. A move needs the new local account and a current welcome from a host at the destination. The first registration survives a move or departure. Leaving a roll withdraws its sponsorships. During occupation, the roll can still be read but new commitments are suspended.

Windholm Ward leaves a place for an unfamiliar craft beside the Three Fires. Stoneridge Crossing has the Ford Table. Highmere, Luminspire, Ironwatch, Tidehaven and Silvergrove have their own ways of receiving newcomers. Other settlements use the local form or an authored public notice containing a plain narrative fact named `fact-hearth-<site>` addressed to that location. Establish custom material before the first reading.

**A visiting table.** A registered local can make a one-day offer to guide one visitor. Fear, resentment, recent violence, physical absence and withdrawal can prevent the meeting. The visitor chooses separately. A guide can introduce an ordinary round or demonstrate a way of working drawn from a path already attained. The guest learns a cultural practice, with the original training requirements still in effect.

For example, a traveller registered in Windholm Ward takes the actual road to Stoneridge Crossing, reads the Ford Table custom and accepts a resident's offer. The traveller may propose a visiting table connecting the two places. The local host can decline or second it. Both need to be present. The proposal lasts a day. A successful second creates one lasting community record for that direction and a teachable public account. Other people can seek it out after the founders leave. Establishing a table never automatically establishes an embassy, treaty or trading route.

**District work.** Ask what the district needs before choosing a shift. Stock, production, displacement, infrastructure, terrain, stability and grievances matter. A volunteer can rehearse a crew or work a shift. A prepared crew helps up to two other workers within seven days. A present guide who can cover the whole shift saves a visitor two minutes of orientation. Limit each person to one shift per day across places and disciplines, and each district to one successful aid shift per day. Aid raises stability by one up to 90. Food, wages, infrastructure repair and military mobilisation remain with their existing owners.

| Practice | Visiting lesson | Useful district work |
| --- | --- | --- |
| Ordinary | Walk the local round | Door-to-door checks |
| Martial | Turn with a load in a narrow lane | Rotate carriers on damaged stairs |
| Arcane | Check sight lines by lantern shadow | Inspect measuring tables near supplies |
| Soul | Keep a witness's own account distinct | Separate testimony during disputes |
| Runic | Read an unfinished border | Mark safe approaches in chalk |
| Dimensional | Check the return independently | Find routes wide enough for litters |
| Living Transmutation | Fit a carrying frame | Separate spoiled provisions |
| Spirit Covenant | Wait for an answering call | Reach scattered households |
| Divine Mysticism | Separate shelter from worship | Hold an open hearing without vows |

**Living history.** A dated opening, a disputed earlier account and a present office have different authority. A reader may study a public source, travel, and deposit an attributed copy at a second settlement. A second person must consult it to learn it. Ask about the Three Fires accords in Windholm, or compare the opening chronicle with an older oral tradition. A copied belief remains a belief. A copy has its own identity and cannot substitute for a permit, technique, private biography or a formal political dispatch.

### Design references for Phase I

The [UN census management handbook](https://unstats.un.org/unsd/publication/seriesf/series_f83rev2en.pdf#page=43) informed the separation of physical presence from a usual home. The Metropolitan Museum of Art's accounts of [Old Assyrian merchant communities](https://www.metmuseum.org/essays/the-old-assyrian-period) and [long-distance trade routes](https://www.metmuseum.org/essays/trade-routes-between-europe-and-asia-during-antiquity) informed the treatment of visiting communities, local services and records carried between towns. The guest rolls, customs and costs are original to Elyndra. The numerical values are provisional.

### Homelands and cultural territories

**Phase II.** In Windholm Ward a copyist leaves the fourth space on the Three Fires roll for a craft brought by a stranger. At Stoneridge Crossing children sing the passage mark first. Ask who has to wait on the bank when the last cart is late and the dispute behind the song becomes clear.

Use `peoples.people[].civilisation.atlas.local.homelands` for the current place. A trusted GM can request `{"peoples":{"homelands":true}}` for the wider map under `peoples.homelands`. The map follows actual places, provinces, court forms, delegations, administration and occupation. A district alias points to its settlement. A named neighbourhood has its own voice within a city. A settlement without a proven sovereign can still keep a tradition.

| Where to start | People and institutions to explore |
| --- | --- |
| Valedorn | Reedwalk's river Beastfolk and human boat crews and the households of Orchard Row keep different measures of a fair share. Halfling bakers can disagree with both the millers and one another. |
| Asteria and Glassreach | Dwarf and human workshops at Stonecourt display a failed pane beside a finished one. The Faceted Ledger links a lost Builder reading room with a copy kept beyond the rift. Neither a surviving Builder nor a connection to the Glitch can be inferred from a page. |
| Dravaryn | Orc, dwarf and human families in Hearthward keep a second roll for households travelling without banners. Memories of Darijjk and an old war take different forms at the pass and at a kitchen table. |
| Lythria | Goblin, halfling and human port households pass a signal between shifts. Dragonkin observers keep storm charts for the missing, including shells that merchants would rather fill and sell. |
| Elaris | Elven grove tenders and sanctuary households train stairways into living wood. A new household can choose the final approach. Who has a voice when the orchard itself moves? |
| Windholm and the frontiers | The Ward and the ford share Three Fires. A second tradition at Stoneridge protects a traveller's right to leave their origin unnamed. Frontier villages and towns can share a measure across political borders while disagreeing over access to stores. |

Use a seat's `tension` as a possible local disagreement. Only the public account can be learned by visiting. A group's connection with a place describes its history. Obtain actual headcounts from the atlas, personal affiliation from a decision and powers from the character's own path. A remembered seat allows historical study. Occupation, a hostile territorial guard or destruction can suspend live participation. A loss of access never deletes an earlier reading.

#### A travelling circle

1. In the existing `civilisation.options`, choose `homeland-visit` for a local tradition. The visitor learns a dated account. They can use the existing `memory-deposit` at a different settlement. A reader of that copy gains its history without joining a local branch.
2. For recognition, the applicant uses `belong-ask`. A willing member, signed resident or locally attached representative who also knows the tradition can use `belong-vouch`. The applicant independently accepts or declines. A request or sponsorship lasts one day. Either side can withdraw its own offer. A person can belong to several traditions, dissent while remaining a member, return to public duties or leave.
3. After actual travel, a willing representative admitted at an established seat can make a `homeland-offer` at a different settlement without that tradition. A local hearth keeper decides whether to host it. An offer expires after one day. A circle opens for thirty days and can lapse or return. A temporary branch cannot seed a chain of further branches.
4. The original host can learn the account and use `homeland-endow` if the two settlements already share the corresponding visiting table. Found it through the ordinary hearth invitation, proposal and second if necessary. The circle can now outlast its founders. The agreement leaves land rights, residence, population, employment, citizenship and political authority with their existing systems.

#### What participants can teach

Use `workshop-prepare` after learning the local custom. An ordinary maker can teach the missing beat. An attained practitioner can prepare a form from any allowed path. Nearby demand and voluntary representation can each add a place. A relevant trade skill can shorten preparation. Each maker gets one setup per rolling day. A station normally lasts twelve hours, capped by the circle's closing time. These durations and effort costs are provisional.

| Source of training | Exercise open to a visitor |
| --- | --- |
| Martial | Climb a yielding stair with a level bowl while leaving room for another carrier. |
| Arcane | Distinguish a moving shadow from the true fill mark on a grain measure. |
| Soul | Exchange the pauses between a petition and its answer and listen for the shift in blame. |
| Runic | Read the open exit in a broken, uncharged border. |
| Dimensional | Fold a route around a missing bridge and trace the return independently. |
| Living Transmutation | Compare carved grips and the amount a scoop can carry. |
| Spirit Covenant | Lay out two independent approaches to a meeting place. |
| Divine Mysticism | Set aside a lamp for a mourner who wishes to take no vow. |

An attendee spends their own time and effort using `workshop-attend`. The exercise becomes a sourced cultural fact. The pupil can later set up a single place with `workshop-pass` at another familiar seat of the same tradition. Attending and passing on an exercise never confer native attainment, a pact, divine authority or a path the body cannot use. A Builder can pass along a street exercise learned from an Arcane practitioner and still be exclusively Runic.

#### Adding a society

Use the existing GM registration with `inputs.culturalHomelands` to anchor a new society to established places and institutions. An anchor is the place itself or a directly linked entity. Use the same ID for all local versions of a tradition. A seat may be a `heartland`, `shared`, `frontier`, `diaspora` or `lost-seat`. The people list accepts existing and registered species and can be empty when origins are unknown. This example assumes the listed place already exists.

```json
{
  "culturalHomelands": {
    "last-sheaf": {
      "name": "The Last Sheaf",
      "peoples": ["halfling", "goblin"],
      "seats": {
        "valedorn-capital": {
          "role": "shared",
          "anchor": "valedorn-capital",
          "institution": "Millers of the Lower Stream",
          "custom": "The last sheaf hangs from the mill wheel until every village has sent a hand.",
          "tension": "Whose hand will the weir keepers count?"
        }
      }
    }
  }
}
```

#### Design references for Phase II

[UNESCO on seasonal pastoral journeys](https://ich.unesco.org/en/RL/transhumance-the-seasonal-droving-of-livestock-01964) informed the distinction between a visiting community and an enduring home. [FAO on the Ifugao terraces](https://www.fao.org/giahs/around-the-world/detail/philippines-ifugao/en) informed the connections between forest, irrigation, settlement and shared work. [UNESCO on Quanzhou](https://www.unesco.org/en/creative-cities/quanzhou?hub=80094) informed the use of overlapping port traditions. The histories, institutions, mechanics and timings here belong to Elyndra.

### Nations, civilisations and dynastic history

**Phase III.** Ask who keeps a road open in Windholm Ward and a reader may start with the Three Fires accords. At Stoneridge Crossing the first question is who gets the last cart across. A regent can hear disputes about shared stores. That office gives the regent no right to open a family's private teaching.

#### Seeing the country from different places

The trusted GM request `{"peoples":{"nations":true}}` returns `peoples.nations`. Request the full survey when a country, house or transfer matters. An ordinary conversation needs only the participant's local `civilisation` record.

| Private record | How to use it |
| --- | --- |
| `polities` | Follow each recognised sovereign through its provinces, court forms, delegations and occupied sites. Compare administrative authority with the institutions actually present. A realm settlement can have its own government. A crossing or commercial contact alone gives a kingdom no jurisdiction over it. |
| `present`, `cohorts`, `livelihoods` | Read named individuals and civilian registers separately. Check provisions, displacement, infrastructure and grievances before describing conditions. |
| `teaching` and `present.paths` | A school may offer a path that nobody in the street practises. A passing master may have no local school. Check access, attainment, family restrictions and current resources with the original owners. |
| `traditions`, `peoples`, `legacy` | Find shared practices, competing local interests and references to real archival material. Preserve the status of a belief or rumour. |
| `lines` | Compare current officeholders, families, candidate standing, vacancies, nominations, treaties based on marriage and completed transfers. `reigns` leaves unknown dates open. A death can end a term before the next holder takes office. |
| `lines[].chronicles` and `sources` | Read earlier accounts alongside their origin, period and disagreements. Historical figures recorded only in a chronicle do not become living actors. |

A household can value its own record more than an official account. In Valedorn, ask who paid for the ferry pilot's seat at the lists. In Asteria a workshop family can name the hands behind a royal exhibition. Dravaryn's provisioners and officers have different memories of the same column. In Lythria the cost of carrying cargo inland matters to the ending of a port pageant. In Elaris a grove hearing can leave room for an absent voice.

#### A transfer of office

Use `civilisation.succession` for a present decision maker. Submit its `actorId`, `targetId` and political `intent` with the normal request envelope. Refresh after every decision. Existing authored opportunities retain their location, disclosure, eligibility and price. For a hereditary body without a route, the engine can offer a nomination at a documented seat to a qualified head who knows the institution. A council without a succession law gains no dynasty.

1. `nominate-successor` records the incumbent's choice. The holder keeps authority. The incumbent can cancel a pending nomination.
2. The named individual can answer with `accept-succession` or `reject-succession`. An autonomous NPC weighs ambition, caution and their relationship with the incumbent against competing goals. A nomination cannot answer itself. Preserve an explicitly chosen response.
3. Acceptance transfers the existing institutional role and records both holders, the role, the time and any vacancy. A declined nomination leaves the office unchanged. Follow seniority only where the house actually uses it. Equal claims can leave an office vacant.
4. Public news uses the existing annals and their delivery rules. A capital clerk can report that the office changed without publishing private identities. Uninformed characters have no new knowledge until they receive an account.

#### Reading and carrying history

Use the usual actor-bound `civilisation.options` attempts. All have time and effort costs. No ordinary study action needs a skill roll.

- `nation-country` reads a local account. Travel and study a second place under the same sovereign to compare the two with `nation-compare`.
- `nation-law` reads the seat's public succession rule. `nation-lineage` compares that rule with an already learned court custom or a directly studied public family source. At Windholm the Three Fires record can be studied through `memory-study`.
- `nation-transition` traces an actual handover after personal receipt of the local annal. `nation-chronicle` follows a deposited history. A rival tradition remains a belief. It cannot establish ancestry, create an office or enter the register as a verified fact.
- `archive-edit` prepares a draft from a directly studied factual document. The editor may withdraw it. A second reader who studied the same source independently has seven days to check the transcription at the original desk. The two people decide separately.
- `archive-read` consults a checked edition. A checker or subsequent reader can travel and lodge one copy per receiving desk using `archive-carry`. Hearing the words through a lesson gives no right to certify or carry a copy. An occupied or inaccessible desk can suspend work without deleting its old records.

| Preparation | What the edition preserves |
| --- | --- |
| Ordinary clerk | The offices named in each passage |
| Martial | Changes of command and missing steps in a guard drill |
| Arcane | Which titles and names line up on translucent leaves |
| Soul | Witness testimony distinguished from later narration |
| Runic | Seal impressions, with gaps where seals are missing |
| Dimensional | The order of travel across a folded route |
| Living Transmutation | Distinct lines of descent, adoption and service |
| Spirit Covenant | The difference between an offer and an answer |
| Divine Mysticism | The difference between a dedication and an act of government |

Native preparation requires an attained, permitted path. The public exercise is unpowered. Reading it confers no new discipline, cultivation progress, divine mandate or political standing. The seven-day review period, effort costs and default timings remain provisional.

#### Adding earlier dynasties

Use `gm-register` with `inputs.dynasticChronicles`. Anchor each entry to an existing country or institution and a connected place. Optional `house` must serve the named body. The period is a historical label. `after` orders connected accounts even when exact years are unknown. A disputed tradition uses `disputes` to identify the earlier account. A reader needs that source first. Entries can describe a foundation, reign, interregnum, compact or tradition. Only a reign can name a historical holder.

The following example is fictional and has no effect unless registered.

```json
{
  "dynasticChronicles": {
    "mill-roll": {
      "org": "valedorn",
      "house": "valedorn-royal-house",
      "site": "valedorn-capital",
      "period": "Years of the swollen ford",
      "kind": "reign",
      "holder": "The Ferry Queen",
      "title": "The mill roll",
      "account": "The queen paid the pilots in toll shares."
    },
    "winter-oars": {
      "org": "valedorn",
      "site": "valedorn-capital",
      "period": "Years of the swollen ford",
      "kind": "tradition",
      "disputes": "mill-roll",
      "title": "The pilots’ winter song",
      "account": "The pilots say they received a bench at court in place of the toll shares."
    }
  }
}
```

#### Design references for Phase III

[UNESCO on the Annals of the Choson Dynasty](https://www.unesco.org/en/memory-world/annals-choson-dynasty) informed the organisation of histories by reign. [UK Parliament on the Act of Settlement](https://www.parliament.uk/about/living-heritage/evolutionofparliament/parliamentaryauthority/revolution/overview/actofsettlement/) informed the separation of descent from the law governing an office. [The Metropolitan Museum of Art on Benin court plaques](https://www.metmuseum.org/art/collection/search/310752) informed the use of craft and display to preserve political memory. Elyndra's own laws, calendars, institutions and personal paths determine the results in play.

### Historical wars, fallen empires and ancient legacies

**Phase IV.** A Windholm copyist lays three bowls on the steps and gives a pupil enough silver to mend one joint. Which household lost its water first? At Stoneridge Crossing a reader of the same imperial tradition starts with a different problem. How does the mason get a replacement stone out to the middle pier? A traveller who studies both can compare them. The evidence for what the First Empire actually built still lies at its sites.

#### Choosing the right record

Ask for `{"peoples":{"legacies":true}}` through the trusted GM context when the older world matters. The response in `peoples.legacies` is private. An ordinary scene only recalls the local titles the participant has studied and marks uncertain accounts as beliefs. Leave investigations, testimony and decisions to the people involved.

| Private view | What it establishes |
| --- | --- |
| `civilisations` | The First Empire, Astral Civilization, Iron Kings, Serpent Dynasty and First Dragons each have a question, local accounts and links to surviving evidence where it exists. The builders of the Rootbound Vault remain unidentified. A teaching site can be far outside an ancient power's reach. |
| Origins, transitions and remnants | Follow existing era archives, successor accounts, physical remnants and guarded surveys. Preserve any uncertainty over attribution or dates. |
| `wars.claims` and `wars.preparedness` | Check whether a claim expired, a warning was sent or a reserve was raised. A planned campaign has no battle history. |
| `wars.campaigns` and `wars.annals` | Trace actual sides, fronts, changes of control, receipts of displacement, dated declarations and settlements where recorded. A current district roll describes people today. It cannot establish past war deaths. |
| `wars.earlier` and `wars.memorials` | Compare the hill feuds before the Three Fires accords with later teaching and protection arrangements. Follow registered conflicts, proposed interpretations and completed local memorials through their original sources. |

Use `peoples.people[].civilisation` for the individual. Select an offered `actorId`, `intent` and `targetId` and make one normal request. Refresh the options after a change. Civic work spends the quoted time and available effort without an extra skill roll. The separate `expeditions` list uses the actual archaeology checks.

#### From a local account to a public memorial

1. A visitor can take `legacy-read` at an open venue or `legacy-account` for a GM-authored source. A reader who has visited two places can take `legacy-compare` there for two established accounts of the same legacy. A disputed version remains a belief. It can be preserved in a memorial alongside a conflicting account.
2. For Windholm, study `fact-windholm-three-fires` and `fact-era-polity-authority-lineage` through the existing public history desk. For a registered conflict, consult two original accounts. For recent events, use personally known notices delivered locally, including a declaration and its later truce. An existing frontier reserve may be paired with its corresponding declaration.
3. One person uses `remembrance-pair`. A different reader with independent access to both sources can use `remembrance-second` within three days. The first reader can withdraw. Matching observations of displaced or deceased civilians preserve a dated register with no assumed cause.
4. Others can hear the inscription locally using `remembrance-hear`. The listener learns that inscription alone. Disputed inscriptions remain disputed. No proposal settles a claim, changes allegiance or awards authority.

#### Evidence, investigation and reuse

Anyone eligible at the five original digs can survey, record and interpret under the original rules. A careful survey takes longer. A risky one retains its particular injury hazard. Entrance, anatomy, inscription, language, travel, recovery and deposit still use their existing owners. Each additional investigator has their own attempts. The whole expedition shares the same finite stock. A local lesson cannot open a chamber.

At the source, `inquiry-study` records a paid observation of an established reading, inscription, survey or interpretation. An earlier local account saves three minutes orienting a field study of a related ruin. A two-place comparison saves six instead. The original discovery check is unchanged. Source type, scholarship and attained practice affect the quote. The investigator must still have access for the full duration.

| Method | What the researcher examines |
| --- | --- |
| Ordinary | Dates and gaps in the chain of custody |
| Martial | Movement, loads and breaks in formation |
| Arcane | How changing light alters what is visible |
| Soul | Attributed testimony and additions by later speakers |
| Runic | Missing strokes and incomplete circuits |
| Dimensional | Extent, scale and missing spans |
| Living Transmutation | Wear, seams and replacement materials |
| Spirit Covenant | Undertakings, responses and unanswered requests |
| Divine Mysticism | Observances and the dedications they preserve |

A person may offer a study for a day with `inquiry-offer`, or withdraw it. Another willing investigator with a study of the same source can use `inquiry-check` to replicate a method or compare different ones. Both have to be present. A hybrid cannot check their own work. A study grants no technique, spirit assent or divine endorsement. Godhood remains separate.

Either researcher may take checked work to a district and use `steward-offer`. A different resident on that civic roll can accept with `steward-adopt` or decline within one day. A trial responds to the local need for provisions, resettlement, repairs, testimony or household rounds. It saves five minutes on each of up to three matching service or preparation shifts over fourteen days. Coverage must include the full original quote. A changed need suspends the saving. The same source can fund only one trial there. Daily limits, service effects, wages and physical stocks retain their existing rules. The costs and durations are provisional balance settings.

#### Adding a past without rewriting the present

The following illustrative `gm-register` input adds an extinct polity and competing accounts of a conflict to a world with the listed venues. These examples are absent from Ren's save. Use established organisations or recognised historic powers for the sides. Optional successors link to current organisations. Registration creates no troops, territory, citizenship, personal knowledge or backdated turns.

```json
{
  "legacyRecords": {
    "legacies": {
      "reed-empire": {
        "name": "The Reed Empire",
        "period": "Before the banks divided",
        "successors": ["valedorn"],
        "accounts": [
          {"site":"valedorn-capital","title":"The western toll","text":"A toll board lists the ferrymen who maintained the western landing."}
        ]
      }
    },
    "wars": {
      "war-of-the-fords": {
        "name": "The War of the Fords",
        "period": "The last Reed winter",
        "sides": ["reed-empire","first-empire"],
        "accounts": [
          {"site":"valedorn-capital","title":"The gate","text":"The fort ledger dates the closing of the gate to frostfall."},
          {"site":"aurevane-estate","title":"The crossing","text":"Families from the ford remember a much earlier closing.","belief":true}
        ]
      }
    }
  }
}
```

#### Design references for Phase IV

The [National Park Service guide to archaeological context](https://www.nps.gov/articles/000/what-is-archeological-context.htm) informed the distinction between where an object was found and what a later reader infers. [Imperial War Museums on researching memorials](https://wmr.iwm.org.uk/help/research) informed the use of local sources and incomplete registers. [ICCROM on shared conservation decisions](https://www.iccrom.org/sites/default/files/2018-05/sharing_conservation_decisions_2018_web.pdf#page=61) informed the role of residents in deciding how to use surviving practices. Elyndra's own campaign bible, historical records and physical sites supply the setting.

### Population growth, migration and generational change

**Phase V.** A family may ask to leave Windholm Ward after a poor season. Someone at Stoneridge Crossing must have room for them. An invitation can lapse while the host is still on the road. Even after the journey, a household that lost its home may still need shelter. Use these consequences when the people and their circumstances enter play. No census action is required for everyday conversation.

#### Reading the population

Use the trusted GM selection `{"peoples":{"population":true}}` for a private survey. Read `peoples.population` when comparing places or checking a family line. Ordinary play uses the relevant participant's `peoples.people[].civilisation` and the existing compact scene. Fresh options supply an actor, intent and target for one paid action.

| View | Interpretation |
| --- | --- |
| `totals` and `scopes` | Compare registered districts, current named presence and declared civic homes separately. Provinces, sovereign territories, regions, worlds and realms can overlap. Never add them together. A place without a roll has unknown coverage. |
| `districts` | Check housing places, food, displacement, occupation, instability, recorded changes by civil year, directions of movement and age groups still receiving support. A household arriving in one district leaves another. |
| `named` | Follow actual lifecycles, ancestry, caregiving, wards, children, known arrivals, personal paths and attributed stories. Named ages and adulthood use the existing clocks and racial profiles. Typical lifespan reflects attained vitality and makes no appointment with death. |
| `migration` | Look for an eligible road, space at the destination, pending requests and the latest completed passage per corridor. The signed petitions and action history preserve the individual decisions. |

**Counting change.** A roll contains residents, displaced people and outstanding allocations. Some allocated people can be deployed or lost and still carried on their unit's books. Check the military register for their status. Never combine anonymous rolls, named visitors, civic registrations or ecosystem counts into a single population estimate.

The first new demographic event opens a district history with its existing balance. Previous totals for births and recorded deaths remain intact. From then on, the opening balance plus births and arrivals, less recorded civilian losses and departures, must equal the current roll. Becoming displaced, returning home and leaving the support period change classifications without creating people. The books use elapsed 365-day years. In a local story use that place's calendar.

**Growing up.** The established 180 qualifying days, real food, three-day reserve, housing, stability and control still govern growth. Each new anonymous cohort keeps its original birth day through relocation, displacement, rehousing and chartered settlement. A group takes a proportional whole-person share of supported residents. Remainders are assigned by the largest outstanding shares. Newly recorded dependants count for housing and food immediately. They stay out of the recruitment pool and the base for further births during a provisional 18-year support period. District production remains the household economy's aggregate yield. No age is assigned to previously unclassified residents. Named people's biology, consent, advancement, professions and family decisions retain their own rules.

#### A household journey

1. A host on the destination's civic roll uses `migration-invite` if the district has room and supplies. A prepared welcome desk can save five minutes once per route for that plan. The host must travel to the source in person.
2. Another registered resident at the origin can lodge a voluntary `migration-petition` for up to four anonymous people, giving displaced households priority. Neither step moves anyone. The host or sponsor can withdraw support under the local rules.
3. A separate treasury officer uses `migration-hear` to consult the petition. An officer can decline. Only the officer who heard the petition can authorise `migration-dispatch`. NPCs weigh the request alongside other responsibilities on their own turns.
4. The existing travel and civilian systems check the route, inspection time, authority, border permissions, housing and supplies. The journey spends actual time and provisions. The officer stays at the desk. Only a successful passage can open a migration-triggered event. The invitation lasts seven days. After a passage both districts observe a provisional thirty-day interval before another voluntary move through this process.

These invitations use open, ordinary public walking roads within a world. Foreign invitations also require treasury authority at the destination and a suitable active treaty on the road. Authored programmes keep their corridors. Crossing a rift or changing realms still requires the appropriate existing travel mechanic. A named traveller can choose a home through the separate guest roll. Neither migration nor a guest roll grants citizenship.

#### Meeting the newcomers

A local volunteer can use `welcome-prepare` for seven days of arrival guidance. Another person can consult the posted directions through `welcome-consult`. A displaced group keeps its status until separately housed. An eligible officer other than the preparer can use the arrangements once through `welcome-rehouse`. The usual resettlement order still determines the number housed, consumes grain and protects reserves. A method changes organisation time. It casts no spell and confers no training credit.

| Preparation | Practical arrangement | Minutes saved on rehousing |
| --- | --- | ---: |
| Ordinary | Match the household's half of a door tag to the lodging desk | 5 |
| Martial | Leave a turning lane for paired litter bearers | 9 |
| Arcane | Check the visibility of lodging marks in low light | 7 |
| Soul | Give people a way to answer a public call privately | 8 |
| Runic | Set a chalk guide apart from active seals | 12 |
| Dimensional | Show overlapping floors on a folded plan | 11 |
| Living Transmutation | Fit sleeping quarters to varied bodies | 10 |
| Spirit Covenant | Provide a second reply cord for a willing companion | 6 |
| Divine Mysticism | Offer shelter without a religious vow | 5 |

Only attained and individually permitted methods appear. A hybrid can choose an approach. The same worker and desk limits apply across methods. Godhood remains separate.

#### What one generation tells the next

A child may remember a crossing differently from the parent who walked it. A reader can ask an older parent, caregiver, former teacher or local elder about an account they actually know. Use `generation-ask`, then allow the other participant to decline or use `generation-tell`. Ordinary speech and all eight trained forms are available according to the teller's abilities. The listener may refuse or use `generation-hear`. Either side can withdraw its own outstanding request or offer. Each response window lasts three days.

The listener gains an attributed retelling. The source remains unlearned until independently consulted. After visiting the original desk, `generation-compare` can connect the two versions. A later telling by that reader saves three minutes and keeps the chain of speakers. A disputed account keeps its uncertainty. No invitation determines Ren's reply.

#### Design references for Phase V

[US Census Bureau on demographic change](https://www2.census.gov/programs-surveys/international-programs/events/stiph/components-of-demographic-change.pdf#page=1) informed population accounting. [ONS on cohort projections](https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/populationprojections/methodologies/methodologyusedtoproducethenationalpopulationprojections/pdf#page=2) informed tracking successive age groups through movement. [UNHCR's glossary](https://www.unhcr.org/glossary/) informed the distinction between moving and finding a lasting home. The numbers above are game balance choices. The places, family relationships, powers and available roads come from Elyndra.

### Living-world integration, historical consequences and balance

#### The two hands of Windholm

Suppose a parent tells a child why the copying desk leaves a doubtful reading open. The child hears the parent's version. A visit to the desk and a comparison with the original give that listener a practical way to check a shelter roll. If the listener later chooses to prepare a route, that experience can help a few more people keep their homes. Another worker has to bring their own experience. The parent can refuse to tell the story and the child can refuse to listen.

This example describes possible play. Installing these rules leaves the conversation, personal histories, clock, people and settlement rolls where they are.

#### Finding what changed

Use the trusted GM context selection `{"peoples":{"history":"local"}}` for the current actor's location or `{"peoples":{"history":true}}` to follow events across the world and its registered realms. The answers under `peoples.history` come from existing records.

- `earlier` keeps accounts such as the First Empire, old conflicts and dynastic histories in their own periods. Surviving sites and places that hold readings can be different.
- `events` orders actual changes by revision. One handover can carry an official notice, succession and several dated arrivals. The local view keeps the original place and the date the news arrived. A household movement links both ends of the road. A military or terrain shock can leave displaced residents even if the attacker failed.
- `districts` shows the current roll, changes in the anonymous population, local trials and remaining shelter. Named births and deaths stay separate. A damaged ward today cannot establish the death toll of an earlier war.

Ordinary turns skip this survey. `civicLife.remembered` can recall up to three local accounts that the individual already knows. A checked telling still belongs to its teller. Private notes and official totals stay out of other people's recollections. Let a scene draw on information that has reached those present.

#### How a community prepares

At a populated district under its founding authority, find `recovery-prepare` in the participant's existing `civilisation.options`. Submit the quoted target as an ordinary `attempt`. The actor must be free to work, on site and able to finish within the civil day. Daily service and shelter work share a shift. A hybrid uses a single method. Guarded sites, occupation, destroyed ground or missing infrastructure block preparation. A volunteer can still help through other available relief channels under their own rules.

| Practice | What the crew rehearses | Best fit | Minutes | Stamina | Base places |
| --- | --- | --- | ---: | ---: | ---: |
| Ordinary | Paired doorways | Neighbourhood rounds | 55 | 7 | 7 |
| Martial | Changing litter bearers on stairs | Damage | 40 | 10 | 8 |
| Arcane | Reading ration marks in ward glare | Provisions | 45 | 6 | 7 |
| Soul | Private roll calls | Grievances | 48 | 5 | 7 |
| Runic | Access around broken seals | Damage | 51 | 8 | 8 |
| Dimensional | Detours around closed thresholds | Displacement | 44 | 8 | 8 |
| Living Transmutation | Separating stores for different bodies | Provisions | 49 | 7 | 8 |
| Spirit Covenant | Finding another entrance with willing companions | Displacement | 42 | 6 | 6 |
| Divine Mysticism | A refuge signal across shrines | Grievances | 52 | 4 | 7 |

The native forms require actual attainment and permission to use that path. These exercises use trained observation and physical work. They spend time and tracked stamina, require no skill roll, confer no advancement and invoke no supernatural power or divine assent. Godhood remains separate.

A match to the current district need adds two places. A worker who can draw on an earlier lesson adds one quarter of their own adjusted places, rounded down. The most recent matching source counts once.

- A workshop pupil can carry an exercise across borders when it fits the need. Knowing its name or having hosted the table is insufficient.
- A reader can use a checked edition where they read it, using the edition's method. A researcher can use their own peer-checked field method at the site.
- A listener who also studied a factual source can use their comparison in its place of origin. A disputed tradition remains a belief.

The first shift opens seven days of coverage. Up to three different workers can contribute once each, with no extension for late arrivals. Each contributes ten percentage points of coverage. On a front the watch spends its own supplies first. Shelter can then prevent up to the covered share of residual displacement, limited by the remaining places. Small fractions carry into the next incident in that term. Used places stay spent. The same rule covers regional and world damage where the ground and some infrastructure survive.

For example, with 34 exposed residents and two contributors, six can stay housed on the first incident if six places remain. The other 28 become displaced. Damage, political grievances, lost provisions, military casualties and deaths retain their own outcomes. Existing displaced families still need actual aid, travel or rehousing. All durations, percentages, effort values and crew limits are provisional balance choices.

#### Independent responses

NPCs may answer a visiting table proposal, sponsor someone they know, check a proposed memorial or consider a trial. Actual hardship, a trial or a trusted volunteer already at work can prompt a response. Local ties, available evidence, trust, resentment, energy and other commitments matter. A treasury officer can prioritise rehousing over a volunteer shift. Only the action the planner selects is charged. Inspecting a place or advancing the date grants no shifts and answers no invitations.

#### Design references for Phase VI

[UNESCO on living heritage](https://ich.unesco.org/en/safeguarding-00012) informed the distinction between keeping a record and passing on a practice people can use. [UNDRR on the Sendai Framework](https://www.undrr.org/implementing-sendai-framework/what-sendai-framework) informed the separation between community preparation, public authority and response after damage. Elyndra supplies the histories, native laws and game values.

## Peoples and cultures

A body, a school and a home answer different questions. A river Beastfolk child brought up by a Stonecourt surveyor might know the ridge signals without being able to climb the path. A Builder who studies the signals can teach their meaning without learning the surveyor’s personal power. People who grow up together can disagree about who deserves credit for keeping the pass open.

### At the table

Ask for `gm-context` with `selection: {"peoples":{"actorIds":["other-actor"]}}` and the principal actor’s ID. The trusted response groups the two people, their distinct body profiles, actual ancestry and mixed expressions, known cultural accounts, personal biographies, current location and available approaches to rehearsal. An empty `peoples` object focuses on the principal actor. Optional `beastAncestry` and `divineSeed` refer to registered sources. The demigod profile describes an overlay, never evidence of a bond. The baseline species rules cover older mortals whose body defaults to human. Wildlife, divine beings and spirits retain their own identities and progression.

Use a profile’s ways as possible local examples. Use knowledge and established biography to decide what this person actually remembers. A person’s appearance cannot identify their religion, character, loyalty, craft, intentions, clan or upbringing. An account in a library is not necessarily true. Knowing an account gives nobody permission to tell another character’s private story.

To arrange a performance in a suitable place, set the principal actor to someone present and use one of these selections.

```json
{"peoples":{"tradition":"three-lights"}}
```

```json
{"peoples":{"tradition":{"name":"The Ninth Ferry","text":"Everyone on the bank holds a lamp below the knee until the ferryman counts the missing boat.","seconds":150}}}
```

The first requires Windholm’s actual Three-Light record and the local ward. Other examples include `ferry`, `graft`, `mantle`, `stacks`, `tracks` and `witness`. Choose a relevant encounter or make a new one. Publishing a public account does not place a particular troupe in a town, establish that an NPC attends, or decide how the audience responds.

1. Read `peoples.proposal`. Nothing has happened yet. Submit only its `intent` and `inputs` in an ordinary authorised GM registration with a fresh request ID.
2. A willing visitor can take the returned `attempt` at the current revision with their own actor ID and a new request ID. The existing public notice action spends time once and teaches only that visitor. No check, cultivation reward or permanent permission to teach follows. Local GM context lists available gatherings.
3. For a known account, use `{"peoples":{"rehearsal":{"fact":"fact-culture-depth-windholm-performing-arts","discipline":"martial"}}}`. Register and attempt only on the actor’s choice. Ordinary rehearsal is open without enrolment. Each enrolled path has a distinct way to practise the account with real time and physical effort. It is an unpowered exercise. Use the native action for an actual technique. A witnessed movement in a hunt, orchard dance or reed crossing can also inspire a voluntary fighting drill with its normal costs and checks.

The same proposal functions are available through `cultureEncounter` and `culturePractice` in the engine. No registration, claim of attendance, or new fact is required to use a practice the actor already knows through an existing fighting exercise.

### Passing on a custom

A Windholm player might teach a dockworker how to make three shadows with two hands. Another learner could take the trick home, change the rhythm and start an argument about which lantern goes out first. Track who actually learned the account. Make a new public tradition for a genuine local variation.

Use the prospective teacher or learner as the principal actor and request a proposal through `gm-context`. For example, with a willing visitor present and a knowledgeable teller, use the following selection.

```json
{"peoples":{"lesson":{"teacher":"teller","student":"visitor","fact":"fact-culture-depth-windholm-performing-arts","discipline":"martial"}}}
```

Inspect `culture.teachable` first. Follow the registration and attempt steps above, using the initiator’s controller. The other participant must be an independent NPC. Both must still be present and able to participate. NPCs weigh their relationship, caution and interest. NPC teachers also need permission to share that particular account. Ordinary storytelling works without a discipline. To use a specialised demonstration the teacher must actually practise that path.

Both people pay effort over the same interval. Only the pupil learns the account. No technique, control over a partner, cultivation progress, hereditary gift or permission for an NPC to repeat it passes with the story. A later demonstration of real power goes through its own discipline. A mortal can deliberately recall a known custom for 60 seconds and 3 stamina to focus attention for 10 minutes. This is available to humans on the same terms as other people.

### Ancestral gifts and evolution

Read `peoples.people[].ancestry` in the private GM response for the individual’s current options, gift, evidence and remaining requirements. Keep private histories and future possibilities out of narration. Training offers the actor's choices. Combat offers eligible invocations. For an option, submit only its `actorId`, `targetId` and `intent` in the normal request at the quoted revision. Refresh after any intervening action. Each NPC makes its own decision. A prepared combatant may choose to invoke after witnessing a threat. The tactical choice weighs the likely use, time, remaining stamina and disposition against an available strike. It never volunteers a follower, chooses a permanent form or spends someone else's turn.

| Choice | Time | Stamina | Result |
| --- | ---: | ---: | --- |
| Invoke | 6 s | 8 | One active gift for 300 s plus 60 s per level of control |
| Temper | 90 s | 5 | One exercise per invocation, up to three levels. Later exercises require demonstrated experience |
| Lend | 30 s | 6 | A present adult follower commits their own Wrath to one recognised leader for up to an hour |
| Withdraw | 1 s | 0 | The follower ends the commitment. Previously spent effort stays spent |
| Evolve | 600 s | 25 | Choose the earned form permanently. Any supporting pledges to the leader end |
| Restore | 180 s | 12 | A High Elf can restore one unit of damaged local habitat within its actual maximum |

These prices, percentages and qualifying counts are initial balance settings. Each exercise consumes time and stamina without a skill check. Three levels of control and adulthood are required for any evolution. Further requirements vary.

* **Elves and Fey** can call Rootsong where life already flourishes. A High Elf needs a living habitat, third attainment in one personal path, three distinct kinds of lived experience and knowledge of two communities. A hard-won discovery, a craft qualification, a successful teaching and a native attainment can each matter. Repetition of a single story cannot manufacture breadth. In Elaris a grove keeper might guide roots across a scoured bank. Restoration creates no animals and cannot undo annihilation.
* **Orcs and Ogres** inherit Asura’s Wrath through the old compact with Darijjk. Asura requires three distinct substantial opponents, third attainment or 60 practice in a fighting skill, and three adult followers under actual authority. Each must independently lend strength and be present with a pledge lasting through the rite. An offer prevents a simultaneous invocation. A challenge between travelling companions cannot furnish a new foe. The larger frame and changing marks of an Asura accompany a permanent increase from 10% to 15% kinetic protection. This history dictates no present allegiance or enmity.
* **Other traditions** can use a study route requiring two distinct experiences and the same attainment or practice threshold. A Builder's Living Inscription leads to Walking Archive within Runic practice. For Echo of Form see [Personification and Beastification](#personification-and-beastification). Control through a Divine Seed remains separate.

The active gift must last through the relevant check or impact. Might improves bodily force by a quarter, or half after evolution. It also assists Strength and Constitution checks. Resonance improves a qualifying personal release by the same fractions across Martial, Arcane, Soul, Runic, Dimensional, Living Transmutation, Spirit Covenant and Divine Mysticism. Native costs, delivery limits, spirit permissions and counterplay still apply. A distant battery, a partner's power or Godhood cannot supply that bonus. Wards absorb 15% or 25% of exposed kinetic damage up to a base of one body's maximum HP. Insight and deliberate recall aid observation, tracking, investigation, perception and recall. Check bonuses are +1 or +2 after evolution. Deliberate recall stays at +1. A separate insight on the same check takes precedence.

An authored `people.gift` can supply a `name` and `effect` of `might`, `resonance`, `ward` or `insight`. For an earned form add both an `evolution` name and a `route` of `grove`, `warband` or `study`. The engine owns costs, timing, progression and evidence. Existing saves need no ancestry assignment or rewrite.

### Personification and Beastification

A Reedwalk swimmer can steady her breathing to a familiar festival beat without having lived as an animal. A Frostmaw that earns a humanlike body still remembers its pack. Keep these histories distinct. A trip to Highmere gives neither traveller a profession, a title, an invitation to stay or knowledge of a custom.

Use the individual’s private `peoples.people[].ancestry` record. The GM chooses for an independent NPC in keeping with its motives. A trainer, party leader or player controlling a different person cannot make this decision. Use the same fresh `actorId`, `targetId` and `intent` procedure as other gifts. Time and effort settle once. No action runs at load time.

**Becoming Beastfolk** requires a living biological creature with an earned morph and established territorial authority, a demonstrated ability or earned awakening. In a lineage without a morph tree, [Elder attainment](#beast-advancement-and-wild-kingdoms) establishes a stable shape. A filed species description, an aptitude for a future morph and a large health pool are insufficient. Wait for the end of any beast manifestation and the relevant ability and breath recovery. Spirits, elementals and undead retain their separate rules.

* Read `ancestry.beast` for the actual species, current morph, eligibility, depth of evolution, anatomy and evidence of independent capability. The choice becomes available as `personify` for 900 seconds and 24 stamina. A creature can keep its present shape indefinitely.
* The same individual keeps their controller, health, injuries, resources, knowledge, relationships, life history, hereditary abilities, home census place and biological tree. Their origin stays wildlife and their current race becomes Beastfolk. Future biological proofs still have to be earned. Existing Beastfolk with a registered origin or retained anatomy can train already. A subtype alone creates no past lives, wild abilities or claims on a population.
* Existing personal training remains valid. Choosing Personification opens new enrolments in all eight personal disciplines. A teacher, local introduction, actual tuition, native proof, spirit permission or other requirement still applies where the discipline demands it. Godhood is separate.
* A personified companion can travel independently. Friendship can continue. Old handling and riding privileges expire. Hunting equipment, bounties and carcass gathering cannot treat a person as quarry. Territorial rights stay at home. An Elderwood guardian travelling to the capital cannot take the sanctuary with them.
* In ordinary Beastfolk shape, original physical strikes and ordinary morph attack bonuses are halved and physical or environmental resistance from that lineage falls to a third. Magical and spiritual abilities keep their costs, anatomy requirements and recovery. A humanlike posture gives no second racial defence or health pool.

**Beastification** temporarily restores the body's own physical expression. A new user can lose precision without the engine choosing a victim or speaking on their behalf. The same rules apply to PCs and NPCs.

| Choice | Cost | Consequence |
| --- | --- | --- |
| `beastify` | 6 s, 12 stamina | Restore the original physical expression and gain Might for 300 s plus 60 s per level of control |
| `temper` | 90 s, 5 stamina | Practise a single level of control per activation. Actual experience or advancement in either path supports later exercises |
| `recede` | 6 s, no stamina | End the form early without a refund or automatic progress |

The initial feral rush lasts 90, 45, 15 or 0 seconds at control levels 0 to 3. During the rush the actor is easier to hit, cannot direct precise techniques, train a native path or participate in a cultural lesson, and can still speak, withdraw, move, wait or try a simple physical response. Existing recovery exposure takes precedence. Deliberately recalling a familiar custom before changing consumes the active recall and halves the rush, rounded up. Only a rhythm the person actually knows can serve as a narrative cue.

At full control, the physical gain rises from a quarter to half. A qualifying personal release also gains one eighth of its own paid native component, with a minimum of one unit for a positive release. The carrier and the release are priced separately. The increased output cannot draw on a borrowed rune, another person’s rite, a spirit's independent contribution or Godhood. Expiry at impact gives no bonus. These are provisional balance values.

**Examples in Elyndra.** A student from Reedwalk might use the remembered intervals between sash bells to keep their balance. A survivor in Dravaryn can learn control through the Rimefang branch without holding land. Ithral can keep watch over Elderwood, attain Heartwood Warden, choose Personification and still pursue Ancient Grovekeeper. Those are possible choices. Leave the local people free to refuse, adapt the ritual or invent another way of living.

### Beast advancement and wild kingdoms

A Frostmaw can learn to answer a particular call in Dravaryn. The same wolf may become a Winterheart, warn strangers away from a pass, or learn a visitor's custom and decide whether to teach it. A pack can abandon a ruler. Elderwood's sanctuary remains Ithral's responsibility even after a visit to an Elven school.

Read the private `peoples.people[].beast` entry or call `beastDevelopment(state, actorId)`. The species, attained form, personal stage, actual evidence, individual channels, home range, court and currently affordable decisions belong to that creature. Use the available `actorId`, `intent` and `targetId` through normal resolution at the current revision. Refresh after an action. An offer belongs to one creature and one revision. A handler cannot spend a companion's choices. Keep hidden records, alternative futures and the identity of distant supporters off player panels.

**Provisional progression.** The two challenges test perception and control. Each spends the listed price even on a miss. A separate, deliberate `rise` spends the same time and exertion without another trial or mana charge. Count only successful proofs for the current step. Training and rest use the ordinary clock. Elapsed years alone buy no advancement.

| Attainment | Time per action | Mana per proof | Stamina | Base DC | Requirement or change |
| --- | ---: | ---: | ---: | ---: | --- |
| Instinct | — | — | — | — | Preserve existing instincts, gifts and any established intelligence |
| Awakened | 3 min | 3 | 2 | 10 | First real morph. Speech, refusal and peer relationships become available |
| Elder | 10 min | 5 | 4 | 12 | Complete the chosen biological branch. Choose Shelter or Pursuit and become eligible to claim a range |
| Sovereign | 30 min | 8 | 6 | 15 | Two distinct achievements. May seek recognition from the range |
| Mythic | 2 h | 12 | 9 | 18 | Four achievements including a serious contest, deep learning, native mastery, royal renewal or manifestation |
| Primordial | 6 h | 18 | 12 | 21 | Five achievements and an exceptional record |
| Worldheart | 8 h | 24 | 24,576 | 22 | Two personal trials and the required demonstrations |
| Starborne | 12 h | 36 | 196,608 | 23 | Three personal trials and the required demonstrations |
| Empyrean | 18 h | 48 | 1,572,864 | 24 | Four personal trials and the required demonstrations |

* A species with no morph tree, such as Veyrath's lineage or a new frontier grazer, starts with real territorial responsibility, a completed feeding or an effective breath. Elder then supplies its stable shape for Personification. An individual lacking a stamina reserve spends extra mana on the first proofs. Newly earned endurance starts empty.
* A mature line, a demonstrated ability, guardianship, contested peers, learning across cultures, half mastery of a personal path, real renewal of a kingdom, manifestation, two distinct grants of passage and a confirmed crown supply different evidence. Repeat contacts with the same opponent or visitor cannot establish breadth. The highest distinction requires three peer opponents, three royal renewals, an enacted natural manifestation or 80% attainment in a single native discipline. Solitary and personified beasts can progress without founding a kingdom.
* The first trial uses `voice`. For the second, `instinct` is always a valid method if affordable. An individually attained stage can offer another method. An alternative reduces DC by two and stamina by one. It confers no native progress, new enrolment or access to anyone else's reserve. Required fractions of the path for successive stages are one attained stage, then 8%, 20%, 45% and 70%, rounded up.
* In embodied campaigns the [attained body](#beast-techniques-and-higher-attainments) sets physical force. A hybrid takes its strongest applicable body once. Shelter strengthens kinetic resistance. Pursuit increases the creature's own paid natural attack by one fifth before impact falls off at the highest outputs. Natural targeting can follow passive movement while guards and paid responses still apply. New maxima preserve wounds, current HP and already spent stamina. A half-hour `den-rest` in the home region goes through normal recovery.
* Speech does not transmit knowledge. An awakened NPC can offer or withdraw an actual known cultural account. A listener still has to learn it. Fear, mistreatment and refusal matter. Companionship can continue after handling rights lapse. Prior intelligence, personhood, personal paths and ecological identity persist.

| Personal path | What its practitioner can bring to the control trial |
| --- | --- |
| Martial | Keep a stance's weight through a change of gait |
| Arcane | Separate a natural discharge from a prepared spell |
| Soul | Recognise a foreign impulse and retain a sense of self |
| Runic | Keep a pattern in order across shifting anatomy |
| Dimensional | Locate the same boundary from different frames of reference |
| Living Transmutation | Distinguish inheritance from acquired adaptations |
| Spirit Covenant | Distinguish a willing answer from an echo |
| Divine Mysticism | Sustain a sacred intention without compelling a response |

**Holding a range.** An Elder can mark a viable wilderness site in its home region for three days. Existing guardians keep jurisdiction. Tending the range takes ten minutes and six stamina. It restores up to one lost unit of habitat capacity, or two under an active kingdom. The first tending is immediate. Later renewals become available during the final day. A royal renewal counts toward mastery when a current call has support and the ruler actually restores capacity or maintains at least two named watches.

A ruler can call residents for a day. Weaker individuals choose whether to join, watch or leave. A watch requires an existing oath and a fresh call. Two named watches, one watch plus two untracked residents, or six untracked residents can support a crown. Only local packs, herds and colonies supply anonymous support. Count the living population when called and again when needed. No anonymous resident takes a turn, fights or occupies a second census place. An idle NPC can continue its own trial, renew a range or answer a call under its own oath.

A supported crown extends across wilderness in the same region. Loss of support contracts the border. A mortal district still needs access for its crews, even if the surveyor holds personal safe conduct. The normal border warning lasts five minutes. Individual passage lasts an hour or a day under active royal protection. Violence can invalidate it. Existing sanctuary and dragon agreements retain their own terms. Expiry, abdication, death or habitat destruction remove effective authority without undoing the individual's evolution.

**Design references.** [Wolf territorial signals](https://home.nps.gov/articles/life-of-a-wolf.htm), [individual addressing in elephants](https://www.nature.com/articles/s41559-024-02430-8) and [collective departures in African wild dogs](https://pmc.ncbi.nlm.nih.gov/articles/PMC5597819/) informed warnings, recognition and the difference between calling and receiving an answer. [Fantasy evolution fiction](https://sevenseasentertainment.com/books/reincarnated-as-a-dragon-hatchling-manga-vol-9/) informed the idea of a consequential branch choice. The powers, names, thresholds and political rules are Elyndra design choices.

### Supernatural peoples and encounters

An Oathgrave sentry keeps turning towards an empty post. A traveller might notice that the movements repeat even when the armour changes direction. The visitor can ask what would end the watch. Another might wait for the oath-sigil to falter and strike. The sentry can refuse relief, particularly when someone still depends on it.

**Portray the individual.** Use the private `gm-context` selection `{"peoples":{"actorIds":["revenant-oathgrave"]}}` with the actual visitor. Read the subject’s `otherworld` entry for its origin, society, customs, individual loyalties, ability and present decision. Read `peoples.encounters` for local signs and available actions. A society can contain rival interests. Use real relationships and obligations before assuming anyone belongs to a house, temple, choir, brood or court. An angel can disagree with its temple. A demon can give shelter to a stranger. A devil can insist on the right to walk away.

| People | What keeps this example here | Example of a willing ally’s protection |
| --- | --- | --- |
| Djinn | A knot of wind trapped between rift exits | Still Air softens impact and exposure |
| Ifrit | A travelling fire from the kilns of Dravaryn | A hearth protects against exposure and, with enough reserve, spells |
| Angels | An unanswered petition carried by a bell-feather | Last Petition gives stronger spiritual protection to wounded guests |
| Devils | An unfinished obligation with a counterseal | Countersign holds off magic while a minute remains on the agreement |
| Demons | Sensation gathered through a second palate | Borrowed Hide works while the donor is strong |
| Ghosts | A missing name on a ferry roll | Empty Ferry lets blows pass through an unguarded guest |
| Undead | An order still binding an oath-sigil | Oathshield resists blows and hostile wills |
| Transformed monsters | A knot in an unfinished change of tissue | A carapace closes more tightly around a wound |
| Elementals | A vent around a mantle’s core | Ash protects against magic and exposure |
| Spirits | A local presence with its own nature | Answering Current guards against spiritual contact |

**Play through the existing resolver.** Submit the chosen option’s `actorId`, `intent` and `targetId` once at the quoted revision. Refresh after every action. Read `otherworldEncounters(state, actorId)` for the same private offers. Players control their own actions. Use the GM principal for the independent decisions of NPCs. No check is required simply to observe a visible pattern or have a conversation.

* **Investigate.** A local sign offers `trace`. Mundane observation takes two minutes and one stamina. An attained discipline can supply its own method. Record a resolved fact for that observer, who can now recognise the anchor and its need. Companions still have to learn for themselves. An existing nature or legend may already be known. The discovery records what this individual is doing here.
* **Negotiate.** A willing counterpart can grant a personal one-hour truce after a minute’s exchange. Membership, kinship, past violence, fear and regard can change the answer. Either side can withdraw in six seconds. The agreement blocks direct attacks between the two, including area targets. It grants no handling, mount, exclusive territory, divine authority or Covenant rights.
* **Live with the consequences.** A willing visitor can spend two minutes learning an offered local custom, which joins their actual cultural accounts. The host can spend 15 seconds, one stamina and six mana on `shelter` for ten minutes or the remaining truce, whichever is shorter. Both must remain together for protection. Use the strongest applicable resistance once.
* **Restore.** With consent and a truce lasting through treatment, a visitor may spend eight minutes, six stamina and four mana to stabilise a failing manifestation. Its special vulnerability subsides, it can answer in words and it stops attacking merely because of its original aggression. Earlier injuries and grievances remain. Healing, resurrection, spirit evolution and Personification still have separate rules.
* **Release.** A willing ghost, revenant or transformed creature without conflicting duties may leave in five minutes at a cost of four stamina and three mana. Preserve the individual’s history. End its local presence, truce and protection, and remove one occupied census place. No death, trophy, bounty or captive results. A living independent spirit cannot be dismissed by a stranger.
* **Fight.** Ordinary combat remains available without first studying a creature. Outside a truce, an observer can spend 12 seconds, two stamina and one mana to `expose` a personal opening for five minutes. Use a real strike during that window. The matching delivery can improve aim by up to three while keeping the existing damage, reach, guards, reactions and resource charges. Other people and other targets keep their own difficulty.

| Attained path | Evidence to look for | A favourable use of the opening |
| --- | --- | --- |
| Martial | The weight behind a repeated movement | Contact with the body |
| Arcane | The source of a magical pulse | A focused cast |
| Soul | An impulse distinct from its vessel | A direct projection |
| Runic | The first stroke to reform | A portable inscription |
| Dimensional | A fixed point seen from two directions | A distant strike |
| Living Transmutation | A seam that knits first | Contact with an injured target |
| Spirit Covenant | The pause between call and reply | A technique using actual permission |
| Divine Mysticism | A sacred cadence that survives interruption | Manifestation, incarnation or theophany |

Personal stage and familiarity influence investigation time. A creature's related paths grant neither rank nor free techniques. A hybrid uses the selected method alone. An observer without a stamina reserve pays the quoted exertion from mana. Costs, durations and resistance values are provisional balance settings.

**Create a new presence.** Use `peoples.arrival` or `otherworldArrival(state, request)`. For example, a GM with a traveller at a real location can preview the following invitation into the world.

```json
{
  "peoples": {
    "arrival": {
      "id": "sirrel",
      "name": "Sirrel",
      "kind": "angel",
      "loyalty": "The pilots who sheltered her at Highmere.",
      "profile": {
        "name": "Pilots of Dusk",
        "custom": "Pilots float a bell on a reed raft before accepting an appeal.",
        "ability": "Silent Knell",
        "channel": "magical",
        "paths": ["dimensional", "mysticism"]
      },
      "power": {"damage": 36, "cost": 10, "recovery": 50},
      "potential": "bellward",
      "growth": {
        "groups": {"bellward": ["chime"]},
        "forms": {
          "chime": {
            "name": "Hollow Bell",
            "proofs": ["hear-overtones"],
            "hp": 12, "attack": 2, "minimumHp": 40, "cost": 7, "seconds": 600,
            "ability": {"name": "Shattering Peal", "damage": 38, "channel": "spiritual", "cost": 9, "recovery": 45}
          }
        }
      }
    }
  }
}
```

Only the returned `intent` and `inputs` belong in the GM registration request. The separate `approach` and `departure` use ordinary travel. A second arrival may use the returned `species` and its own `potential`, personality, ally and loyalties. Further forms refer to their `parent` by local key. Existing proof, anatomy, health, census and natural attack rules govern the result. These are templates for encounters in Elyndra. Loading an older chronicle creates no new sites or residents.

**Design references.** [Encyclopaedia Iranica on jinn](https://www.iranicaonline.org/articles/genie/) informed the range of possible habitats. The Met’s accounts of [the dead and obligations to ancestors](https://www.metmuseum.org/-/media/files/learn/for-educators/publications-for-educators/art-of-the-ancient-near-east.pdf#page=46) and [protective as well as dangerous powers](https://www.metmuseum.org/essays/mesopotamian-deities) informed the difference between origin and allegiance. [Kodansha’s supernatural mystery series In/Spectre](https://kodansha.us/book/inspectre/) informed the focus on investigation and negotiation. The societies, individuals and game effects are original to Elyndra.

### Living religion and divine seeds

At a Windholm supper the family sets an empty chair for a carter whose name nobody knows. One child says a god will sit there. Another keeps an eye on the lane in case a real traveller comes. A guest can learn the custom, volunteer to move benches or go home without making a profession of faith. Across a live rift two bells may sound on the same bank. A young god visiting a former home might hear a pause between their mortal and divine names. Whether anyone knows both names depends on the actual witnesses.

**At the table.** Read `peoples.people[].faith` in trusted GM context for the person making a decision. A local account, a private call and a public sign have different audiences. Choose an available option, submit its `actorId`, `intent` and `targetId` through the usual authenticated request, then refresh after any revision. The actor's controller chooses. Never copy costs, strength, knowledge, a proposed result or the whole menu into the command. On transport retry resend the original request unchanged. Compact scenes surface current participation, visible signs, personal calls and urgent control decisions. Keep the rest private.

**Celebrations.** The common meal, court, open road, academy, ancestral order, sanctuary, Divine Heavens, Glassreach and active rifts support different observances. `rite-attend` opens individual participation. A traveller who has witnessed a custom can offer `rite-carry` at a suitable settlement. Bringing a festival abroad creates a visiting gathering. It cannot move an ascended god or open a crossing.

Each person can help once per gathering and local day. `rite-service` uses ordinary labour or an attained path. The first contribution of each kind reduces later participants' costs up to 90 seconds and two stamina in total. Two different volunteers can hold a festival outside the usual first and fifteenth days. Neither attendance nor service awards rank. These actions spend the quoted time and physical effort without a skill check.

| Practice | A concrete service | Time saved | Stamina saved |
| --- | --- | ---: | ---: |
| Ordinary | Keep a passage clear between the benches | 15 s | 0 |
| Martial | Rehearse a change of pole bearers | 30 s | 1 |
| Arcane | Space lanterns to keep the screens legible | 45 s | 0 |
| Soul | Leave time in the responses for mourners | 15 s | 1 |
| Runic | Draw the route in the procession border | 60 s | 0 |
| Dimensional | Mark the shorter return | 45 s | 1 |
| Living Transmutation | Refit shoulder pads for different bodies | 15 s | 2 |
| Spirit Covenant | Teach the answering call and the signal to stop | 30 s | 0 |
| Divine Mysticism | Separate public responses from vows | 30 s | 1 |

**Prayer and reach.** A person who knows a god can petition where a connection exists. A recipient can withdraw a petition, and a god can ignore it, decline, offer a discreet omen or answer. A personal reply is received separately. Guidance can disclose an actual sanctuary fact known to the god. Public appearances last five minutes after a 90 second action. Witnessing takes 15 seconds and retains the distinction between a visit and a likeness. No automatic audience, conversion, instruction, transport or knowledge for bystanders.

A physically present god can appear without a funded projection. This includes an ascendant who has yet to acquire a divine estate. Remote signs cost 24 DEU for a public appearance, 8 for an answer or 4 for an omen. Allow 6 more through a rift and 4 more through an allied sanctuary. Use the actual direction and remaining lifetime of a crossing, recognised seats, working shrines, held domains or established worlds. A seed offers private contact even in a different realm. It cannot carry a public projection.

**Pantheons.** Two eligible patrons meeting in person can offer and accept reciprocal sanctuary for 8 DEU each. The offer lasts an hour. The agreement lasts a day, or three days if both belong to the same ratified council. Eligible guests get a warmer welcome and the gods can extend their reach through one another. Harm, fear, ambition and conflicting loyalties matter. Either side can decline or dispute terms as applicable. Reconciliation can reopen negotiations. The parties retain their institutions, treasuries and independent decisions.

**Demigods.** From a patron's trusted context, request for example `{"peoples":{"seed":{"recipient":"a","site":"sacred-site-hearth"}}}`. Send only the resulting registration intent and inputs as GM. This registers the four patronage actions in the proposal. It spends nothing and conveys no consent. The donor must be alive and recognised with at least nine proofs, know the site, meet the established relationship rules and pay 1,500 DP and 50,000 DEU. Use a built shrine or an active matching traditional temple. Acceptance is a separate decision by the living mortal or beast at the site. No ancestry, prior discipline or standing appointment is replaced.

* Three sparks belong to the accepted bond. At rest it protects against 8% of one relevant damage channel. The Last Coal, for example, protects against kinetic harm and burns brightest below half health. One spark invokes the ward for 120 seconds. Two channel the gift into one attained path for the same window. A paid vigil at the giving sanctuary restores one spark. A seed conveys neither Godhood nor a new cultivation rank.
* An eligible contact gains one sixth of the bearer's own paid contribution, with a minimum of one unit for a positive contribution. A stronger overlapping inherited benefit takes precedence. A borrowed array, a partner's energy or a remote stockpile cannot be counted as the bearer's own power.
* Compare twice the god's earned Firmament rank to the bearer's strongest attained personal path on a 32 point scale. Each beast ascent or completed spirit form counts for six points, up to five. Use the strongest source once. A hybrid's weaker path cannot lower resistance. These are provisional balance values.

| God minus bearer | Authority |
| --- | --- |
| −6 or less | Ask for a single guard. Permission expires after 90 seconds. |
| −5 through +5 | The same request may instead become a revocable one-day guard agreement. |
| +6 or more | The god can still ask. It may also spend 40 DEU to contest the body. Failure still starts a one-hour cooldown. |

A request lasts ten minutes. Acceptance of the seed itself grants no standing permission. An agreed call costs 4 DEU. A successful call or takeover holds the body for at most 30 seconds and one legal contact. For the director use `attempt` with the actual body action target and `inputs:{"possession":"<offer target ID>"}`. Obtain the available guard from the bond or inspect the director's local actions. Only forced control can additionally use a short, already registered personal guard, strike or reposition. Keep existing resources, injuries, knowledge, range, surrender and custody rules. The director cannot author speech, take vows, transfer property or choose a profession for the bearer.

Use opposing d20s when the outcome is uncertain. Ties favour the bearer. Resistance remains available with no stamina or mana. Cancelling a willing hold is immediate on resolution. Against force, each resistance attempt adds another eight points for that hold. A god can honour the refusal and forgo coercion for a day, call the resistance heresy and suspend willing service for a day, or leave it unresolved. Neither choice automatically revokes the seed.

Deliberately severing an accepted live seed removes its support and causes a single backlash of 25–60% of maximum HP and the same proportion of current mana and stamina. The bearer retains at least one HP. Withdrawing a pending offer or losing the patronage institution does not inflict this wound. Past events remain in history.

**Design references.** The [Metropolitan Museum of Art on mystery cults](https://www.metmuseum.org/essays/mystery-cults-in-the-greek-and-roman-world) informed the distinction between public practice and personal initiation. [Kokugakuin University's entry on shin’yo](https://d-museum.kokugakuin.ac.jp/eos/detail/?id=9632) suggested treating processions as occasions with a route and attendants. [Seven Seas’ introduction to Heaven Official’s Blessing](https://sevenseasentertainment.com/books/heaven-officials-blessing-tian-guan-ci-fu-novel-vol-1/) offered a fantasy example of mortal history remaining relevant after ascension. Elyndra's customs, divine costs, contests and geography use its own setting and rules.

### Creating a people

Start with the present world’s species entity, place, fact and `mortalSpecies` registration. Keep the original physiological fields. An optional `people` value may look like this.

```json
{
  "origin": "Islanders born with a second, transparent lid. Their dry-land settlements remember the old flood line in different ways.",
  "affinities": ["dimensional", "soul"],
  "ways": {
    "dress": "A dry cuff can carry a harbour chart inside its lining.",
    "shelter": "Stone houses have a second door above the quay.",
    "table": "Ferry families serve the last dumpling in a separate bowl for the pilot still on duty.",
    "arts": "A choir can sing the same route home from either bank."
  },
  "expressions": {"dimensional": "Reconstruct the distance between two moorings from their echoes."},
  "horizon": "Some lineages remember routes that sank before the first chart."
}
```

Only `origin` is required inside this block. Optional `names` provides other names for this people. The eight personal paths default to open. Use `paths` only for an actual limit of the body. Both `affinities` and `expressions` must refer to accessible disciplines. Expressions are examples for teaching or description. Horizons are possible developments that require separate evidence. Neither grants a technique, transformation, talent, memory or rank. The profile cannot attach executable code. Inspect one by ID with `peopleProfile(id,state)`.

* Human adaptability leaves every path open. Elf and Fey refer to one profile, as do Orc and Ogre. Elves have Arcane and Spirit Covenant affinities. Orcs have Martial and Living Transmutation affinities. Existing mortal peoples keep their original physiological numbers and anatomical routes. Custom peoples use the same path validation, regional weighting, settlement and subtype rules.
* The Builder is a conscious runic construct with `paths:["runic"]` and `sustenance:"self-sustaining"`. It may take ordinary professions, learn weapon skills and study other people's traditions. Meals provide no ordinary stamina. Dependents who need food still count, and family obligations endure. The provisional body uses adulthood at 18, typical life of 350, starting age limit 600, 110 base HP and 5% kinetic and 10% environmental protection. A pre-existing custom species with the same key retains its definition.
* A Beastfolk subtype may identify a registered `wildSpecies` key in `beastOrigin`. Give it the anatomical functions that survive personification. An existing subtype needs no invented beast history. A mixed descendant can express an inherited function. They receive neither a second health pool nor someone else’s evolutionary achievements.
* Affinity changes the training load per second of relevant native preparation from eight recovery seconds to seven. This is a provisional calibration. Actual payment, elapsed time, native conditions, aptitude, proof, limits, recovery and progress already earned keep their owners. This works for single, sustained and autonomous training. It cannot stack with itself or cross into Godhood. A secondary anatomical expression does not duplicate either parent's affinity.
* A Divine Seed is a voluntary bond independent of ancestry. See [Living religion and divine seeds](#living-religion-and-divine-seeds) for patronage offers, consent, gifts, control and the consequences of revocation.

### Design references

The campaign bible §§152–153 and the project’s people profiles govern the setting. [UNESCO on living heritage](https://ich.unesco.org/en/faq-01058) informed the distinction between a custom and an individual's participation. [Delicious in Dungeon World Guide](https://yenpress.com/titles/9781975338664-delicious-in-dungeon-world-guide-the-adventurer-s-bible) prompted the use of concrete bodily and everyday differences. [Wuxiaworld on cultivation fiction](https://www.wuxiaworld.com/page/cores-in-chinese-cultivation-novels) informed the distinction between beast origins and attained humanoid form. [Reincarnated as a Sword](https://sevenseasentertainment.com/series/reincarnated-as-a-sword-light-novel/) suggested treating the motives of a conscious constructed being separately from its material. The examples, practices and numbers here are specific to Elyndra.

[UNESCO's account of Compagnonnage](https://ich.unesco.org/en/RL/compagnonnage-network-for-on-the-job-transmission-of-knowledge-and-identities-00441) informed the role of personal demonstration and travel in passing on skills. [Frieren, volume 2](https://shop.viz.com/collections/shop-all/products/frieren-beyond-journey-s-end-vol-2) suggested treating a long life and learning from other people as separate parts of wisdom. [Reincarnated as a Sword, volume 19](https://sevenseasentertainment.com/books/reincarnated-as-a-sword-light-novel-vol-19/) provided a comparison for groups whose interests can diverge within a shared ancestry. Elyndra supplies the places, powers and histories.

The [National Park Service on wolf communication](https://home.nps.gov/yell/learn/nature/wolf.htm) informed the distinction between an animal's social relationships and a traveller’s ability to interpret signals. [Reincarnated as a Dragon Hatchling, volume 2](https://sevenseasentertainment.com/books/reincarnated-as-a-dragon-hatchling-light-novel-vol-2/) inspired the separation of physical change from acceptance into a community. The biological trees, personal disciplines, named places and transformations here follow Elyndra's setting and project profiles.

## Local trade and household money

**Automatic local quotes.** The contextual GM supplies [prices and availability](NARRATIVE_STANDARD.md#local-prices-and-availability) in any scene, even without a market record or circulation enabled. Use the current actor’s known terms and the existing planner for actionable offers. The economy window lists executable choices. For a missing entry, check the relevant local records privately before drawing conclusions. A `buy` target sells to the actor. A `sell` target buys from them. For a posted lot, preserve its actual quantity, price rules and constraints. Recheck after each purchase when supply can affect prices.

For example, a traveller needs six blankets. The stall can supply four today. Price the four at the live terms, then assess who could supply the other two, how soon and for how much delivered. Give the whole estimate and identify which part depends on the second supplier. If the traveller has too little money, show the shortfall without changing the price or stock. For something absent from the market altogether, use local evidence to judge the likely terms or explain why it cannot be sourced.

A preview needs no registration. If play later calls for a new eligible supplier, use the existing `gm-register` paths for entities, finite opening stock, terms and targets. An existing seller must replenish through actual procurement, production or transfer. Use the appropriate service, contract, credit, organisation or property action for its own terms. Never use an estimate to restock an empty shop or settle a transaction.

New copper worlds enable this policy when character creation finishes. To enrol an established campaign once, use an authenticated `gm-register` with the following inputs. Omit `supplyOrders` if no matching trade route exists yet. The example uses IDs for an existing public counter, supplier and simple recipe.

```json
{
  "economicExpansion": {"version": 1, "stallDutyPercent": 5},
  "supplyOrders": {"roll-counter": {"source": "mill-grain", "recipe": "bake-rolls"}}
}
```

Registration adds terms and work offers. It preserves old purchases, time, purses, stock, characters and progress. Later commercial registrations pick up new suppliers. Each eligible purse uses its own outstanding debts and reserve. For mortals the suggested cushion starts at two copper plus one per local dependent. Established savings policies and caution affect how much a person wants to earn. Divine and spirit traders retain their own financial commitments without mortal food costs.

- Ordinary repeat shop offers use physical stock and real funds. Prices respond to supply, regional shortages, damage, war and seasonal food supply within 80–160% of base value, rounded to whole copper. The engine limits standing bids against local asks. Explicit market quotations retain their own price laws. Use `goods.retail: false` for exceptional terms and `true` for an eligible single-use offer intended to stand. A completed, unrestricted one-copper-per-serving food bundle can leave a new individual serving for sale if stock remains. The old order stays completed.
- Local helpers can take a one-hour light shift for one copper during the working day. Casual work spends time and physical stamina, awards no professional progress and requires no skill roll. Offers depend on uncommitted business funds, with at most eight per employer. Sales can fund further shifts. Contracted wages take priority. Independent people weigh paid work alongside their own careers, savings, health, duties and plans.
- Household adults can seek staple purchases with surplus coin. A willing NPC guardian with money to spare can support a penniless local NPC dependent at a day boundary through the existing support law. There is no automatic player debit, stipend or back pay.
- Private merchants track gross sales, procurement, wages and duties. Where a local fiscal settlement exists, the default duty accrues to its civilian purse at 5% of sales, carried in hundredths until a whole copper is payable. The seller bears this cost. Military and protected stores keep their own accounting.
- On a paid helper shift, a shop with a supply order can buy one available local lot to replenish depleted stock, subject to the worker's access, price, cash, posted wages and stock target. Omit the recipe for a matching lot. A staple recipe must consume the exact input lot and produce the sold food. No shipment or restock occurs without goods and payment.

For a player asking about their money or local opportunities, select `{"records":["economy"]}` through the existing scene read. It shows the actor's purse, reserve, available work and affordable local offers. It excludes private ledgers and unavailable actions. Ordinary scenes retain their current windows.

## Fighting development

A student might buy a fencing book, read it on the road, equip a sword and spend several visits to a courtyard learning the opening cut. Each decision belongs to the person involved. The seller can run out of copies, the student can spend the money on food instead, and even a willing teacher can be busy. A lost bout can make an ordinary worker want to practise their footing.

### Learning and instruction

- Offer a public local `request-knowledge` conversation about a [fighting method](#fighting-styles) with an actual teacher. NPCs can seek that lesson on their own. Existing interaction rules decide what the teacher knows, understands and will share. A remembered refusal discourages another request to the same teacher for that subject.
- An NPC can read a comprehensible manuscript in their possession. For self-directed purchase, connect a public local single-copy offer to a known factual notice in the buyer's `livelihood.opportunities`. The notice's entity has kind `fighting-manual`, the item's ID and title, and a target link to the offer. The buyer considers stock, price, personal reserve, literacy and past purchases. The decision does not inspect the hidden lesson. Purchase and reading are separate actions.
- A learner can independently equip a suitable owned weapon before study. An occupied weapon slot stays under its owner's control. A smith's title, a family's reputation and knowing an account confer no weapon proficiency.
- Once a pupil knows a method, the existing opening, roles, win and loss branches govern practice. A branch involving another person's opposition needs an actual authorised session. Automatic practice is solo. A move tied to a personal discipline is offered for independent study only to its practitioners. The exercise proves the movement. It never spends a partner's permission or supplies native power.
- Tactical NPCs can select their proven movements in combat. A Covenant practitioner can propose the actual style and carrier to a spirit, which decides independently. A civilian who has learned a compatible guard or evasion can use it after a witnessed attack. They remain free to keep their ordinary occupations.

### Choosing an exercise

Select a training scene to see `fighting-practice` entries alongside native development. A trusted GM can also inspect a selected NPC's `fightingPractice` in combat preparation. Ordinary dialogue stays clear of exercise lists. To inspect just one person's exercises, use the current snapshot and that player's principal, or the GM principal for a world-controlled NPC.

```js
const { revision, options } = inspectFightingDevelopment(state, actorId, principal)
const chosen = options.find(x => x.method?.fact === fact && x.method.move === move)
```

After the actor chooses, submit the quoted `intent` and `targetId` with the current revision and a fresh request ID. Each check is one attempt. Reinspect after resolution. A settled target cannot be used again. To let an NPC decide, use its usual `npc-turn` or routine. Do not schedule an automatic attack to test a civilian's training.

Every eligible body can attempt footwork, unarmed control of a strike and wrestling balance. Weapon work requires a matching usable equipped weapon. Practice at 10, 25 and 60 points changes the usual challenge. A pupil works on the weaker side, reverses mid-motion, then changes rhythm. The four tasks cost 120, 180, 240 and 300 seconds at DC 12, 15, 18 and 22. If the pupil needs a natural roll below 6 or above 15, the school can suggest a harder or easier exercise alongside the usual one. Those bounds guide selection. The difficulty of the same task stays fixed. An authored style retains its own duration and intensity. All costs use existing effort accounting. Ordinary warm-ups still need only elapsed time and effort.

NPCs weigh training against work, duties, injury, rest, personality and what happened in their own encounters. A certain demonstration can prove a movement once. Practice alone cannot supply contested contacts. A scheduled solo session can span waits. The calendar checks qualifications, equipment and action terms again before crediting a completed attempt. Brief remote drills may share elapsed time with unrelated play when the same exercise was feasible throughout the interval.

### Traditions in practice

A familiar teaching image can inspire a particular exercise. A Valedorn pupil lowers the guard like the full bowl in a river demonstration. A Dravaryn pupil varies the weight of each step. In Windholm, a character who knows the account of the local courts can try the Reed-and-Stone palm exercise or the Vermilion Step turn. These are optional interpretations of recorded traditions. Any pupil who learns the relevant account can try one, regardless of ancestry or discipline. None grants a school's secrets or proves an authored move.

The design draws on [Guadagnoli and Lee on practice difficulty](https://pubmed.ncbi.nlm.nih.gov/15130871/) and [a study of taekwondo practice and competition](https://pmc.ncbi.nlm.nih.gov/articles/PMC5797738/). The numerical thresholds and fantasy exercises are Elyndra design choices.

## Supervised bouts and live combat

In Windholm a pupil who knows the Vermilion Step account can rehearse a turn. Another pupil can study a demonstrated form, try it in a contest and discover that the entry fails against a moving opponent. These experiences have different consequences.

* **Choosing practice.** NPCs compare the expected benefit with current work, injuries, fatigue and rest. A missed entry can motivate a return to fundamentals. A familiar opening remains useful when it leads to a reachable branch. Solo repetitions cannot meet the contact requirement for mastery. A distant instructor can answer a request during a wait and the pupil can use remaining time to practise. A teacher has only one appointment at a time.
* **At the academy.** Valedorn, Asteria, Dravaryn, Lythria and Elaris use the same supervised contest rules. An invitation alone leaves both pupils free. A live, accepted bout with faculty present reserves both participants until the exchanges finish, the bout expires or someone withdraws. For an ordinary unarmed scoring strike the fighter limits bodily force before exertion, guard and health resolution. A tighter personal limit still holds. Unsafe contact is refused. A miss uses the student's attempt. The arena records actual damage, local standings and personal learning through their existing owners.
* **After the exchange.** Participants remember a scored contact without treating their partner as an assailant. A miss can inform another lesson. A supervised exchange grants no free counter or continuation outside its rules. A separate attack on the same person still carries real consequences. Older memories and relationships stay intact.
* **In a fight.** A tired NPC can choose a cheaper proven form when a more elaborate one costs too much. Another exchange involving either fighter closes a stale response. Native reinforcement, style control and finishing moves still require their own capabilities and resources.

The distinction between effective technique and controlled scoring draws on [World Karate Federation kumite rules, article 8](https://www.karate.ch/dokumente/111/wkf-kumite-competition-rules-2026.pdf#page=22). Elyndra retains its own contest structure, limits and standings.

### Reading the current exchange

Use `compactScene` with `scene: 'combat'` for personal openings and ready ordinary follow-ups. If a character is weighing specific techniques, supply their exact compositions to the same read. For example, a fencer can compare a plain cut with delivering a known heat formula through the same blade.

```js
const scene = compactScene(state, actorId, {
  scene: 'combat',
  compositions: [
    { weapon: { opponent, tempo: 'quick' } },
    { imbue: 'weapon', arcaneCast: { spell, application: 'heat', opponent, tempo: 'quick', investment: 1 } }
  ]
})
```

The scene returns only ready choices with their original inputs and costs. Use the same composition format as `inspectCombatComposition` for any path. Pass the actual `combination` reference when proposing a linked native move. A Covenant proposal can request independent cooperation. It never speaks for the spirit. Previewing two options spends nothing. Submit the chosen intent, target and inputs once at the current revision. Reinspect after any intervening action. The GM chooses the narrative duration.

## Combat combinations

A swordswoman draws a guard with a quick cut. Even if the guard catches the entire cut, she can try to send a heat formula down the blade before she recovers. The defender can answer the block first. If she lands the second attack she can risk a more committed finish. Each person chooses separately and a faster response can break the sequence.

Ordinary fighters and practitioners of all eight disciplines can do this. The opportunity comes from what actually happened between two present fighters. It carries no damage, technique, manifestation, native payment or permission forward. A character still needs the right training, equipment, position, active effects and resources for the chosen action.

| Choice | What opens it | Next attack | Accuracy | Extra stamina | Recovery |
| --- | --- | --- | ---: | ---: | ---: |
| Press | A damaging first quick hit | Quick, same type of carrier and same offensive system | +1 | 2 | 4 s |
| Switch | A first quick hit, even if fully absorbed | Quick, change between hands and weapon or change offensive system | +2 | 3 | 5 s |
| Exploit | Your opponent fell for your feint | Quick | +3 | 2 | 4 s |
| Riposte | Your opponent missed, hit a guard for zero damage or failed to fool you | Quick, while you are free to respond | +1 | 2 | 4 s |
| Finish | Your second attack dealt damage | Committed | +2 | 4 | 9 s |

Time here governs mechanical eligibility. The GM decides how much of a fight to narrate. The next choice must start during the source fighter's exertion recovery. Another exchange involving either person can close that chance. A finishing attack ends the attacker's sequence. An opponent who sees a new mistake can answer it. No sequence locks a player into finishing.

### Using an opening

Read `combatOpenings` from the acting character's view or NPC preparation. An opening describes timing. Always preview the specific move to check feasibility. For example, after the guard catches the cut, the swordswoman could check a switch using an actual known formula.

```js
const opening = view(state, actorId, principal).combatOpenings?.find(
  x => x.opponent === opponent && x.mode === 'switch'
)
if (opening) {
  const preview = inspectCombatComposition(state, actorId, principal, {
    combination: { from: opening.from, mode: opening.mode },
    imbue: 'weapon',
    arcaneCast: { spell, application: 'heat', opponent, tempo: opening.tempo, investment: 1 }
  })
  // Offer the quoted costs. Only a chosen, ready action goes to the resolver.
}
```

For an ordinary follow-up use `unarmed: { opponent, tempo }` or `weapon: { opponent, tempo }` with the same `combination` reference. Proven fighting styles still have their own movement, participation and equipment requirements. A riposte and a later counter form cannot both spend one miss. No remote attacks, heavy swings, area releases, doubled investments or actions longer than five mechanical seconds can be links.

For a feint, preview `{ feint: { opponent, carrier: 'weapon' } }` or use `'unarmed'`. A credible two-second feint costs two stamina. The attacker uses their own fighting skill against the defender's observation or footwork. A weapon must be ready. The feint itself neither damages anyone nor spends guard, weapon wear or a spell. The opportunity lasts three mechanical seconds. A failed feint exposes the person who tried it.

For Spirit Covenant include the specific `followUp` mode inside `covenantCombat` in the proposal, alongside the chosen `imbue`. A spirit can decide before the opening exists. Its decision covers only the agreed delivery. At commitment the engine binds the actual qualifying exchange and checks the current pact and permission. A single-use grant cannot pay for another link.

An independently chosen earlier guard or retreat still resolves. Earlier damage breaks the attempt, spends the committed preparation and prevents a second hit roll. Simultaneous blows keep the shared contact time. An action receipt records the mode, source, step, cost and timing. Reading, declining or replaying an opening grants no practice and spends nothing extra.

Design references include [USA Fencing's glossary](https://www.usafencing.org/glossary-of-fencing) for the distinction between a feint and a reply, and [Pathfinder's Feint action](https://roll20.net/compendium/pf2/Rules%3ADeception%20%28Cha%29?expansion=27463) for the risk of being read. Elyndra uses its own contact training, native costs and recovery.

## Imbued strikes

A mage has learned sabre fencing and can cast a heat formula. She can deliver the formula as the sabre lands. Her swordsmanship helps make contact. Her arm and the condition of the blade limit its physical force. Her formula determines the heat. A ward that stops the heat can leave the cut untouched.

### Preparing one contact

Pass the usual native attack to `inspectCombatComposition` with `imbue` set to `weapon` or `unarmed`. Use actual known IDs. For example, a character who knows the academy formula could attempt the following in close quarters.

```js
const choice = {
  imbue: 'weapon',
  arcaneCast: {
    spell: 'academy-flame-lance', application: 'heat',
    opponent, tempo: 'quick', investment: 1
  }
}
const preview = inspectCombatComposition(state, actorId, principal, choice)
```

A demonstrated move can accompany this attack through an optional `style: {fact, move}` on the same choice. The movement must match the weapon skill and any required discipline. A separately paid, compatible enhancement can aid control while it lasts. Its effect expires normally.

Use a ready preview's target, intent and inputs for one attempt. The preview quotes the attacker's own components in `imbuement` and their sum in `preparedDelivery.output`. The engine checks the actual opening, target and reserves again at commitment. Follow normal encounter handling for reactions. Do not submit a second strike or cast.

| Personal discipline | Local application | What still governs the release |
| --- | --- | --- |
| Martial | A proven strike, a compatible weapon cut or thrust, or a bodily blow | Known technique, pathways, Vital Force and attained body |
| Arcane | A proven direct formula with its actual application | Formula, mana, stability, control and casting duration |
| Soul | Incarnation through the present body | Active incarnation, coherence and soul reserve |
| Runic | Direct application from a proven local or portable inscription | Ownership, glyph, integrity and lawful power supply |
| Dimensional | Weave or fold at a known local anchor | Anchor access, spatial reserve, integrity and strain |
| Living Transmutation | The current metamorphic body | Active form uses, genetic and metabolic costs and regulatory strain |
| Spirit Covenant | Cooperative release or embodiment | Specific partner, valid pact, independent permission, resonance and strain |
| Divine Mysticism | The holder's local sacred manifestation | Personal vessel, site, channel and remaining uses |

For Spirit Covenant put `imbue` and optional `style` **inside** `covenantCombat`. The initial request prepares a proposal. The spirit decides whether to authorize it. Only then may the initiator attempt the returned `applicationId`. Changing the opponent, mode, intensity, movement or bound weapon requires fresh consent. A miss spends the grant. A timely interruption follows the existing preparation and grant rules.

### Resolving the exchange

One roll must clear the close approach and the delivery difficulty. Measured contact is within two metres. The usual shared-scene convention applies when both positions are untracked and the original method needs no measured reach. A missing position on just one side cannot confer reach.

The actor pays the normal native expenditure and physical effort, including one additional point of coordination effort before bodily scaling. Weapon force, precision, wear and training use the actual equipped item. A ranged weapon, a broken blade or a second item activation cannot substitute. Body strength never multiplies the paid release. A missed swing can wear the weapon and spend resources. A stopped preparation does not deliver a hit.

Kinetic contributions meet one kinetic defence. For a mixed hit, a brace meets the physical load. A typed counter intercepts only the matching part. Cover and armour act once. A ward with more than one eligible channel gets its first opportunity against the native part, then the physical part if unused. The health owner combines what gets through before resolving injury prevention, incapacitation and aftermath. Only surviving spiritual harm can pressure the soul.

NPCs weigh their own trained options against witnessed threats. These rules also cover existing campaigns without changing anyone's learned abilities, allegiances or resources. Area attacks, remote or delegated releases, network operations, Godhood, persistent item enchantment and special weapon activations keep their own delivery rules.

Design references include the project combat notes, [Paizo's Spellstrike clarification](https://paizo.com/pathfinder/faq/) and [True Strike](https://www.dndbeyond.com/spells/2619204-true-strike). Elyndra uses its own eight personal laws, shared physical skills and native defence calculations.

## Fighting styles

A personal style is a fighting method recorded in an existing world fact. Two fighters with the same sword skill can have different repertoires, preferred commitments and ways of responding. A market fencing manual, a family lesson, an arcane sabre school and an unaffiliated fighter's original drill use the same rules.

### Create and teach

Through GM registration, give a manual entity a fact with a method like this one. Substitute an existing author. The original manuscript writer can instead include the design without `author` as a method section. The existing craft, materials, ownership, publication and reading rules then apply.

```js
const method = {
  kind: 'fighting', author: 'teacher', name: 'Lantern Ferry',
  starts: ['crossing'], limit: 2,
  moves: [
    {id:'crossing', name:'Crossing Light', role:'pupil', seconds:30,
     skill:'swordsmanship', form:'attack', intensity:2, win:['wake'], loss:[]},
    {id:'wake', name:'Slip the Wake', role:'pupil', seconds:20,
     skill:'footwork', form:'evasion', intensity:1, win:[], loss:[]}
  ]
};
```

The actor must actually learn the fact, including an author working through a GM registration. Use the existing method inspection to see the available steps. A timed exercise requires the fact and a matching physical check. An opening step can use the following context. For the next step, supply the previous target ID in `method.after` and follow the actual outcome. Ordinary routine movements remain free of forced rolls.

```js
const context = {
  actorId:'pupil', description:'Keep the point in line as the ferry turns',
  uses:1, seconds:30, cost:1, dc:12, requiresKnowledge:['fact-ferry'], successFacts:[],
  method:{fact:'fact-ferry',move:'crossing'}, check:{skill:'swordsmanship'}
};
```

A personal successful rolled demonstration proves a move. An already certain opposed demonstration or one with DC 10 or higher also suffices. A resisting partner keeps their ordinary practice without learning a secret movement. The weapon carrier and any native funding are checked again at execution. A lesson teaches the movement, conferring no inventory, reserve, pact or initiation.

Use `parent` on a later edition to identify a known preceding fact. Keep the move ID, skill, purpose, intensity, source, opposition and rehearsal time to retain a pupil's own evidence for an unchanged movement. Changed forms need fresh proof. A new pupil can start with a later edition and inherits no one else's experience. Renaming alone does not create a new design.

### Apply in a real exchange

Preview and submit the existing combat composition once. Include one top-level `style` reference together with the ordinary choice. The actor view exposes `fightingStyles` and the personal abilities record names the movements and individual mastery. The choice remains optional.

```js
{weapon:{opponent:'rival',tempo:'quick'}, style:{fact:'fact-ferry',move:'crossing'}}
{stance:'evade', style:{fact:'fact-ferry',move:'wake'}}
```

| Form | Application | Strength and constraint |
| --- | --- | --- |
| attack | Unarmed or matching weapon, including eligible direct bodily techniques | Improves precision on one close strike. Ranged, projected and area deliveries do not qualify. |
| counter | Same carriers as an attack | Two extra points of precision. The actual opponent must have missed this fighter in close combat and still be recovering through the reply. Each opening can be used once. |
| control | Wrestling | Improves a physical hold, escape, disarm or contested capture. No benefit on a surrender or a magical binding. |
| defence | Brace, unarmed or with a matching weapon | Improves bounded absorption when a close impact arrives. A weapon must remain usable at impact. |
| evasion | Evade, with footwork | Raises difficulty against incoming close contact while movement remains available. |

Intensity 1, 2 or 3 adds that much to the move's effect and costs 1, 4 or 9 extra units of effort before the existing bodily exertion calculation. Style rank adds up to four points. For a supernatural form, set `system` to `martial`, `arcane`, `soul`, `runic`, `dimensional`, `transmutation`, `covenant` or `mysticism`. The exact native source must fund the action or remain active through delivery. Mastery can reduce that form's extra effort by its rank to a minimum of one. Native authority, spell strength, duration, wear and reserve costs remain unchanged. The extra defence of a powered guard expires if its original source ends.

The existing practice curve counts successful and failed drills and genuinely contested applications. A new proof starts at rank zero. Ranks 1–4 require 10, 25, 60 and 150 practice with at least 1, 3, 6 and 10 contested applications respectively. Guard preparation alone grants no combat experience. Rank and progress are derived from dated records, including after a reload. These thresholds and intensity costs are initial balance decisions.

NPCs consider variants of their own existing tactical choices, subject to awareness, motive, caution, stamina and feasibility. A player retains control over selection. No campaign rewrite or retrospective mastery is required.

Historical context for teaching several weapons and wrestling together comes from [the Met's Talhoffer manuscript](https://www.metmuseum.org/art/collection/search/32426). The distinction between rehearsal and application also draws on [research on practice and retention](https://www.nature.com/articles/s41598-024-65753-3) and [its limits in sport](https://www.sciencedirect.com/science/article/pii/S1747938X23000301). The numerical rules are Elyndra design choices.

## Learned fighting

A Windholm mage can learn the sword from a guard, fence with a paid bodily enchantment, recover and cast a formula. The same training is available to a village smith and practitioners of Martial, Arcane, Soul, Runic, Dimensional, Living Transmutation, Spirit Covenant and Divine Mysticism. No enrolment or campaign conversion is required.

### Training and contact

- Use an ordinary contextual check for a demanding lesson, including a willing partner or independently resolved opponent where appropriate. Routine movements still use time and effort without a check. Use `unarmed`, `wrestling`, `swordsmanship`, `polearms`, `axes`, `blunt-weapons`, `short-blades` or `close-weapons`. Footwork is a separate practical skill for mobile defence.
- A close strike adds the matching skill to the existing roll. A physical grapple, pin, hold, escape, disarm or contested capture uses wrestling against wrestling. Being held, recovering, exhausted or unable to move prevents footwork. An offer of surrender, granting quarter or escaping a magical binding uses its own rules.
- The attack keeps general proficiency and its existing equipment and native contributions. The matching background uses the stronger of a specialty and an occupational degree. Add the existing practical bonus, with the combined learned contribution capped at +8. This first balance choice changes accuracy or defence only. Body, injury, weapon integrity, armour and actual native effects continue to decide impact.
- Contested contact and drills use one practical history. A success earns two practice points. Setbacks contribute one each, up to one more setback than successes. The check bonus thresholds are 3, 10, 25, 60 and 150. [Higher skill stages](#technique-foundations-and-resource-practice) continue after the bonus caps. Previews, impossible or guaranteed attacks, interruptions, rejected requests and repeated delivery of a request add nothing. Earlier combat without skill evidence stays unchanged.
- Identity comes from the delivered weapon. Positive functional properties such as `weapon-sword`, `weapon-polearm`, `weapon-short-blade` or `weapon-ranged` can identify a family. Older equipment uses conservative whole words in the item name. Unknown and mixed close weapons use general close-weapons practice. Recognised ranged weapons, non-contact powers, area attacks and projected blades receive no close bonus. Fusion respects the source items.

### Paid enhancements

Use the normal composition preview and submit its request once. A quick strike with the equipped weapon can take the form `{weapon:{opponent,tempo:'quick',spell}}` for an already proven, currently sustained bodily enchantment. The alternative fields are a compatible reinforcement `technique` or a known eligible `nativeApplication`. These choices and `powered` item activation are mutually exclusive within that input. A valid prepaid enhancement can also accompany ordinary contact for the rest of its paid window. A separate spell or an elemental weapon release must still qualify through its native delivery and recovery rules.

| Personal path | What a paid window can contribute |
| --- | --- |
| Martial | Attained bodily force and reactions |
| Arcane | Bodily enchantment and reflex control |
| Soul | Incarnation and reactions |
| Runic | The actual charged brace and its defence |
| Dimensional | The anchored movement and defensive effects of the route |
| Living Transmutation | The active form's working anatomy |
| Spirit Covenant | Consented embodiment or the narrower effects of a conducting network |
| Divine Mysticism | The funded manifestation's reactions and protection |

An active defence grants no free attack damage. A close weapon transmits only the force allowed by its material and remaining condition. Spent native reserves, physical exertion, cooldowns and wear remain with their existing owners. A physical win alone grants no new native discipline. Tactical NPCs evaluate their own training and equipment within their existing knowledge and priorities. Opponents' private training histories remain private.

The design draws on the [Morgan Library's account of historical fencing and martial arts](https://www.themorgan.org/collection/renaissance-fighting-manual) and [Oppici and Panchuk's review of skill transfer](https://doi.org/10.1016/j.psychsport.2021.102118). The shared footwork and separate weapon skills are game design choices. No historical style, progression rate or score is imported into Elyndra.

## Political change and public history

With war and conquest enabled, the GM can register `{"geopolitics":{"version":1}}` once. It starts an empty index of public events and territorial proceedings. It does not manufacture earlier events or change current laws, recognition, alliances, offices, charters, troops or borders. Existing and future actors share the same local rules.

### How a border can change

The head of a locally administered province can request a new sovereign with `enterprise` inputs `{kind:'request-transfer', province, to}`. The district needs a populated seat, an actual neighbouring government, public roads, usable courts and a clear title. A capital cannot be given away by its governor. A chartered house must answer directly to its current capital, have no dependent grant, and settle current obligations, service, relief and renegotiation first. Active fighting and unresolved local claims block the handover.

Use the returned `settlement` and `round` on `support-transfer`, `oppose-transfer`, `seal-transfer` or `reject-transfer`. The conditions for each decision are specific to the seat.

| Hearing | Authority and timing |
| --- | --- |
| Local seat | The local head opens a day of testimony. Adults at the seat may express their view. Only authorised institutional delegates can cast binding votes. |
| Current sovereign | After delivery to the existing capital, its officers hear the request for at least one hour. They can refuse to release the district. |
| Receiving sovereign | A second public dispatch takes the sealed proposal to the new capital. After at least one hour, the final signer must still have authority, as must the previous signers. |

Each assembly and confederacy needs at least two supporting institutions and a positive majority. A person cannot speak for two bodies. Testimony influences independent decisions, with no forced agreement. A hearing lapses fourteen days after arrival. Renewals wait thirty days after failure or a year after a transfer.

On ratification, the province changes sovereign. Its local house, hereditary title, employees, civilian founder, finances and charter schedule continue. Future obligations pass to the new court. Obsolete inspections retire and the ordinary border and trade rules apply to subsequent crossings. The signed record preserves earlier wars, possession and fortifications. Postwar orders cannot be reactivated through a change in title.

### Protection and emergency funding

A `draft-accord` with `term:'protection'` petitions another government for protection under the existing alliance system. The requester retains internal authority, and both parties retain their right to leave. Each court can have one protector. Circular compacts are invalid. A known pact can discourage aggression. Signing does not commit anyone's troops.

During a local emergency or an attack, a signatory can `invoke-protection` using the mission and round. The appeal follows public routes and remains open for fourteen days after delivery. A treasury officer with signing power can `honour-protection` by transferring six copper from spendable public funds into the applicant's restricted military account. It is an institutional credit. No shipment, soldier or equipment appears. The treasury reserve stays protected. Appeals are limited to one per applicant per ninety days, even if the court changes protectors. An unanswered request can motivate departure.

### What people remember

The `annals` record shows up to five notices relevant to the actor. A local posting or a delivered copy allows `read-annals` with the offered `entry`. Two minutes of reading puts that fact into the actor's individual knowledge once. Existing agency, priorities and temperament govern independent readers. A record can outlive the people who experienced the event. The first year's personal memory of aggression, restraint, cooperation and aid can change negotiations, escalation and allegiance. Keep the date and public outcome available after that influence fades.

War, changes of control, peace, succession, transferred authority, compacts, aid and meaningful settlement growth or decline use actual results. Long intervals report supported net change at observation time. The index has no private ballot list, covert mission or speculative event. Use the optional `allegiance` record at a hearing. Ordinary conversation remains unchanged.

Elyndra's political decisions can draw on demonstrated wards, public service, known rift danger, working watches, displaced families, recognised schools and temples, and personal relationships to a culture or patron. An official can know the same regional custom as a student while having different reasons to support a treaty. No belief, discipline, divine rank, consent or allegiance is inferred from proximity.

Historical design references include the [Swiss Federal Charter of 1291](https://www.admin.ch/en/federal-charter-1291) on assistance between communities and [Kiel University's account of the Schleswig votes](https://www.uni-kiel.de/en/details/news/german-danish-border) on divided local opinion and the long aftermath of a border change. Elyndra's votes, legal effects, costs and times are game rules.

## War and conquest

Phase VII extends territorial defence and sovereign diplomacy. The GM can enable it once with `{"conquest":{"version":1}}` in world registration. All existing and future actors use the same local options, knowledge, institutions and military resources. Enabling the rules creates an empty register. It starts no crisis and changes no one's allegiance.

### A contested frontier

Inspect the actor's local actions. Use `enterprise` with the returned inputs at the local desk, first `{kind:'press-claim', home, target}` for two civilian district IDs and then `{kind, war}` for that claim. The scope is a pair of adjacent districts with public walking routes in both directions, two recognised governments and a working diplomatic channel. Check treaties, competing claims, prior fronts, live control and current roads. The government needs a legitimate seat, an informed officer and, where appropriate, an institutional majority.

| Decision | What changes |
| --- | --- |
| `press-claim`, `support-claim`, `oppose-claim` | Open a private hearing for up to fourteen days. A binding assembly or confederacy requires at least two supporting bodies and more support than opposition. Count only eligible voices. A signer cannot vote their own measure through. |
| `issue-ultimatum`, `cancel-claim` | After at least one hour, a signer may send a demand through the public post. An existing rivalry remains public. The recipient learns a new one on arrival. A signer may withdraw before hostilities. A truce settles outstanding demands. |
| `commit-company`, `recall-pledge` | The actual local commander chooses service and can recall a pledge before war. The defender needs notice. A district house may serve its sovereign without acquiring a permanent alliance. The company keeps its commander, personnel and supplies. |
| `declare-war` | Allow a day for reply after delivery. Recheck current support and an available, provisioned home company. Demands lapse fourteen days after delivery. The two fronts preserve previous terrain and occupation history. |
| `secure-hold`, `concede-front` | A day after actual capture, a local commander with a ready force can pay a garrison ration. The defeated government may then concede while a ready force still holds the district. Concession ends this campaign. |
| `abandon-offensive`, `restore-control` | An attacker can withdraw its claim while the original frontier is intact. After hostilities, the controlling government may give the district back. Record the transfer in the same occupation history. |

### Command and consequences in Elyndra

Use returned `attempt` targets to march, scout, assemble, fight, breach, repair walls, capture and withdraw. A fortified position needs a breach. Movement uses real travel time, stores, borders and current conditions. A new war supersedes its own earlier fronts and invalidates stale orders. Commanders can regroup or stay home. No automatic levy of named practitioners, spirits or independent allies follows a declaration.

Rulers may reconsider a claim after learning of a rival's demonstrated battlefield protection or empowerment. The evidence comes from a successful native action attributed to the beneficiary, or fresh military reconnaissance. An undisclosed display, hidden reserve or cultivation rank gives no such evidence. Existing discipline-specific actions, costs, formation support and wards still resolve through the original combat system. A pledged district company can protect its sovereign's fort. Creature territories, damaged terrain and restricted crossings still constrain the route. A rift is no substitute for a public march between neighbouring districts.

Physical control affects recruitment, access and recovery. Civil founders and hereditary titles survive occupation. An occupied seat may exchange truce letters specifically with its opponent under the usual delivery, delegate and signature rules. Other business stays restricted. Local relief uses `enterprise` with the district and the exact unit or material offered. `shelter-work` spends an hour and light effort for a copper from available local funds. `share-provisions` uses real stores or a company's surplus. After fighting ends, `repair-district` uses materials and `return-households` uses housing and provisions. Respect public reserves, displaced residents, daily limits, terrain and market access. For a local report request `records:['war']`. Ordinary conversations keep their existing windows.

Design references include [English Heritage on medieval siege warfare](https://www.english-heritage.org.uk/learn/story-of-england/medieval/siege-warfare/) for fortifications and [the ICRC on occupation](https://www.icrc.org/en/law-and-policy/occupation) for separating effective control from sovereignty. Durations, resources and political choices are Elyndra game rules.

## Territorial defence

Enable once through GM registration with `{"territorialDefence":{"version":1}}` in a surveyed campaign using political economy. Each civilian district, including one registered later, can organise defence. No army, budget, war, oath or employment contract appears at registration. A province can exist without an enumerated recruitment pool. Its people retain the ordinary rules and can participate on reaching an eligible district.

### Raising and maintaining a company

Use current local `enterprise` options with the actual district ID. The civil founder keeps its charter. An occupying force blocks access to local recruitment and stores. Authority follows the existing roles, age rules and physical presence. A person authorised to command or appoint may issue orders. A treasury officer controls appropriations. These may be different people.

| Order | Effect |
| --- | --- |
| `open-defence`, `close-defence` | Authorise seven days of recruiting and voluntary work, or close the notice early. Existing service and funds retain their own terms. |
| `fund-defence`, `release-defence` | Transfer an explicit copper amount between the organisation's treasury and its shared military fund. Preserve the treasury reserve. The local release option requires a closed notice. |
| `raise-company` | Muster at least five volunteers. Confidence, grievances, shortages, public stability, infrastructure and earlier allocations restrict turnout. One copper per recruit and a week of food must be available. The district retains three days of civilian food. |
| `supply-company` | Move a stated amount of actual surplus food to the home unit, up to fourteen days of provisions. Field units still use depots and convoys. |
| `drill-company`, `train-guardians` | A commander spends an hour, stamina and rations on training. A daily drill raises training by five up to 60. With training 45, morale 65, five personnel and further funding, infantry can specialise as guardians. The existing battle rules apply their terrain and resistance benefits. |
| `post-watch` | Post a capable home company for a day within its paid service. Civilian protection depends on active personnel, training, morale and real provisions. |
| `rally-company`, `tend-company` | Spend provisions to recover morale or care for wounded soldiers through the usual military rules. |
| `renew-company`, `recall-company` | Pay for a further week of duty where service has continued, or recall an existing reserve with pay and provisions. Returning reservists keep their training. |
| `stand-down` | Return available home personnel to civilian work in peace and transfer spare rations back within storage limits. Recruits who replace a released cohort begin with basic training. |
| `assume-command` | A qualified, unassigned officer can take a vacant local command. Existing orders bound to a named commander must remain valid. |

The roster uses the ordinary military unit, command, civilian allocation, custody, casualties, morale and supply records. A person can command only one formation. At the end of peaceful home duty, active soldiers move into reserve. They remain allocated until released. A long interval splits food use at expiry, including continued care for the wounded. Deployments, captivity and active war follow their existing rules. A ratified truce now also closes eligible campaigns through the common peace settlement.

On an ordinary front incident a posted home guard can shelter civilians, spending stores above one day's food. The watch cannot cancel damage to walls, runes, facilities or terrain. It cannot absorb world destruction. Occupation, assembly elsewhere, custody and surrender take precedence. Battlefield practitioners, independent aid, native wards and exceptional fighters retain their own actions and resources.

### Named volunteers and Elyndra's disciplines

An eligible adult may choose one paid hour per day through `watch-defence` or `support-defence`. The first shares the public safety duty slot. The second helps a distressed district stabilise and reduces grievances. Both debit a real copper from military funds and record earned wages. One worker cannot fill both posts or collect again by crossing into a different district. Named actors retain their own bodies, locations, plans, relationships and affiliations.

Specialised help requires actual demonstrated knowledge. Martial pacing, Arcane spell recognition and Runic inscription checks aid the watch. A trained Dimensional observer needs a known local anchor and unstable opening. The far shore stays private. Soul grounding, Living Transmutation triage, Spirit Covenant precautions and Divine Mysticism worship support households. This is practical advice drawn from experience. Any use of power still belongs to its original system.

Independent officers use known dangers, local trust, food, rivalry, current conflict, disclosed native pressure and personality. Deliberation and civilian commitments continue during preparations. A defence warrant creates no war or automatic alliance obligation. The `defence` record shows local opportunities and public protection. Command and treasury details are restricted to appropriate roles. Dialogue remains uncluttered.

The [Soldier in Later Medieval England project](https://www.medievalsoldier.org/) informed the separation of musters, personnel and pay. [English Heritage on medieval garrisons](https://www.english-heritage.org.uk/learn/story-of-england/medieval/siege-warfare/) informed the role of preparation and stored provisions. The numeric thresholds are Elyndra gameplay choices.

## Sovereign diplomacy

Once the [civil courts](#civil-courts-and-government) exist, the GM can link one direct seat per sovereign with a single additive registration. The keys are existing organisation IDs and the values are province IDs. This example uses two existing sovereigns in a test world.

```json
{"diplomacy":{"version":1,"capitals":{"house":"manor","crown":"court"}}}
```

Registration grants no knowledge, title, money, alliance or passage and advances no time. Further registrations may add sovereigns. Domestic administration and effective military control remain separate. A playable envoy can be an ordinary traveller. A local noble needs actual authority to sign for a kingdom.

### From contact to a treaty

1. Consult the public register in person. A reader can use `introduce-court` at another capital. The sovereign can also know a neighbour through a public crossing, personal knowledge or existing relations. The court receives no private route or destination facts.
2. Use the local personal desk's `enterprise` choices. An empowered officer can `draft-accord` with `other` and `term`. Use the exact `mission` and `round` returned for subsequent actions. One unresolved text per pair prevents conflicting negotiations. Each side has fourteen days to handle a local text, with at least one hour for deliberation. Representatives can `support-accord` or `oppose-accord`. Binding councils require two distinct current institutional votes and a positive majority. Other governments hear advisory votes.
3. An authorised officer can `send-accord`. Dispatch time follows the quickest available directed public walking route, road maintenance, inspection rules and physical conditions at departure. A sealed letter in transit gives its destination no advance knowledge. Where no public service exists, a willing traveller with an extract from the destination may `carry-accord`, travel by ordinary authorised actions, then `deliver-accord` there. The seal supplies no rift key, invitation or safe conduct. Undelivered personal dispatches lapse in fourteen days.
4. A recipient may `accept-accord`, `decline-accord` or `counter-accord` with a different article. A counteroffer reverses direction, clears signatures and votes and requires another dispatch. The third text is final. The proposer can `withdraw-accord`. Acceptance rechecks the original signer's authority, the local decision, independent signatories and treaty compatibility. Only then does the existing politics ledger enact the agreement. Either sovereign can `end-accord`. A new negotiation respects a seven-day interval from the last change.
5. Check the optional `diplomacy` window for published local agreements. Only authorised local participants see deliberations. NPCs weigh their own dispositions, known native pressure, local conditions, distress, reserves, institutional connections and existing relations. Willing couriers can accompany an independently chosen journey. Calendar notices let distant courts respond during elapsed play.

| Article | Effect once ratified |
| --- | --- |
| `trade` | Protect qualifying freight and lift bilateral inspection delays under existing law. |
| `alliance` | Add the existing right to decide whether to join an eligible coalition. Each government retains its decision. |
| `truce` | Remove bilateral rivalries and suspend hostility under the military rules. Ending the truce does not recreate the rivalry. |
| `exchange` | Trade terms plus a study allowance for an eligible visiting practitioner. All eight native disciplines use their own enrolment records. A divine firmament remains distinct. |
| `refuge` | Alliance terms plus relief for a visiting civilian with less than two copper and no savings. |

A visitor must have read the other signatory's register and cannot be a member of either government. `claim-allowance` transfers two copper from the host's available treasury, preserving its reserve. A visitor can collect once in ninety days for the same pair and programme, including after crossing back or replacing the treaty. No tuition, advancement or discipline is granted.

### Elyndra connections across the territories

- **Provinces and roads.** The public post excludes private gates, personal powers, occupied seats, impassable terrain and guarded sites. Rift warnings require knowledge of both the rift and its local anchor. A warning never reveals the far shore.
- **Settlements.** Territorial guardians can halt civic crews and interrupt market access. A public watch can secure markets for the day on damaged land. It cannot restore a habitat or extend one traveller's permission to a workforce. Cautious officers can prioritise reserves around known risks.
- **Estates.** A house officer who issued a sponsorship may present one accepted, achieved and paid academy distinction against one current term of dues. The sovereign may refuse. Filing consumes the proof across holdings, even if the petition lapses. Ordinary hardship has its own grounds.
- **Government.** A recognised institution's interests, personally known prestige, verified academy awards and known patron ties can shape judgement. They create no rank, extra votes or automatic approval.

For design background, [medieval diplomatic representation](https://cliothemis.com/Between-private-and-public-law-The.html) informed the distinction between a messenger and an authorised representative. The [UN treaty glossary](https://treaties.un.org/Pages/Overview.aspx?path=overview%2Fglossary%2Fpage1_en.xml) informed the separation of negotiation, amendment and final consent. Elyndra's own court forms and game clock determine play.

## Civil courts and government

A surveyed province can constitute its existing government through authenticated `gm-register`. Require an enabled political economy. The following example assumes that the seat, guild and observance already exist and that both bodies have an eligible officer physically present. New seats can be registered later. Established constitutions cannot be silently replaced.

```json
{
  "courtGovernment": {
    "version": 1,
    "seats": {
      "quay": {"form": "assembly", "delegations": ["harbour-guild", "observance"]}
    }
  }
}
```

The province's administration or sovereign retains the existing offices. For `crown`, `house` and `council`, representatives advise the authorised signer. For `assembly` and `confederacy`, approvals require at least two institutional votes and a strict majority in favour. Each institution can speak once through a qualified officer. No vote counts twice through different affiliations. Vacancies, incapacitation, loss of office, occupation and departure matter. No title, treasury, vote, introduction, verdict or payment follows from registration.

### Petitions and replies

Use the local personal `enterprise` actions offered by the engine. The same actions apply to autonomous actors. An outlying petition needs a public walking route in both directions. Delivery and reply use their own travel times. The seven-day response window starts on arrival. Ordinary actions take five minutes, statements three minutes. An urgent hearing allows a decision after ten minutes, an ordinary one after an hour. No skill check is needed.

1. A visitor or resident chooses `file-petition` with `province` and `subject`. A government officer cannot sign their own request. Each locality has one current file per subject. An open case can be withdrawn by its author at the seat.
2. Use the offered `ref` from that filing for subsequent acts. A qualified officer or commissioned delegate opens the hearing with `hear-petition`. Speakers can choose `support-petition` or `oppose-petition` once. Public testimony and institutional votes are counted separately. Neither the petitioner nor the final signer can vote on their own case.
3. The officer chooses `grant-petition` or `deny-petition`. A signature requires the current mandate, control, funds and the underlying policy's own permission. The order settles once with the decision. Officials cannot bypass a pending decision through another menu. Binding refusals last to the end of the original session. Refusal of an actionable emergency with at least two supporting voices and a supporting majority can increase local grievances and reduce confidence. Expiry never grants consent.
4. View `{"records":["court"]}` for local public information. Unrelated dialogue omits the record. The court communicates totals and decisions without naming petitioners or revealing individual votes. Public records do not grant access to private routes, confidential terms or undiscovered laws.

| Subject | Ruling and limits |
| --- | --- |
| `records` | Open the civil register for 14 days. A separate `consult-register` gives the reader a dated extract of public offices and neighbouring administrations reached by public roads. A remote copy opens on delivery. |
| `duty` | Cut the local stall duty by up to five percentage points under the fiscal rules. |
| `works` | Authorise paid public work. Only completed shifts earn wages. |
| `relief` | Open relief during real distress against the existing surplus. Each claim is still assessed separately. |
| `grant` | Use protected government funds for a distressed district. Respect the independence of a separately administered district by using the existing sponsorship process. |
| `passage` | Review an actual inspection delaying public arrivals. A later inspection needs its own review. |

### Delegated hearings

An appointing officer may use `offer-mandate` for an eligible known local member. The recipient may `accept-mandate` or `decline-mandate` within three days. A 30-day commission can end through `resign-mandate` or `recall-mandate`. A commissioned representative may hear and advise. Signing, spending, command and succession remain governed by existing roles. An empty office does not invent an eligible candidate.

Historical inspiration comes from [Parliament's account of private and common petitions](https://www.parliament.uk/about/living-heritage/evolutionofparliament/originsofparliament/birthofparliament/overview/lawmakers/) and [the role of intermediaries and councillors](https://committees.parliament.uk/committee/326/petitions-committee/news/99211/sir-thomas-felton-and-the-first-petition-addressed-to-the-commons). Voting procedure, time windows and the choice of governments are Elyndra rules.

## Estate charters

Authenticated `gm-register` can connect an established noble administration to a senior seat under the same sovereign. A charter needs political geography, copper accounts and economic mobility. Here `manor` and `court` are existing province keys. Both keys can represent territorial administrations at different levels. Every chain must reach its own sovereign. Duplicate grants, self-dealing loops, retroactive dates and unearned credits are rejected.

```json
{
  "estateCharters": {
    "version": 1,
    "grants": {
      "manor": {"liege": "court", "amount": 5, "firstDays": 30, "termDays": 90}
    }
  }
}
```

Use the existing local `enterprise` actions with `kind` and `province`. Decisions cost five minutes unless a shift is stated. The engine quotes costs and derives the account, term and authority. The same options feed NPC livelihood decisions.

- `pay-estate` pays as many whole accrued terms as available house funds and the recipient account allow, oldest first. Preserve operating reserves. There is no automatic debit. A 14-day grace period precedes arrears. Arrears suspend new settlement charters, leaving titles and existing settlements intact. Occupation or loss of either seat pauses the obligation clock, including deadlines for replies.
- `commission-service` also takes the offered public walking target as `route`. A funded local house can open two voluntary one-hour shifts for seven days. Each completed `estate-service` shift pays one copper and costs light exertion. Completion settles one term and saves 10% of base walking time in both directions for 30 days. Inspections still take their full time. A missed deadline preserves earned pay and leaves the term outstanding. Construction and maintenance windows use elapsed world time.
- `petition-estate` presents a verified shortage, displacement or arrears. A separate officer has 14 active days to choose `aid-estate` from their own treasury, `remit-estate` for one outstanding term or `decline-estate`. A house can file once per term-length interval. An active work commission protects the same term from payment and remission.
- After a term has been settled and the account is current, `reduce-dues` (house) or `increase-dues` (liege) proposes a one-copper change for future terms. The other office chooses `accept-dues` or `refuse-dues`. Both need appointment and treasury powers. One offer per settled term, a 14-day response period and a fresh mandate check prevent unilateral or retroactive changes. A new relief petition supersedes an unresolved offer.
- Through the normal political actions, a head can nominate an eligible heir. The heir accepts or rejects independently. A death creates a seniority vacancy only where existing law allows it. A tie remains disputed. Personal inheritance and the obligations of office are separate. An heir who takes office inherits the house account and its existing deadlines.
- Select `{"records":["estates"]}` for the local charter and public work notice. Authorised officers at the estate or senior court can also see the corresponding obligations and pending decisions. Dialogue and ordinary turns keep their existing panels.

The design takes inspiration from reciprocal duties in [Fulbert of Chartres](https://sourcebooks.fordham.edu/source/fulbert1.asp) and the treatment of payment in lieu of service in [The National Archives](https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/medieval-early-modern-soldiers/). The rates, work benefits and deadlines are Elyndra game rules.

## Settlement development

In a world using [political geography](#political-geography), a GM can enable development with `gm-register` input `{"settlementDevelopment":{"version":1}}`. The same registration may establish the geography. This starts observation at the current date. No earlier births, disasters, buildings or payments are inferred. New civilian districts join automatically, including those that emerge in another realm. The map can describe a city without creating a population for it.

**Local record.** Request `records: ["settlement"]` for the present location. It is also available during exploration and administration. Visitors see local conditions, public roads, accessible shops and current project terms. The existing administration record governs treasury and supply reports. The number of civilians can represent a ward, a relief district or a whole settlement. Named people remain independent. No census of a capital is inferred from a relief office.

**Growth and decline.** A cohort starts with neutral prosperity and an assumed 10% housing margin, rounded up with at least two places, subject to the population ceiling. The existing civilian calendar owns food consumption. Stability, infrastructure, usable land, control, displacement, grievances, net production and a protected three-day supply determine whether a day supports growth. Every 180 qualifying days a settled population of at least two can grow by about one percent, subject to housing, food and storage limits. If space is full, at most 179 days carry forward. A loss of security interrupts growth. After 30 consecutive days without sufficient food, five percent of the remaining residents, rounded up, are displaced. They still need provisions. Relief breaks the hunger streak. Event forecasts and military plans use the same supply and displacement rules.

**Recovery and work.** A local treasury officer can arrange homes for displaced households through `resettle-households` where there is no existing resettlement programme. The usual civilian order checks authority, conditions and costs. Displaced newcomers can receive emergency shelter even at capacity. A voluntary permanent move requires room. Existing migration orders still require their own mandate and provisions.

**Investment.** Economic mobility supplies the personal enterprise actions. Use an offered `commission-project` with its district and project, followed by `build-project` shifts chosen by eligible people at the site. A local officer must have the relevant mandate. The official cannot claim their own shifts. The project must protect three days of food. Each planned shift consumes one provision per fifty initial civilians, rounded up, for the local workforce at commissioning. At most one hour of named labour can finish in each 24-hour interval. A fiscal district pays one copper per completed shift from above its reserve. Communities without a treasury can use voluntary labour. An unfinished project expires in fourteen days. Completion starts a thirty-day interval before another project.

| Project | Shifts | Result |
|---|---:|---|
| Housing | 4 | Adds a quarter of the initial population in housing places, with at least ten |
| Irrigation | 4 | Adds two productivity points within the existing limit |
| Granary | 3 | Adds storage space, with no free grain |
| Market | 5 | Opens a square serving a supplied, connected community |

**Service and rank.** An active community below fifty residents has hamlet-scale services. A settlement with at least a hundred residents, sufficient stability, prosperity of 65, a market square and a usable public road can support a market town. City-scale service also requires two thousand residents, two roads, infrastructure of 80, prosperity of 85 and two other completed improvements. Working markets reduce only the local scarcity markup, by ten or fifteen percentage points respectively. Shortages, damage or occupation can disrupt service. Legal title, the established place name, fixed contracts and actual inventory remain separate.

**Territorial expansion.** For an established, willing founding party add `"charter":{"origin":"district-id","province":"province-id"}` to a civic `gm-expand` order. The hub must be the origin. The current civic founder must also be the provincial administrator or sovereign, with a safe site, protected supplies and productive surplus. The party can comprise up to one quarter of resident civilians. The original community must still be able to feed itself. The existing exchange supplies initial merchandise, provisions and money. The GM registration moves the party, creates the settlement and extends the province together. Fresh named residents use normal generation. An ordinary historical introduction grants no territorial claim. Neither action reveals the new destination to an uninformed traveller.

## Political geography

An authenticated GM can register existing territory through `gm-register`. Use the actual identifiers of organisations and places already established in that world. An example input follows.

```json
{
  "politicalGeography": {
    "version": 1,
    "provinces": {
      "uplands": {
        "name": "Upper March",
        "kind": "province",
        "sovereign": "crown",
        "administration": "march-house",
        "seat": "hillfort",
        "locations": ["hillfort", "east-village"]
      }
    },
    "unclaimed": ["outer-commons"]
  }
}
```

A jurisdiction has one seat inside its own territory. Its kind can be `province` (the default), `district`, `estate`, `city-state` or `frontier`. Administration defaults to the sovereign. Existing settlements retain their own civic institutions. Register additional provinces or use `{"politicalGeography":{"version":1,"extend":{"uplands":["new-site"]}}}` to place a previously unassigned site. The GM must establish the basis for the assignment. Duplicate claims and provinces spanning distinct known physical worlds are refused. Unassigned sites can still have inhabitants, customs, gods and creature territories.

**Reading the map.** The GM's local context includes the civil authority and current controller. A scene request with `records: ["geography"]` gives the actor a local public record. Only known legal codes show courts. A change in military control affects the site, leaving the province's historical affiliation intact. Administration grants no automatic title, tax power, office, custody right or access to a private ledger. A new arrival uses the same rules as an established inhabitant.

**Travel and trade.** Directed public roads define neighbouring jurisdictions. Movement previews and receipts distinguish internal travel, provincial boundaries, international crossings, occupation and the edge of mapped authority. Hidden roads, knowledge gates, special passages and rifts keep their own requirements. The trade system honours active trade agreements and alliances between governing powers alongside agreements between local authorities. Installing the map issues no orders, starts no rivalries and sets no rates.

**Border orders.** With economic mobility enabled, a sovereign officer with appointment or command authority at an operative seat may take an offered personal enterprise action. `inspect-border` and `restore-passage` identify a destination `province` and the neighbouring foreign province `from`. Either action takes five minutes. An inspection adds five minutes to each inbound public crossing for up to three days. Reverse traffic is independent. No fee or check applies. Occupation, impassable terrain or an applicable trade agreement, alliance or truce suspends enforcement. Public travel, mounted travel, NPC routing, freight, marches, convoys and civilian relocations account for the delay once. Cargo, speed and group size cannot multiply it.

Independent officers can respond to rivalries or hostilities and lift inspections. During a wait, an eligible distant official can also finish a chosen political action on the shared calendar. The engine checks it again when due. This neither supplies a player's answer nor broadcasts distant activity.

## Political economy

After [economic mobility](#economic-mobility), an authenticated GM can register the following input once. It opens local decisions in every existing fiscal district and in new fiscal settlements as they register. It preserves the campaign clock, established rights, budgets, stock, existing duty rate and previous transactions.

```json
{
  "economicPolitics": {
    "version": 1
  }
}
```

An optional `ports` map inside `economicPolitics` can give a government customs jurisdiction at an existing freight destination without a fiscal district. Each entry uses its organisation ID as the key and an object containing the location ID in `location`. The kingdom or customs office needs a direct link to that place and a treasury. Receipts go to that treasury. A displaced port loses authority. The current controlling organisation governs a civilian district.

Use the existing local personal action target, intent `enterprise`, with `district` and `kind` in `inputs`. Use the district ID or, for a port, its organisation ID. Discover actions with the local action inspector. Eligible locals and visitors can participate. Policy changes require a present officer with treasury permission. NPCs weigh the same actions through their ordinary turns.

| Decision | Additional inputs | Consequence |
|---|---|---|
| `set-stall-duty` | `percent` from 0 to 25 | A weekly change replaces the default for local qualifying sales. The seller pays from takings. Unrest, instability and low food constrain increases. |
| `open-relief`, `claim-relief` | Opening takes an `amount` of 1 to 24 copper | One weekly authorisation lasts 72 hours. An eligible person can collect up to two copper once. Savings count towards the private means test. |
| `open-works`, `work-project` | Opening takes 1 to 4 `shifts` and a `wage` of 1 or 2 copper | One weekly offer lasts 72 hours. Each worker may take one light hour, earning wages and adding one point of stability up to 90. Reconstruction still requires materials. |
| `set-tariff` | `percent` from 0 to 25 | Importers pay in addition to the advertised price. The carrier receives the full quote. Fractional copper carries forward. |
| `embargo-route`, `charter-route`, `reopen-route` | Destination order in `route`, plus `organisation` for a charter | A seven-day closure or exclusive right affects public orders. Check actual membership and delivery conditions again on arrival. A government may reopen early. |
| `sponsor-district` | `org` | The sponsor contributes three copper from available organisational funds. A week of public support can break a tie between equally priced tenders. |
| `offer-provisions` | `quantity` of 1 to 8, total `price` up to 3 copper per unit, `kickback` of zero to half the price, optional `org` | An independent supplier offers real local surplus to the district. An offer lasts a week. |
| `approve-provisions`, `reject-provisions`, `withdraw-provisions`, `supply-provisions`, `audit-provisions` | Offer revision in `proposal` | An independent official decides, the supplier controls delivery and an uninvolved party can audit a payment for 14 days. |

Public offers share one treasury. Recheck surplus above the district reserve before each payment. Clean-up uses light-work eligibility, elapsed time and stamina without a skill roll. Approval alone moves no stock or coin. At delivery, the district pays the accepted price once and any private payment comes out of that price. A proven kickback harms standing and civic confidence where applicable and bars both participants from tender activity for a week.

Trade protection follows active trade and alliance treaties. A local staple shortage suspends restrictions and duties on that food. High grievances suspend exclusive access and embargoes. A sponsor with an established carrier may attract a willing official's support for a non-food charter. Public duties cover registered freight and established merchant routes. Household gifts and private barter stay outside customs.

The optional economy record shows local terms and the viewer's own opportunities. Other households' means, private offers and unaudited kickbacks stay outside public notices. Decisions and effects are prospective. Existing worlds can continue without activation.

## Economic histories

### Read the means of a person or institution

Use the same private selection with `gm-context` or in the `brief` command’s `selection`. An example for a continental opening follows.

```json
{"wealth":{"ids":["solmere-head","house-solmere","market-lythria","lythria"],"newKind":"business"},"nativeQuote":{"system":"arcane","kind":"site","hours":3}}
```

Either key works independently. `wealth.ids` takes up to 20 actual account IDs. `newKind` can be `person`, `organisation` or `business`. The focused development read carries the same guidance for new and returning practitioners. In an ordinary turn, `privateGM.cashClues` compares only the purse and savings of the current participants. A focused read adds debt, agreements, known accounts, private biography, sites, stock, stakes, affiliations and reserves as available. An unrecorded account is unknown. The GM uses this information privately. Player disclosures and the economy window retain their existing knowledge and access checks.

The following are comparison points for liquid funds after recorded debt in a copper economy. Household support, hardship, local prices, productive assets and arrears matter independently. A cash band carries no social title, family authority, cultivation benefit or spending permission. Leave unpriced sites, future receipts, restricted money and unique relics out of cash.

| Comparison | Lower bound | Comparison | Lower bound |
| --- | ---: | --- | ---: |
| Destitute | Zero or less | Affluent | 1 gold |
| Impoverished | 1 copper | Wealthy | 10 gold |
| Subsistence | 4 copper | Extremely wealthy | 1 platinum |
| Working | 10 copper | Magnate | 10 platinum |
| Comfortable | 1 silver | Sovereign-scale | 100 platinum |
| Prosperous | 10 silver | Transcendent | 1,000 platinum |

One platinum is one million copper. The upper comparison has no design ceiling. Currency amounts, totals and transfers must stay within safe whole copper arithmetic.

### Establishing older holdings

A new continental world recognises the earlier trading seasons, estates and institutional endowments at opening. A separately authored world retains its own setting. An existing compatible continental campaign needs explicit approval and a single trusted `gm-register` with `{"economicHistory":{"version":1,"continental":true}}`. Omit `continental` for an empty enrolment. Only the initial activation accepts either flag. A later household, organisation, business or new discovery can include the following alongside its ordinary registration. Use a standalone registration for existing people. For new businesses, recognise earlier holdings before taking on investors or lenders. Under `developSubject`, include `economicHistory` inside the development for a new person and their new clan after activation. Older accounts are never filled merely by a rumour, new name or promotion.

```json
{
  "economicHistory": {
    "profiles": {
      "pilot": {"basis":"Private sale of a chart press before the story began","capital":2300000,"income":"Chart licences","assets":"The plates are held in trust","obligations":"Two apprentices depend on the household"},
      "pilot-guild": {"basis":"Clearing fees retained over three generations","capital":850000000,"access":"Two officers hold the keys","influence":"The guild certifies new pilots","resources":"A limited tide-sensing workshop"}
    },
    "streams": {
      "chart-rights": {"from":"pilot-guild","to":"pilot","amount":500,"everyDays":30,"periods":12,"basis":"Annual agreement for access to the route plates"}
    }
  }
}
```

The account and parties must exist when the declaration resolves. A profile is unique per account. `capital` is the additional, previously unrecorded historical amount in copper. Supply a specific `basis` and omit capital for descriptive history alone. The other optional text fields describe background and grant no goods, title or legal access. Never count previously recorded wealth or earnings again. Never use history to cure a played loss or invent a player's funds. Historical amounts enter the account once. They adjust the initial comparison on enrolled purses, leaving subsequent earnings, gains, savings and existing receipts intact. Normal acquisitions, inheritance, loans, sales, gifts, construction and losses continue through their existing owners.

Recurring agreements cover off-screen rights, rent, maintenance and licences between independently consenting NPCs, organisations and operating businesses. Each unique agreement begins prospectively and charges after the specified number of dawns. For a year of monthly terms use 12 periods of 30 days if that is the agreement. The payer's free funds and the recipient's capacity limit settlement. Existing household, wage, freight, credit and organisational reserves take priority. Shortfalls remain due. A party's death or business closure stops further collection. No agreement can debit or credit a player directly. Use the player's own actions for personal deals. These transfers confer no experience, output, tax credit or distribution rights. Never repeat a cost settled by another mechanic.

### Private supernatural quotations

Use `nativeQuote.system` with `martial`, `arcane`, `soul`, `runic`, `dimensional`, `transmutation`, `covenant` or `mysticism`. An estimate can use `kind` of `site` or `service`, an optional local `actorId` and `hours` from 1 to 720. A new service may include `providerId`, an existing effect `grade` and `inputs` listing distinct local lots to buy. Density affects access value and recovery cost differently. Use earned release proficiency where a provider is identified. The effect premium applies once. Compare with real wages, materials and scarcity. A rare working may be unavailable at any price.

For an existing offer provide its `targetId` with `kind` of `supply`, `commission` or `service`. The actor is the worker for an existing native job. The quote honours the live target and cannot create an offer or reserve access. Recheck actual delivery, practitioner capability, consent, conditions and payment. Use the normal trade, commission or reward action. Never buy a spirit's assent, patron approval, an awakening or an unproven capability.

## Economic mobility

After [enterprise networks](#regional-production-and-liquidation-auctions), an authenticated `gm-register` may add `economicMobility` once. Existing purses, skills, jobs, property, family decisions and time remain intact. Opening balances include personal coins declared through historical attainment for a newly registered person. Opening cash sets the initial peak and determines whether the purse starts below its household reserve. Earnings, transfers, recoveries and changes in wealth count subsequent play only. Each eligible actor with a purse participates, including new arrivals. Individual opportunities still depend on local conditions, capability and personal knowledge.

```json
{
  "economicMobility": {"version": 1},
  "ventureOffers": {
    "quay-stall": {"name": "Quay provisions", "source": "public-rations", "capital": 4, "price": 2}
  }
}
```

The optional `ventureOffers` map may also be supplied later. It uses an existing local public seller of ordinary food or material. Choose a new vendor ID and an asking price per matching lot. Each opening adds empty premises, an unfunded account, a local supply order and a counter. No owner or customer is assigned. The first eligible person to use `enterprise` with `{"kind":"found"}` at that business puts up the full capital and buys the first lot from the supplier. Unavailable stock or insufficient capital prevents the purchase. The operating business uses the existing wage, sale, earnings, borrowing, transfer, estate and insolvency rules. Other customers decide whether to buy.

### Employment and setbacks

See [Living professions](#living-professions) for local hiring, NPC decisions and evidence recorded across calendar waits.

Employers may post junior and skilled work in trades they support. A sale or qualifying paid work can fund a real vacancy once existing commitments, supplies and working cash are covered. Two successful paid shifts with participating employers or a matching skill qualify someone for junior work. New skilled work on the full mastery curve requires Competent mastery (30). Junior shifts can teach to that standard. Already funded offers keep their posted terms until filled. Compact worlds retain the earlier 20 requirement. These one-hour jobs pay two and four copper respectively on success. Professional checks, stamina, knowledge and local access still apply. Assistance earns experience toward junior work without conferring a licence.

A shortfall below the household reserve starts a clock. Savings count towards that reserve. Recovery ends the current shortfall. After a week of hardship, a skilled person without suitable work may consider ordinary helper shifts without losing their trade. NPCs weigh obligations, income, caution, ambition and family circumstances when acting. No automatic wages, promotions, crisis fees or family payments follow from the passage of time alone.

### Personal money and family

When economic histories are active, a personal loan over 1,000 copper or longer than 30 days requires the authenticated GM's affirmative decision for the individual lender. The maximum term is 365 days. Large self-priced sales and NPC-paid services also need express willingness. Check the real reserve and actual repayment. Retain the character's freedom to refuse.

Use the actor's local private purse target from the existing action list. Use `enterprise` with one of the following inputs. A personal action takes a minute and needs no shop or skill roll.

- `{"kind":"save-coins","amount":3}` sets aside three real copper. Only purse funds can be spent. `draw-savings` releases the requested amount. Neither counts as new income. No interest accrues.
- `{"kind":"request-support","recipient":"known-relative","amount":2}` communicates one private request lasting up to seven days. It grants no right to payment. `family-support` transfers an actual gift to the named person. Both people must be present and know the relationship and each other. The sender may choose a smaller gift or decline to act.
- The original testament and inheritance actions settle a deceased person's savings with the purse once. A receipt's savings figure is included in its coin total. A successor receives property under the existing estate rules.

The optional economy record separates pay, savings, family gifts, inheritances, outstanding debts and business interests. A change in purse plus savings measures the change in liquid funds since enrolment. Do not price unique possessions or count a claim as cash. Financial history and hardship belong to the individual. A public counter, nearby relative or merchant has no automatic access to those figures.

## Regional production and liquidation auctions

After [enterprise governance](#business-transfers-succession-and-insolvency), an authenticated `gm-register` may add `enterpriseNetworks` once. Activation alone changes no purses, shifts, ownership, supplies or clocks. Each order map is optional. The following fragment assumes a newly posted paid job and its matching public retail listing, a production recipe consuming steel and an industrial freight bid. They may all be registered together.

```json
{
  "enterpriseNetworks": {"version": 1},
  "productionOrders": {"pin-shift": {"recipe": "press-pins", "limit": 6}},
  "standingProduction": {"pin-shift": {"counter": "buy-pins", "limit": 3}},
  "procurementOrders": {"import-steel": {"job": "pin-shift", "batches": 2}}
}
```

**Procuring supplies.** Bind a non-resale destination bid by its route ID. For an independent local order, give a new target ID and include `item`, `quantity` and `price` with `job` and `batches`. The buyer pays the quoted total copper per lot. The ordinary `sell` action transfers the seller's actual stock. No delivery is guaranteed. Remaining shifts, tool life, existing materials, output space and cash after payroll bound the order. Stock arriving through other channels counts too. A public supplier may advertise a distant buyer's terms. Travellers must still move their cargo, and the buyer can fill its order before they arrive.

**Working a standing shift.** Only newly registered, explicitly recurring production jobs qualify. The `limit` under `standingProduction` caps open shifts at 1–8. The production order separately limits finished units. Workers need the relevant skills and access to a full batch of the employer's materials and equipment. A successful shift pays through the usual profession action and shows the output made for the employer. Each qualifying sale can fund one replacement shift if the firm has room and can cover wages. An ordinary service job retains its previous terms. Independent workers weigh their existing careers and commitments. Merchants can carry additional lots from familiar suppliers within their budgets.

**Liquidating residual stock.** A closure under this policy preserves the creditor's remaining rights. At the closed business desk, a holder or creditor with unrecovered losses may use `enterprise` with `{"kind":"open-auction","listing":"buy-pins"}`. Only known ordinary food or material lots at eligible standing counters qualify. One lot is available for 72 hours. The asking price starts at the market quote, then falls to 75% and 50% on successive days, rounded up. Use `{"kind":"bid-auction","listing":"buy-pins","price":4}` with the current exact price. The first eligible buyer to accept pays and receives the lot together. A stale bid fails, and expiry leaves stock in place. Creditors and owners cannot buy their own lot.

Proceeds preserve contracted wages first. Creditor recovery stops at the unpaid loss. Surplus stays in the closed business. A proved inheritance can transfer outstanding recovery rights. Closures predating activation acquire no inferred creditor. Consult the optional economy record for public offers and private holdings. Never expose a buyer's books, move money from a preview or reopen a firm through narration.

## Business transfers, succession and insolvency

An authenticated `gm-register` can enable `enterpriseGovernance` once in a world with [business finance](#businesses-credit-and-regional-trade). Use the campaign's matching runtime. This example also records a second financing option at an existing merchant that accepts credit.

```json
{
  "enterpriseGovernance": {"version": 1},
  "creditRequests": {"independent-mill": {"principal": 5, "interest": 1, "days": 28}}
}
```

The optional `creditRequests` map can be supplied later. Registration creates opportunities without assigning ownership, naming beneficiaries, advancing time or moving funds. Use normal local actions, revision checks and request IDs for every decision. These decisions take five minutes and award no practice.

- **Resale.** At the enterprise desk the holder can submit `{"kind":"offer-stake","buyer":"known-actor","units":1,"price":4}` as `enterprise` inputs. Each unit represents 10%. A sole proprietorship sells as a whole. Both parties must be present and know one another. The buyer may choose `accept-stake` or `decline-stake`, and the seller can choose `withdraw-stake`. Offers last seven days. Acceptance transfers the price to the seller and the stake with its proportional unpaid earnings to the buyer. The business retains its debt.
- **Succession.** Eligible people who meet and know each other or have established parentage can choose `bequeath`. The engine updates options on contact. A GM may also use `{"refreshTestaments":true}`. An election privately informs its two participants. Only the current beneficiary with a valid notice may claim through `inherit` after a recorded death. Shares, accrued distributions and outstanding lender rights follow that claim. Pending deals cannot bind an heir. Unclaimed assets stay in the estate.
- **Working capital.** A sole owner may use `request-credit` with principal, total interest and days, or `withdraw-credit`. With economic histories, the principal and total due can reach the safe integer limit and the term is 7–365 days. Other worlds retain 1–1,000,000 copper and 7–90 days. Interest ranges from zero to a fifth of principal rounded up. A proposed amount is only an opening for negotiation. The lender submits `fund-request` with the exact quoted figures. Funding transfers real copper and allows one outstanding note per firm. The original `lend` terms remain available where authorised.
- **Overdue debt.** Receipts can cure arrears. The lender can use `extend-credit` once to move the original deadline forward 14 days. After seven days overdue, with no spare cash for repayment, the lender may choose `file-insolvency`. Administration blocks new commitments, stake sales and payouts. Existing wage claims remain protected. Owners may recapitalise. A creditor may use `recover-stock` with an accessible standing listing for food or material worth at most the outstanding debt. The creditor receives the actual lot at its current market value. Full repayment ends administration.
- **Closure.** After a further week in administration with an empty till, the creditor may deliberately choose `close-business` and absorb the recorded loss. Closure stops trading and hiring. Remaining goods and ownership records stay with the closed firm. There is no automatic asset auction.

Independent characters weigh their own resources, relationships and circumstances. A private quote, a will and a missed payment each have distinct consequences. Never infer a player's acceptance from an NPC decision.

## Businesses, credit and regional trade

An authenticated `gm-register` can add `enterpriseExpansion: {version: 1}` once to a world with [local trade](#local-trade-and-household-money). Both policies can be registered together. New copper worlds in this build start with both. Every independent employer with a helper posting gets an operating account and an action target linked to the existing merchant. Registration adds no cash, equity, supplies, debt or elapsed time. Established owners keep their original interests. Explicit offers, orders and routes can accompany adoption or be registered later.

The following example uses previously registered identifiers. Each map is optional.

```json
{
  "enterpriseExpansion": {"version": 1},
  "businessTerms": {
    "independent-mill": {"equity": true, "credit": true},
    "new-counter": {"founder": "founding-actor", "unitPrice": 2}
  },
  "productionOrders": {
    "paid-mill-shift": {"recipe": "mill-flour", "limit": 12}
  },
  "tradeRoutes": {
    "port-import": {"source": "inland-buy-grain", "outlet": "port-market-counter", "price": 6, "limit": 12, "resale": 8}
  }
}
```

### Ownership and cash flow

Use the local action's actual `targetId`, `intent: "enterprise"` and quoted `inputs`. These are single decisions with normal location and access checks. Each finance action takes five minutes. A physical contribution uses the listing time with a one-minute minimum.

- `{"kind":"invest"}` buys one 10% stake from a willing business, up to 40% outside ownership in total. The default subscription price is one tenth of cash plus half the value of quoted stock, rounded up to a whole copper with a one-copper minimum. Each item uses its least expensive posted unit price once. With economic histories, the original subscription price is a minimum. From one silver in net cash after credit, the current floor is 10% of that cash, rounded up to silver at one gold. Use the actual offer’s `units` and `unitPrice`. One to four units together must fit the outside ownership limit. A changed price requires a new decision. Existing bilateral transfer offers keep their terms. A holder can also `recapitalise` with an explicit positive `amount` without acquiring another share.
- `{"kind":"found"}` requires the named founder to contribute ten units of capital to a new empty firm. That person acquires full ownership on payment. The founder can supply a listed lot of ordinary food or materials from their own inventory through `{"kind":"stock","listing":"retail-target"}`. A holder can put another unit of cash into a firm using `{"kind":"recapitalise"}` without receiving another stake.
- `{"kind":"claim"}` pays whole earned copper within free cash, after protecting posted wages and settling credit. Half of each increase in the firm's highest cumulative operating surplus is available proportionally to recorded owners. Sales less purchases, payroll, duties and financing costs determine the surplus. A loss has to be recovered first. Neither previous profits nor capital contributions generate a new entitlement.
- `{"kind":"lend"}` advances ten copper from an actual purse to a participating firm with less than ten copper free. Only one note can be outstanding. Eleven copper is due after fourteen days. The normal clock services the debt from available cash after contracted wages. Any unpaid portion stays in arrears, blocking new helper shifts, ordinary procurement and distributions. New receipts or capital can cure arrears. There is no automatic refinancing, punitive compounding or seizure of private belongings.
- Experienced NPC traders can consider proven local businesses after protecting personal and household reserves, and can collect their own distributions. Circumstances, personality, priorities and existing commitments matter. Never auto-invest a player's purse. The optional economy window shows available terms and the viewer's own interests. Only a full owner sees their firm's cash and operating result.

### Stock and transport

A production order attaches one ordinary recipe to a skilled, paid work target. A successful shift can consume available employer stock and make a bounded lot. The usual skill, knowledge, tool, wage and recipe conditions apply. No additional roll or extra labour payment occurs. If inputs are missing the existing service may still proceed, yielding no finished stock.

A trade route posts a standing bid in a different reachable market. The seller needs the physical lot at the destination. Supply, personal funds, ordinary travel, available wages, other commitments and the buyer's remaining demand all matter. A resale counter lists actual delivered stock. Omit resale for production inputs. A trader who knows the supplier can weigh the destination against existing opportunities without inspecting a distant buyer's purse. Institutional depots and protected shipments retain their original authorities.

## Historical starting eras — WG-02 (initial executable package)

New staged gateway drafts accept `worldOptions.era`: `random`, `concord`, `cultivation`, `withering`, `enlightenment`, `geniuses`, or additional named profiles `war`, `beasts`, `divine`, `heroes`, `brutal`, or an authored `{name,year,aether,spiritual,technical,provisions,talent,masters,education,conflict,vitality,spatial,ecology,devotion,culture}` with optional condition fields (`scarce`, `ordinary`, `abundant`). Omitted gateway choice selects a seeded era; the legacy programmatic constructor defaults remain unchanged. The first package authorises era-specific dates, local annals and other-world calendars, actual native instruction duration, generated provision stocks, civic productivity and grouped potential for generated specialists and representative established Martial, Arcane, Soul and Runic practitioners in abundant or diminished ages. Historical attainment uses the existing native authoring owner; no existing actor is upgraded. These are initial contextual authoring coefficients, not universal laws. The GM must still substantively fill the draft per WG-02. Cultural profiles influence generated specialist biographies and independently weighted livelihood motives, local observances and contested institutional relations, and actual school capacity, admission and tuition. The next integration authors actual era-specific paid institutions, local council roles, engineering/security route durations, enlarged beast habitats, distinct native exercise conditions, competing divine traditions and planned military campaigns with actual civilian reserve allocation and independent mobilisation goals. These do not establish completed battles, compulsory patronage, or global creature sovereignty. Era parameters remain provisional. An additional seeded non-Concord regional polity now establishes distinct government permissions or dynastic eligibility, dominant locally weighted peoples (including a native sapient Velari population in the beast era), actual civilian economies, unique occupations and apprenticeship, travel routes, family history and a validated native elder. Enlightened and genius societies include historically inscribed Runic apparatus with paid operation and ordinary maintenance. GM-authored eras now optionally include customCulture (value, customs, pressures, motives), histories keyed by existing world ID, and civilisations (a list of up to eight contextual polity profiles with unique IDs, new or compatible existing profession definitions and optional local culture, community weights, original species, names and historical attainment choice). An empty civilisations list suppresses the example polity; the ordinary world-fill registration path remains open-ended for other governments, peoples, histories, beings and technologies. The five representative kingdoms remain; this is not yet a complete replacement of their canonical genesis. Local eras can be authored through era.localEras keyed by registered world or regional scope. Starting stocks, curricula and local institutions use the corresponding context. Calendar recognition after established history uses ordinary gm-register calendarSuccessions: {calendarId:{era,year,fact}}; this appends a new date epoch at current time, with a pre-existing factual cause, and does not alter inhabitants, native laws or resources. New opportunities can be registered alongside it; the event/economy/native owners remain responsible for underlying changes. An optional polity elder supplies authored name, race, age, history and native attainment descriptor to the existing historical native owner. A polity can adjoin any registered inhabited region using a local borderLocation, including another world; the actual scope parent and road stay within that world, with existing rifts governing interworld travel. Authored annals can be regional as well as world-wide. Automatic era transition triggers, broader political/beast/divine histories and cross-system environmental integration remain open. Existing campaigns are unchanged.

## Current operational contract — H01/H02 consolidation

The sections below are chronological implementation notes, not a current list of missing functionality. Their historical test counts, early candidate limits and "future work" statements describe the revision at which each section was written. For current scope, approved amendments and outstanding work use [COMPLETION_ROADMAP.md](COMPLETION_ROADMAP.md), [AGENTS.md](AGENTS.md), the native law implementations and [PANEL_STANDARD.md](PANEL_STANDARD.md). Do not restore an earlier candidate rule merely because it appears in the historical notes.

- **GM and engine:** the GM interprets freeform intent, portrays characters, creates coherent contextual opportunities and narrates authorised results. The engine owns uncertainty, actual resource expenditure, eligibility, independent decisions, knowledge, time and persistent consequences. A contextual attempt is a fallback, never a bypass of an applicable native or professional law.
- **Advancement:** the nine distinct native systems use their own architecture, demonstrations, refinement and capabilities. Grouped potential and congenital or inherited advantages change opportunities, aptitude, efficiency and native capabilities; a shared time requirement, CP ladder or generic rank equivalence is not a replacement. Professional practice advances the skills exercised in the work. Early guided-practice examples remain supported where registered but are not the normal native progression law.
- **Current native law and combat:** Martial, Arcane, Runic, Soul, Dimensional, Living Transmutation, Spirit Covenant, Mysticism and Godhood retain separate attained anatomy, mastery, resources, expressions and conditions. Phase V longitudinal progression and combat balance are integrated in PR #78; the final targeted regression passed 195/195, with earlier protected world-scale 13/13. GM-led narrative duration and repertoire use follow AGENTS.md and NARRATIVE_STANDARD.md; engine outcomes and persistent chronology remain authoritative. Practical gameplay/runtime release is distinct from source integration. Current gameplay uses the refined native laws and rejects obsolete rule configurations rather than silently upgrading saves. Attained capabilities and funded active manifestations are distinct; actual combat, recovery, original creation and transmission use existing native owners and shared chronology. World/realm-scale applications must have real consequences; no universal rank multiplier or automatic authority from a title.
- [Personal manifestations](#designing-a-personal-manifestation-in-play) can take any form in all eight personal disciplines. Start with a vivid ability and a real choice it creates. Keep its active benefits, paid techniques and potential growth distinct. Let the practitioner give it character. The same underlying action can serve very different people. Each discipline retains its own limits, evidence, resource costs, permissions and resistance. Ascension preserves a mortal's earned personal manifestation under its own law. Godhood grants no second one.
- **Beast Taming:** a specialised professional and relational framework, not a tenth personal cultivation path. Creature-owned biology, inherited supernatural power, voluntary bonds and independent resources remain authoritative. No borrowed DNA/sync mechanic or automatic transfer of beast power to a trainer.
- **World-first creation:** follow NC-01, WG-01/WG-02 and CC-01. Prepare and inspect an unpublished world draft, substantively author the world through the existing world-fill registration, obtain the player's explicit choices or delegated randomisation, then finalise that same draft. Never regenerate a campaign on resume. Narrative-only dialogue and read-only presentation do not require a roll or world advancement.
- **Shared world:** named actors, ordinary health and injuries, resources, institutional accounts, material stocks, chronology and knowledge retain common owners. Independent NPC actions use that same resolver. Historical descriptions of incapacitation, consent, medicine, professions and scheduling below must be read in light of subsequent implemented packages.
- **Divine continuity:** mortal, divine and incarnated identities remain separately owned records with explicit persistent links. DP earned through recognised patronage, DEU and mortal resources are distinct. Recognition, worship, institutional labour and native attainment are separate decisions and actual transactions.
- **Local gameplay:** `gameplay-scene` exposes feasible local opportunities and contextual records; explicit `gameplay-progression`, `gameplay-composition`, `gameplay-institutions`, `gameplay-patronage` and `gameplay-continuity` queries retain their existing authority. Use `scene:'divine'` for local patronage/continuity opportunities. A selected linked actor must be explicitly identified on later commands. Use the existing GM batch gateway for bounded explicit scene actions and read-only reconciliation; ordinary autonomous turns retain their own actor decisions. Through the authenticated local HTTP `/command` endpoint the GM can request `{intent:'gm-scene',actorId:'a',selection:{scene:'ordinary'}}`, submit `gm-batch` with the explicit batch envelope and reconcile the exact original envelope using `gm-batch-reconcile`. The compact read returns only the chosen player perspective's disclosed facts and contextual records; private GM context remains a separate authorised inspection. Native chat presents authorised records using LC-01, with the local visual fallback consuming the same data. This is not an automatic deployed native-chat renderer or a claim of the complete stage-emblem collection. The authenticated local transport is not evidence of a deployed, accessible live ChatGPT provider. Mutations require the original request and revision, and uncertain acknowledgements require reconciliation rather than another roll.

- **Time skips:** use `gameplay-turn` with explicit `maxSeconds` and `worldTurns` for authorised routine activity. Repeat a single action or a mixed `sequence` within the existing 48-action budgeted bound. Quiet calendar passage uses `wait-period-<seconds>` (up to 30 days per action). Certain capped native exercises in eight disciplines can consolidate funded repetitions with `inputs:{sustainedSessions:N}` and an explicit time budget; uncertain exercises, proofs and shared divine essence extraction remain individual. Stop at actual resource, benchmark, deadline or material interruptions, and narrate only committed changes. Independent NPCs choose their own funded activities; elapsed time does not confer invented births, deaths, ranks or complete off-screen histories. Longer skips continue within the authorised scope using remaining time and the same shared clock. See [AGENTS.md](AGENTS.md) for exact action options and the persistent Library workflow.
- **Hybrid calendar.** A budgeted quiet wait with positive `worldTurns` schedules independent work on the existing clock. For example, a one-day wait uses `intent: "wait"`, `targetId: "wait-period-86400"`, `maxSeconds: 86400` and `worldTurns: 1`. Each eligible NPC chooses at their own due time. Stable work, accessible local training, selected conversations and ordinary remote journeys use actual costs and availability. At equal completion times, actor ID breaks ties and each plan must still be affordable. Only funded, certain personal practice can combine units. Group practice retains its existing pupil selection and spending rules.
- **Calendar performance.** Booked work enters a queue by finish time. The next decision or completion bounds the world forecast. An earlier event can interrupt the wait, and an event at the same instant still settles on the clock before workers finish. Workers tied at that instant take turns in actor ID order. Each must still have permission, funding, materials and access. The queue expires at the end of the request.
- **Local choices.** People at a site share the ordered list of offers. Each weighs personal knowledge, health, goals and relationships. New offers become visible before the next decision. Movement, changed action types and changes of day trigger a wider review. The planner can rule out a solitary exercise with an unmet structural prerequisite before quoting its full cost. An affordable alternative, a shortage that motivates recovery, an assisted lesson and a linked opening still use their normal rules.
- **Long waits.** The first change detaches the campaign. Later decisions reuse unchanged definitions while preserving earlier balances, stock, wear and personal progression. The calendar checks the remaining time on existing holds, surrenders and reinforcements. New combat belongs to the encounter scheduler. Each new day retains full household and world settlement. Practice and qualification checks follow completed receipts for each participant, including resistance and earlier lessons. These temporary lists expire when the wait ends.
- **Simultaneous choices.** On a machine with more than one available CPU, the engine can start a helper when at least 160 people are ready at the same instant. It can reuse that helper for groups of at least 96 in the same wait. Both evaluate choices from the same moment. The main engine checks the proposed work, reserves participants in order and keeps sole control of time, rolls, payments and receipts. Missing or inconsistent proposals fall back to local evaluation. Set `ELYNDRA_CALENDAR_WORKERS=0` to run entirely on the main thread.
- **Reusing plans.** Within a wait the engine can reuse parts of a curriculum, sacred site list, divine opening or route while their inputs match. A disclosure, new proof, changed practice list or newly accessible road can alter the next choice. The engine still checks eligibility, permission, health, funding and travel conditions at decision time.
- **Daily consequences.** Habitats linked by migration advance together. Separate groups may repeat different population cycles. Embodied wildlife keeps its census places. Ration shortages advance at the current daily loss and illness rates only through the day a rounding threshold changes. Private work tracks all changed purses, including indirect transfers. A new day, changed membership or joint work still receives the wider review.
- **Scheduling references.** [SimPy’s event scheduling](https://simpy.readthedocs.io/en/stable/topical_guides/time_and_scheduling.html) illustrates ordering events by time with deterministic ties. [Flecs query caching](https://www.flecs.dev/flecs/Queries.html) and [Factorio’s account of sleeping entities](https://www.factorio.com/blog/post/fff-364) informed the narrower searches for affected records. Elyndra retains its own timing, eligibility and settlement rules.
- **Interruptions and scope.** The world-turn budget still governs additional encounters and complex activities. Use the returned `activity.elapsed`, `stop` and `remaining`. Internal calendar cuts never constitute extra player choices. Register agreed timed opportunities through the knowledge owner, since a line of dialogue alone has no mechanical deadline. A dense detailed wait stops at a settled instant after 8,192 independent completions including ties (`simulation-limit`). Continue with only the authorised remainder and a fresh request ID. Replaying the original request returns the same receipt. Private work and unknown events stay outside player windows.

### GM passage

For a quiet skip longer than one hour and up to 30 days, start with a private `gm-scene` read or the local `gm-turn.mjs` scene command. For example, a GM interested in a smith can request the following selection, using actual identifiers from the campaign.

```json
{"actorId":"a","selection":{"passage":{"seconds":2592000,"focus":["smith"],"targets":["forge-shift"]}}}
```

The read leaves the world untouched. `passageBaseline` gives the current revision, the player's known quiet window, a private world event boundary when one is scheduled, counts of routines, and up to six example actions from the active scene. Use `selection.scene` to choose the relevant scene. An unquoted target can be absent from this view for many reasons. The GM can use local prices and the existing action planners to establish a missing example. A quote applies to one action now. It confers no pay, supplies, consent or future availability.

Up to eight focused NPCs can show their own current motives, timing, earlier development anchor and presently available choice. An absent preview leaves the choice open. A preview neither binds a future decision nor reserves resources. A prior anchor supplies context only. Use the existing registration rules for historical development. The GM never grants a second gain for a period already resolved.

Send an ordinary authenticated GM batch at the observed revision. For example, this step requests a month and asks to review the smith's next completed work attempt. It uses the same request, time and activity owners as an ordinary wait.

```json
{
  "principal":"player",
  "action":{"campaignId":"example","rulesVersion":"b02b","actorId":"a","requestId":"spring-wait","intent":"wait","targetId":"wait-period-2592000"},
  "options":{"worldTurns":1,"maxSeconds":2592000},
  "passage":{"focus":["smith"],"reviewOn":["work"]}
}
```

- Use the player's actual controller and a fresh request ID. Use a single wait with a positive world budget, matching duration and no sequence or repeat. `passage: {}` enables background grouping with no additional focus. Omitting `passage` preserves detailed scheduling. Player turn options cannot enable this GM route.
- `focus` keeps the named people on their detailed schedules. The player's location, involved parties and existing safety checks also restrict grouping. A focused actor may choose any available action or none.
- `reviewAfter` sets a GM checkpoint in elapsed seconds, strictly inside the requested interval. For example, use 172800 to review after two days. `reviewOn` lists up to eight intent names for focused workers or their reserved partners. An actual attempt, including a failure, can trigger the review. Tied settlements complete together. An open-ended watch retains ordinary practice scheduling. Earlier deadlines and interruptions remain binding. The return reason `gm-review` is private direction for the GM.
- A distant NPC may settle certain, repeated private study as one block. The same native planner charges every session. Blocks count intervening routine intervals and stop at thresholds, readiness limits, the next known scheduling constraint, a change of day or at most six hours. Drawing from shared essence, uncertain attempts, jobs, travel, transactions, conversations, contests and proofs retain individual checks. A consolidated block can produce a different sequence of background choices. The actor's sustained receipt records the actual session count and interspersed interval seconds.
- All other world owners continue on the same clock. Institutions, ecology, settlements, warfare, politics, rifts, spirits and family life can affect what is possible. A GM wait has a guard of 262,144 new revisions, including clock cuts. A detailed wait retains its existing 8,192-completion guard. Both finish tied groups and report the exact remainder. A month is the maximum requested span of one wait. Time does not advance past a genuine interruption to meet a quota.

Read `steps[i].passage` privately. It collects the committed receipt range, observed milestones and failures, signed coin changes, focused evidence and a bounded sample of affected records. Category counts overlap. Session counts cover only sustained receipts. A changed book key is a lead for inspection, with no implied cause. An unattributed action stays unattributed. Reconciliation uses the original request, review terms, focus and receipt span. It never reruns the work or counts later developments.

Use [Narrating a time skip](NARRATIVE_STANDARD.md#narrating-a-time-skip) to connect the results. At the review point, the GM can register a world fact, open a contextual opportunity, or bring in a participant through the existing authorised routes. Give each fact only to its witnesses. Resume a quiet interval only within the player's remaining authorisation and with a new request ID. The GM can stop and return control without filling all the requested time.

These are current integration directions. Phase V has been merged with user approval; this is not a claim of exhaustive matchup coverage, live runtime deployment or an existing campaign migration.

## Shared practice

Group practice uses one actual interval. The player acts normally. A present NPC with a repeating growth goal on the same exercise may independently choose to work alongside them. A shared town, skill or profession is insufficient. A positive `worldTurns` still controls background activity independently of the number of pupils. Zero retains manual scheduling and the usual sustained-study restrictions.

For mixed exercises, add `practiceWith` to the GM batch **step**, alongside `action` and `options`. Map each participating NPC's ID to that person's registered target. Include every pupil you want to invite. Leave out the instructor and spectators unless they also practise. For example, a step inside an authorised GM batch might read

```json
{
  "principal": "player",
  "action": {
    "campaignId": "example", "rulesVersion": "b02b", "requestId": "morning-study",
    "actorId": "a", "intent": "cultivate-martial", "targetId": "court-flesh",
    "inputs": {"sustainedSessions": 5}
  },
  "options": {"maxSeconds": 600, "worldTurns": 1},
  "practiceWith": {"pupil-one": "court-flesh", "pupil-two": "court-bone"}
}
```

An explicit roster replaces automatic matching. It carries into contiguous turns on that same exercise until replaced, interrupted or ended. Pass `{}` for private study. Each pupil chooses independently. Only safe, repeatable personal preparation under the existing native planner can settle here. Actual cooldowns, late starts, resources, interruptions and proof thresholds still apply. Unfinished units carry only through unchanged, contiguous work. The normal scheduler continues to handle other activity.

Read the GM step's `practiceReview` before describing a group. Rows give the actor and target, completed units and stop reason. Committed work includes the request ID, gain and expenditure. A zero means no completed unit. A missing pupil has no settlement through this step. Check before narrating an outcome. Player views omit the private roster and results. Reconcile the original batch with its original roster and options after an uncertain acknowledgement.

## Personal progression, recovery and experience

The eight personal disciplines use their own thresholds. At a major change in capability the work for the next proof can rise sharply. Later stages carry the increase forward while the rate of growth eases. A practitioner can get ahead through talent, instruction, access, inheritance and experience. Neither age nor time served grants a proof. Godhood retains its separate law.

For a scale check, the table uses equal A aptitude in the relevant families, conventional successful preparation, a functioning native foundation and **400 effective practice hours per year**. Values are approximate. They exclude travel, failed attempts, acquiring resources, extraordinary advantages and the time to earn independent proofs. The actual calendar follows each person's circumstances. The historical livelihood estimate starts at 300 hours in an ordinary year before adjustments for diligence and local access.

| Path | Stages with especially large increases in work | Preparation through the final stage at that pace |
| --- | --- | ---: |
| Martial | 8, 10, 13, 17, 20, 23 | 5,647 years |
| Arcane | 8, 11, 13, 16, 19 | 4,976 years |
| Soul | 9, 12, 15, 18 | 3,203 years |
| Runic | 8, 11, 14 | 3,906 years |
| Dimensional | 10, 12, 15 | 3,921 years |
| Living Transmutation | 10, 12, 14 | 2,846 years |
| Spirit Covenant | 6, 11, 13 | 2,343 years |
| Divine Mysticism | 7, 12, 14, 16 | 2,848 years |

Fresh worlds store the revised requirements. Existing saves retain their stored tables and every earned proof. Flesh Tempering still requires 28,800 work. After proof of the preceding tissue, the same work earns 1.6× for tendon, 2.2× for bone, 2.8× for marrow and 3.4× for organ. Full integration remains due before Vital Force Awakening. These changes to future practice, recovery and experience apply to existing current-law characters too.

Hard study builds fatigue across techniques, teachers and disciplines for that person. Full-effort minutes add eight minutes of recovery load up to sixteen hours. Ordinary time away removes load at the clock rate and deliberate rest removes it twice as fast. At the start of each paid unit the practitioner retains 100%, 80%, 55% or 30% of ordinary preparation across bands starting at 0, 45, 75 and 105 full-effort minutes. Native costs, strain, charges and health remain in force. Sustained and concurrent study use the same rules. A cautious NPC can favour recovery or another pursuit and reconsider as fatigue lifts.

A real discovery, hard-won contest, qualification, service, expedition or original work can inform practice when the resolved action supports the connection. A routine wage, declared ambition or repeated action cannot generate credit on its own. One person can hold one pending experience per discipline and use at most two distinct sources during that stage. The next relevant successful paid preparation can include a bounded gain once. This never supplies the proof itself. The action window identifies the included amount. Use the viewer's own `grounding.learning.pursuits` and `practiceCondition` to inform the scene. Keep routine competence implicit and other people's discoveries private.

## Learning recall

The ordinary GM scene and committed batch lead with what is happening and which local accounts matter. In `grounding.learning`, `practice` records recently attempted skills and their outcomes. An `applied` reference identifies prior experience used in that check. `discoveries` identifies new resolved facts the viewpoint character actually acquired from those checks. An empty list is a perfectly ordinary result even on a success. Native preparation stays with the relevant path. The GM uses the original receipts for any other gains or effects.

`transfer` can surface up to two earlier personal discoveries that share a concrete detail with the present problem, including one from another field. Each has a fact ID, source revision and matching terms. Only the learner’s own verified, successful, timed rolls qualify. Other accounts can still matter to the story. Judge relevance from the actual accounts. A possible connection can inform a guess without adding any bonus, undoing a missed observation, deciding a thought or proving a technique. A fresh scene can recover the same moment after a private draft and a verbal follow-up.

Use `exchange` as usual for a change of subject. For an ambiguous, wordless or prospective lesson, add `learning: true` or name the desired focus. Use any combination of the three optional keys in this example. Omit irrelevant keys. Use `false` to suppress the extra guidance for this read.

```json
{"actorId":"a","selection":{"exchange":"How do the makers here teach the apprentice to mend that gate?","learning":{"discipline":"runic","skill":"observation","profession":"carpentry"}}}
```

Discipline identifiers are `martial`, `arcane`, `soul`, `runic`, `dimensional`, `transmutation`, `covenant` and `mysticism`. Skill and profession identifiers are open search terms. A requested focus is never a claim that the character has that career, power or skill. The read does not decide what to practise.

- `voices` points to individual accounts. `traditions` and `earlier` point into the same holder-labelled facts. Read the evidence, including contradictions. Consider who has access to it. Discard irrelevant matches.
- `experience` comes from the existing actor’s ordinary check history. `craft` samples their recorded skills and qualifications. Suggested directions, including `paths`, are private possibilities. They carry no mechanical bonus, proof, permission or dialogue.
- For a private perspective pass the same `learning` option under `selection.recall` on `gm-context`, with actual `actorIds` and optional `topics`. Read `recall.learning` with `knownBy`. A teacher’s private memory can shape their conduct without becoming the pupil’s knowledge.
- Carry a consequential change of approach forward as a concise ordinary narrative fact about the linked person, school or community. State who taught or tried what and what remains uncertain. Use `gm-reveal` for the actual recipients. Keep observations separate from biographies and rumours. No profile form, registration per drill or campaign migration is needed.

Use [Gameplay panels in chat](PANEL_STANDARD.md#gameplay-panels-in-chat) for new and returning campaigns. Send the complete `html preview` block, without rewriting the template. Keep narration outside the panel.

### Chat panel command

`node gm-turn.mjs <working-directory> <campaign-id> panel` reads a JSON request on stdin and returns only the player-facing preview. It does not execute an action or publish the save. Use the regular private scene read for grounding first.

```json
{"actorId":"a","presentation":{"panel":"scene","place":"Bell Forge","seal":"forge","event":"First casting","sections":[{"title":"Terms","rows":[{"label":"Tuition","value":"Provided"}]}]}}
```

Use the actual public place within the current location. Omit `place` for the disclosed location alone. Leave `event`, `subtitle` and `sections` out when unnecessary. The example supplies no campaign facts. The scene chooses its date and area from the authorised projection.

```json
{"actorId":"a","selection":{"records":["personal"]},"presentation":{"panel":"records"}}
```

Pass any existing scene selection or record kinds for other records. For a receipt, pass the original `batch` alongside `actorId` and `presentation`. The command reconciles that request. Never resend it as a turn. For direct rendering in a chat execution environment, the same templates are available without reopening the campaign.

```js
import {renderChatPanel} from './gameplay-renderer.mjs';
const opening = renderChatPanel(scene, {panel:'scene', place, event, sections});
const record = renderChatPanel(selectedScene, {panel:'records'});
const receipt = renderChatPanel(result, {panel:'receipt', afterReceiptRevision});
```

Choose one treatment for each new receipt. For a single method check use `panel:'method'` with an optional public `subtitle`, `outcomes` as label/value observations, and `seal:'melody'` for a musical method. For a complete sleep batch use `panel:'renewal'` with `current` from the same end revision, selected character, resources and relevant discipline records. The command reads the matching view automatically. Supply `period`, `heading` and a known `condition` when appropriate. Unverified, private or already displayed changes cannot supply a new receipt.

Use `renderChatPanel(null,{panel:'archive'})` for the discipline reference. Pass the filled world view for `panel:'origin'` and the published personal view for `panel:'origin-record'`. The chat draft shares the five origin sections with the hosted editor. It can neither reach the host nor finalise a character. Keep the existing authenticated host submission for a live seal.


## Scene memory and recall

### Chat turn workflow

Use the installed runtime and the latest confirmed campaign for every discipline, profession and kind of scene. Reuse the verified working copy while its Library identity, version and bytes match. If the thread, source version or runtime changes, re-establish the correct pair. No process needs to stay alive. Avoid rebuilding a script or printing a whole save for each reply.

**Read once.** To enter or refocus a scene, send the current exchange to `node gm-turn.mjs SAVE.json CAMPAIGN brief` on stdin. An ordinary directory containing `CAMPAIGN.json` also works. On a return to play include the optional scene presentation. Omit it during continuing conversation.

```json
{"actorId":"a","selection":{"exchange":"Did you leave my hammer at the crossing?","topics":["hammer"]},"presentation":{"panel":"scene"}}
```

The first line is private JSON from the existing play read. Only the optional complete preview below it is for the player. Check the latest observation and its age, subsequent dialogue, actual holders, earlier terms, condition warnings and current situation. A stock reply in an older receipt does not displace the later narrated account. Use `actorIds` for a known local cast. The authenticated GM can also request `gm-brief` with the same actor and selection for the private JSON. A player's credential cannot request it.

Use this read in place of fetching both the whole context and a general scene. Reuse current evidence within the same exchange. Refresh on subject, participant or material changes. If evidence is missing, contradictory, listed in `moreFacts` or flagged in `privateGM.consultFullPlay`, inspect the relevant portion of the usual `scene` with `selection.factIds` or `context` with `selection.play` before relying on it. For detailed, uncertain or dangerous actions consult the appropriate live planner. The short horizon is a warning only. Long waits keep their passage baseline and review.

**Respond at the right scale.** A passing joke, harmless gesture or clarification with no change of state can continue directly from the current exchange. No new roll, minute, world turn, write or panel is due solely because someone spoke. Keep the actual scene in the conversation. Preserve lasting observations, decisions and promises through ordinary narrative registration. Use actual actions for elapsed time, risk, consent, relationships, services, information gates, practice, payment and all other mechanical effects. Even a short reply may be consequential. Never suppress autonomous turns, defer a due event or substitute a narrative fact to save time.

**Resolve once.** For a Library campaign, send one explicit batch on stdin to `node gm-turn.mjs SAVE.json CAMPAIGN turn NEW_DIRECTORY`. Use a fresh private scratch directory name for that revision. This command accepts the same `steps` or `attempt` as `batch`. It also accepts the compact grammar below. These illustrative IDs, actions and observations stand for the actual scene.

```json
{
  "campaignId":"crossing","rulesVersion":"b02b","actorId":"a","expectedRevision":20,
  "commands":[{"principal":"player","requestId":"yard-practice","intent":"practice","targetId":"stone","options":{"worldTurns":1}}]
}
```

The envelope supplies the repeated scope. Commands name the principal, request ID, intent, target and inputs. Ordinary commands use the viewpoint unless an actor is explicit. Direct NPC decisions retain their actor, authority and locality checks. Keep `options`, `practiceWith` and `passage` alongside the intent. Preserve normal turn budgets and interruptions. Existing conditional providers and the GM gateway accept the same short batch and reconcile the same requests.

For an already established shared moment use an `account` alone or after compatible commands. Use separate accounts for different audiences. For example, a ferryman may hear a public offer and miss a later aside.

```json
{
  "campaignId":"crossing","rulesVersion":"b02b","actorId":"a","expectedRevision":21,
  "account":{"requestId":"promise","factId":"fact-hammer","entityId":"yard","text":"The traveller offered to look for the missing hammer.","witnesses":{"a":"heard-self","ferryman":"heard-offer"}}
}
```

An account expands to ordinary registration followed by a separate disclosure for each named witness in object enumeration order. Supply a distinct request ID for each. The existing limit of 16 steps includes these actions. Never prewrite an uncertain outcome, a response that depends on a roll or an NPC's assent. Check the actual result before authoring dependent details. A refusal, danger or other stop can leave the suffix unexecuted.

**Publish once.** The original save remains untouched. The stage contains the candidate under its original filename and temporary private `request.json` and `result.json` for review. Check the first output line for status, stop, committed steps and any instruction to inspect the full result. Large turns point back to the complete report. Check important changes, activity, remaining time and private passage or practice reviews. A committed prefix can require publication even when the next action was rejected. An entirely rejected request requires none.

Publish only the confirmed candidate to the same Library identity using its observed version, after checking the current snapshot. Confirm the replacement and use its tagged bytes for the next turn. The CLI itself has no Library credentials. Preserve the original request through confirmation. If acknowledgement is uncertain use `node gm-turn.mjs CURRENT.json CAMPAIGN reconcile` with that same request. Do not repeat the turn.

Use the complete receipt preview after the first line only after confirmation, once. Empty means no panel. For a specialised method or renewal use the read-only panel command on that exact batch instead of displaying both. Keep all private JSON out of narration. Follow [Gameplay panels in chat](PANEL_STANDARD.md#gameplay-panels-in-chat).

### Private scene read

Use the authenticated GM context before play and on a subject change. For a focused read, send `{"actorId":"a","selection":{"play":{"exchange":"What did the ferryman promise?"}}}` to `node gm-turn.mjs DIRECTORY CAMPAIGN context` or pass that selection to `gm-context`. Use `{"play":{}}` when resuming. The unfiltered GM context also includes `play`. Supply up to six distinct known local `actorIds` or six short `topics` inside `play` to narrow the subject. Omit the cast for automatic selection. An explicit empty cast suppresses speaker selection. A linked person can still appear as a private location reference.

Read the observation's age and the latest exchange first. The ordinary GM scene and committed batch also foreground `grounding.earlierTerms` with the actual known accounts and their holders. A phrase match is a search hint. Check corrections and use focused recall for missing evidence. A remembered plan can go unfulfilled.

Keep `play` private. The focused response puts the viewpoint evidence under `grounding`. It joins named places to linked records, people to their private portrayals and pending goals, and local offers to the original target IDs. It includes current settlement conditions and open local calls when present. `via` distinguishes the source of a lead. `sources[].knownBy` covers the selected people only. Links do not establish attendance. A local call's source may be familiar even if the call itself is news. `leads[].missing` includes detected knowledge prerequisites. Use actual action preparation for availability and all other requirements. The read makes no decisions, creates no facts and spends no time.

Follow [Filling the world during play](NARRATIVE_STANDARD.md#filling-the-world-during-play). When creating a venue, link the new entity to its location and existing neighbours with entity links, to staff with actor links and to work with target links. A later record can point back to the older venue. Keep the original identities and history intact.

**Give the place a life beyond the viewpoint.** Use `play.surroundings` for [everyday high fantasy](NARRATIVE_STANDARD.md#everyday-high-fantasy). The private read can include local annals and conditions, the actual realm profile, up to two species with a living population in the region and up to two local institutions, sacred sites, public Runic utilities or rift endpoints. Missing records leave room for consistent worldbuilding. A record can inform an original detail without becoming a lecture or an encounter. Keep the current setting’s scale and let people do astonishing things for ordinary reasons.

The annals describe their recorded era. A regional population can shape local craft without putting an animal in the shop. `sourceKnown` refers only to the specified fact. A rift's schedule is directional and a utility's availability follows its live owner. Neither grants passage or service. Check any actual use separately. The GM may know more than any participant. This material stays out of the viewpoint record, player windows and campaign state.

### Viewpoint and dialogue

The trusted `gm-scene` command and local `scene` read include `memory` in addition to the existing local facts. The last twelve facts learned by the viewpoint character follow them between places. Optional `selection.topics` searches earlier known text for up to six more, sharing space across topics. This leaves the existing `factIds` and `allFacts` controls intact. The usual conversation list is local availability, never a list of witnesses.

Read `grounding` with the latest chat. The active scene, local evidence and personal discoveries precede older callbacks and lengthy mechanical listings. The projection uses existing knowledge and dialogue and neither spends time nor writes history. An exact reconciliation reports original receipts only. Reuse a current read while it covers the same situation.

- `world.context` selects up to two relevant accounts known to the viewpoint character. Each `fact` points into the holder-labelled `facts`. The current subject leads. A short reply can retain a local supernatural practice through the last observed venue, activity or wider setting. `background` identifies that source when it supplements the subject search. Local and regional links describe provenance. Cast links describe a subject. None establishes current presence. The same viewpoint boundary applies to `recall.world` even when private cast recall contains more information. Consider how the local practice, encounter or institution changes ordinary choices.

- `people` suggests up to six local contacts from recent accounts, the last marked observation or direct dialogue. It uses disclosed names, actor links and account holders to distinguish namesakes. Use `selection.actorIds` on a scene read to focus on known local people when the conversation moves ahead of the save.
- `facts` keeps recent accounts, the latest marked observation and earlier shared records such as introductions. Subject matching can add up to three narrative records and three resolved discoveries from the viewpoint character's knowledge. Check `kind` for beliefs and rumours. A personal discovery can concern somebody who has never learned it. `knownBy` lists holders among the selected people only.
- `earlierDialogue` can bring back up to four other recorded exchanges involving the viewpoint character. It searches both sides of the exchange, including earlier conversations with people now elsewhere. Check the speakers and the actual narrated wording.
- `earliestShared` and `latestShared` refer to matching accounts in registration order. `firstDialogue` and `lastDialogue` are recorded exchanges when available. None proves a first meeting, current attendance or permission to disclose something. Prefer the actual narrated words to a fallback reply. Use focused recall for missing topics, off-site people or private motives.

The reader looks for words and phrases from recent records and current speech, giving extra weight to the people involved. A name alone cannot establish a subject match. For a change of subject in chat, pass the relevant line or two on the existing GM scene read, for example

```json
{"actorId":"a","selection":{"exchange":"What did she tell us about the river race rematch?"}}
```

`exchange` accepts up to 4,000 characters as search text. It never becomes testimony, dialogue or a saved action. Use the earlier chat itself for unsaved lines. If wording differs, try a distinctive phrase from the original with `topics`. The GM decides which records apply and how the characters react.

On a return to play compare the last exchange with the current clock and `resume`. The local `facts` include background, customs and past events. Use established dates when available. When a relevant detail is genuinely open, the GM decides it from context and continues play. For example, set the length of a local fair, record the schedule if it will matter again and use it on later visits. Keep individual attendance and competition results separate from the schedule.

- `latestAccount` points to the newest registered narrative fact this actor knows. The order of learning breaks ties within one registration. A late disclosure can lead the recent list without displacing a newer account.
- `lastObservation` identifies the latest explicitly marked scene the actor knows, with engine time `at` and `secondsAgo`. Its age measures time since the observation. Never infer a duration, continuing attendance, permission or an outcome from it. Older saves keep undated accounts. There is no reconstruction from overlapping actions.
- Both references are optional. Their source facts stay in `memory` if needed, at most two additional entries. Private cast recall applies this separately to each person and returns the referenced accounts in `facts` with their actual holders.

For a stopping point worth remembering, add `scene: true` to a plain narrative fact in an ordinary `gm-register` action. The engine supplies `sceneAt` from its own clock. Use `gm-reveal` for the actual observers as usual. Keep private asides separate. An example fact under an existing square follows.

```json
{"entityId":"square","kind":"fact","discovery":"narrative","scene":true,"text":"At the west table Mira offered Pat the empty seat. Pat has yet to answer. The race was announced yesterday and no start has been seen."}
```

Leave the marker off history, traditions, hearsay and schedules. Write an observation only when the moment matters. Ordinary banter can stay in the conversation. See [Continuing a scene](NARRATIVE_STANDARD.md#continuing-a-scene).

For a private cast view use `gm-context` or pass the following to `node gm-turn.mjs DIRECTORY CAMPAIGN context`, substituting real actor IDs and the revision where the scene opened.

```json
{"actorId":"a","selection":{"recall":{"actorIds":["guide","apprentice"],"topics":["lantern race","river"],"since":42}}}
```

All three fields inside `recall` are optional. Select up to twenty others, including absent people when useful. Each contributes four recent facts, up to three shared with the viewpoint character and up to six older matches. Topics are up to six literal phrases of at most 100 characters each, matched without regard to case. Try a distinctive name or shorter phrase for older events. A fact's revision dates its registration. A newly learned old account can appear first.

- `facts` lists each selected account once. `knownBy` identifies holders **within this cast** even if their recent lists differ. Compare the actual account before deciding how it was learned. Check disclosure separately.
- `people` includes locations, available personality traits, personal memories and relationships with the viewpoint character. A shared memory does not establish current presence.
- `recent` presents up to twelve recorded exchanges between selected people, revelations of listed facts and contextual checks, including misses, after the optional revision. The default starts at zero. `earlierDialogue` can recover four older matching exchanges outside that window. These are private leads for the GM. The engine's fallback reply can differ from the actual narrated line.

Reads rebuild the picture from existing knowledge and receipts without advancing time or changing saves. Keep transient details in the live conversation. For lasting narrative changes, use `gm-register` once and `gm-reveal` for the people who actually learned them in the same ordinary GM batch. An unrecorded line cannot be reconstructed from a save alone. See [Continuing a scene](NARRATIVE_STANDARD.md#continuing-a-scene).

## Living cultures in play

Read [Culture in daily life and power](NARRATIVE_STANDARD.md#culture-in-daily-life-and-power) for the GM approach, individual examples and research. The five continental kingdoms are a worked setting. An independently authored world can have entirely different peoples, politics, divinities and stories.

**Find the voices in a place.** In a draft use `gameplay-world-view`. In a running campaign use `gm-context`. Select the location and any people whose travels or upbringing matter. The private `culture` index, when present, links local fact IDs to the full accounts in `facts`, lists what speakers remember and may share, and identifies unspent professional opportunities tied to those accounts. Check `knownToPlayer`, the fact kind and the actual response. A potential job still depends on skill, resources, location and the ordinary planner. Never print this private index to the player. The compact scene includes known accounts relevant to the current place. A traveller can recall another place through an explicit `factIds` selection.

**Follow an ordinary thread.** In Ironwatch, a resident may tell a visitor about the smooth spoons. `ask-ironwatch-hearthward-practice` uses `interact` with Vara Flint. If she shares the working practice, a listener with the relief skill can attempt `assign-winter-beds` through `work`. One successful assignment transfers two coins from the pass keepers. Reading the neighbourhood notice alone never supplies the lesson. `ask-dravaryn-hymn` and `ask-dravaryn-other-telling` go to two different people. Neither establishes the truth of a legend. Use the actual player's intent for every action.

**Follow a practice across a border.** Give a custom a traceable author or community. A compact example of the existing `gm-register` inputs for a hypothetical settlement whose entity already exists follows. In a world draft use the same registration through the ordinary fill operation.

```json
{
  "facts": {
    "fact-culture-east-bank-wedding": {
      "entityId": "east-bank",
      "kind": "fact",
      "discovery": "narrative",
      "text": "Potters on the east bank send a bowl with two thumbprints to a wedding. A second bowl goes to the person who introduced the couple."
    },
    "fact-culture-east-bank-origin": {
      "entityId": "east-bank",
      "kind": "belief",
      "discovery": "narrative",
      "text": "Kiln keepers tell children that the river married the clay and the first potter introduced them."
    }
  }
}
```

The `fact-culture-` prefix indexes ordinary records. Assign actual knowledge and a credible way to learn each account. A present observation, a conversation with a willing speaker, a public notice or evidence-based research may be appropriate. Keep hidden evidence under its own discovery rule. A later account gets a new ID and its own audience. Never backfill the story into an old save on load. A newly authored regional culture can supply `customs` alongside `value`, `pressures` and `motives`. Annals preserve the recorded perspective. A world, locality and independent polity can disagree.

## Designing a personal manifestation in play

One bearer can develop one manifestation in each of the eight personal disciplines. Read `manifestationGroups` in the actor view or `manifestations` in training and private combat reports. Each entry carries the primary design and any additional `expressions`. The selected actor, discipline and exact `foundation.form` and `foundation.id` address a working even when names coincide. Use `manifestationForms(groups)` to enumerate these addresses for a planner. The original `personalArts` inventory remains available for existing clients. Never add its count to the grouped list.

From Instinct through Empyrean, `beastPower.manifestationGroup` lists earned releases. Only `beastPower.manifestation` describes a live release. The company brief identifies the selected form and its alternatives. Each retains the original target, conditions and expenditure. Both projections read existing evidence whenever a character is loaded, with no extra action, migration or new grant.

Use `gameplay-native-design` with the acting character, their `discipline` and a `design`. Inspection leaves the world unchanged. For a ready design, pass its exact `intent`, `targetId` and `inputs` to the normal gameplay turn or authorised GM step. The engine rechecks the character, location, native requirements and available resources at execution. The expenditure is a quote for one attempt. Success and interruption are resolved during the turn.

Start with what actually changes on release and why someone in the scene would care. A storm might follow a runner, lift an entire ship clear of the reef or gather in one hand. Any discipline can express the idea. Each proposed consequence needs an earned way to deliver it. A display can be subtle or entirely invisible. See [Personal manifestations in play](NARRATIVE_STANDARD.md#personal-manifestations-in-play) for the GM direction on reveals, varied techniques, mastery, true forms and evolution.

### GM scene support

**Before a fight**, request trusted `gm-context` with `selection: {combat:true, actorIds:['smith','warden']}`. Read each fighter's `combatPreparation`. Check `manifestations`, `manifestationOptions`, any `dormantManifestations` and `manifestationReview` alongside their ordinary repertoire. An unanswered choice of opponent belongs to the GM. A missing foundation on an experienced NPC warrants a look at their biography. A closed pact, exhausted rite or absent workpiece is a different problem and needs a real remedy in play.

For a new NPC, put supported native `manifestations` or open `personalArts` in that person's `historicalAttainment` alongside the fact and native training. Each open entry names its `discipline` and uses the same design with responses described below. Historical `maturity` and `mastered` response IDs can establish earlier practice. For later development use `npcDevelopment` with the existing elapsed anchor and a new fact. Use `from` with the personal foundation ID when advancing an existing design. The history creates no live uses, demonstrations, active guard or consent. A funded activation or growth trial still goes through ordinary play.

### History and aims

Select the relevant `actorIds` in trusted `gm-context`. A person's `direction` brings together known private records and any generated first move. A pending ambition grants no result. A missed opportunity can still matter in a different scene. A discovery belongs to the person who made it. Public introductions remain separate.

Where the journal establishes historical training and the native course is available, `practiceContext` gives the actual grouped aptitudes, current attainment, age at the dated biography or registration, a conventional preparation estimate and a generous reference for part-time practice. Recorded later cultivation is shown separately. This comparison cannot reconstruct every hour or prove what a character knew at birth. Exceptional training, personal opportunities, otherworldly conditions and specific gifts can explain unusual lives. Check the record before asserting any of them. A flag has no effect on advancement.

New era specialists have individual apprenticeships. Generated starting practice uses the relevant native requirements and available instruction even when an old school provides a shorter syllabus. A separate personal pursuit can compete with work through the existing NPC planner. Contextual checks own the time, outcome and private discoveries. Real powers still use native designs, including separate Martial guard, stride and blade expressions. The GM can author any other biography or personal design through ordinary registration. No existing character is redrawn on load.

#### Authored pursuits

Start with the person's life, the effect they want and a scene where it matters. Use their current knowledge, relationships, training, limitations and any previous refusals to decide what they can actually do. For an existing independent actor, an authorised GM can register a private motive and a first uncertain attempt together. The example assumes `maker` is linked to `person-maker`.

```js
const inputs = {
  personalPursuits: {
    maker: {
      entityId: 'person-maker',
      text: 'The glassworker wants to hear the sea indoors. She saves goblets that sing in a draught.',
      action: 'Match a chipped rim to the low note from a second goblet.',
      finding: 'The note splits when the chip faces the draught.',
      skill: 'perception', dc: 13, seconds: 600, motive: 'growth', priority: 46
    }
  }
}
```

Submit as the sole input to `gm-register` for up to 33 people. This is a one-time addition per actor. Use normal play for the next decision. Registration establishes the motive, a goal at the current location and a personal check. It spends no time, awards no skill progress and reveals nothing to the player. The owner can choose other work. If attempted, normal costs, learning and uncertainty apply. A miss uses up the opportunity. A success reveals only the finding to the actor. Keep it within reach of the skill and independent of another person's choice. Write a memory of a dead character as an ordinary historical fact instead.

Where a power is already part of that history, the same entry may include `practice` containing `personalArts` or `manifestations` under the existing earlier practice rules for any of the eight disciplines. The motive supplies the fresh private account. Register any supporting native targets first. Cite concrete costs and limitations in the account and check the native preview. A plain pursuit can never cast a spell, confer a pact or grant advancement.

One additional case covers an established Martial practitioner with a historical personal response art and no recorded blade or body form. Use `expression` instead of `practice`, with `source` set to the actor's own historical personal art ID, a compatible `stage` and an original blade or body `design`. This requires a developed repertoire with a mastered response. The normal designer and historical maturity gates apply. It leaves the original responses and current reserves intact. Evolved uses still need real evidence in play. For future plans, omit both fields. Inspect the resulting private `direction`, `practiceContext` and combat options before portraying availability.

### Beast techniques and higher attainments

Instinct, Awakened, Elder, Sovereign, Mythic and Primordial keep their existing order. Worldheart, Starborne and Empyrean extend that path. A solitary Elder can establish its readiness by trials at home. From Primordial onward, two, three and then four distinct personal trials precede the two demonstrations and a deliberate rise. Use `beastDevelopment(state,id)` for available actions, bodily requirements and costs. A failed attempt still consumes time and resources. Recovery into new capacity takes separate action. No creature changes stage when a save opens.

Read `evolutionView(state,id).beastPower` for the animal’s attained repertoire and `inspectNpcCombatPreparation(state,id,'gm').beastOptions` for actions available here and now. Submit the returned intent and target ID through the usual authenticated turn. An opponent must be known locally. Anatomy, form, injury, reach, expenditure and recovery govern delivery. A natural release shares recovery with other natural actions and a breath technique respects the territorial breath clock. Contested use builds practice in that particular motion. A creature can choose a short strike, projection or branch technique, guard, withdraw or use an available species power.

At Worldheart the body also resists magical impact. Starborne adds spiritual resistance. An Empyrean body can reach 72,704 unassisted physical force under the current candidate tuning. The SSS field scale stays capped and personal disciplines retain their own defences, resources and timing. Evaluate actual combat actions and circumstances to judge a matchup.

The private `beastPower.physiology` view explains the body behind an attack. Read anatomy, the attained morph chain, compatible natural aptitude and heritage together. A mature leviathan can exert more force than a winged hunter at the same stage. Healthy wings favour acceleration, while a rooted trunk supports loads. Public danger, age alone and mutable health totals do not award an attainment. When a beast also studies a personal path, compare the strongest applicable contributions to its single body. The proposed natural damage curve starts to taper above 3.5 million after technique, practice and manifestation bonuses. This limits a single release without capping the force of a body or deciding the fight.

A beast at any of the nine stages may rest at home. A half hour can restore up to 25 mana to the species allowance, with health and stamina handled by the ordinary recovery rules. A remote, unoccupied beast can choose this during a wait. A break in a wait keeps only checked elapsed time. Recheck the beast's decision, location, dangers and costs before granting a result.

### Combat decisions under pressure

A trained person can answer an attack between ordinary shifts. In an embodied campaign the engine can recognise attained personal training on an older NPC whose combat policy was left unspecified. An explicit opt-out still stands. A recent attack must involve the person, and the aggressor must still be present. A controlled demonstration alone does not trigger this privilege. After one response, successful paid native preparation can allow a separate combat decision while the threat remains. Each action must still be legal when taken.

When several threats remain, visible preparation and injuries the defender actually suffered can outweigh the most recent light blow. A successful contact clears the incentive to escalate a previously blocked application. For a depleted technique, the planner checks what a recovery would make affordable, including the time left on the relevant spell, charge or permission. Considering an action spends nothing. Only its resolution charges the actor.

A beast weighs the power, effort, recovery and reach of usable attacks alongside defence, movement and care. An injured wing or depleted reserve can change the choice. For an offensive manifestation the beast needs a matching attack it can afford and deliver before the opening closes. Reconsider that attack on the next turn. After repeated wounds in the same channel, the beast may instead spend its last reserve on lasting protection if this improves its actual resistance. That choice schedules no attack. In contact, tracking can overcome passive movement. Paid active evasion retains its own effect, and a defensive manifestation supplies no extra aim to its owner.

Use the GM's `inspectNpcCombatPreparation` view for the current preference, alternatives and any observed cues in `tactics.evidence`. A preview commits no action. Recheck after a change of position, injury, expenditure or surrender. Keep the fighter's inference private unless the scene gives someone else a way to notice it.

#### After the opening exchange

A trained, cautious defender can risk a reply after the same attacker repeatedly wounds them or breaks through their guard. A fresh assault is needed to justify another such reply. A blow that landed but delivered no damage counts as stopped, including in older contact records. No journal entries need rewriting.

Known ground can change that decision. A fighter under pressure can use registered, unspent shelter against a suitable attack. A wall cannot stop a spiritual attack. After a miss, moving to an available flank costs its own action. A fresh decision can exploit that angle against the same opponent while the opening lasts. Check range, position, resources and willingness again before attacking.

For beasts, compare the active clocks in `inspectNpcCombatPreparation(...).recovery`. Each entry shows the time remaining and when it ends. Physical exertion, natural techniques and territorial breath can recover separately. A leviathan whose scales are still recovering may have a usable tail. An ordinary defensive strike against another witnessed attacker still needs the right limb, reach, time and stamina. Permission to use lethal force against one target never transfers to another.

A beast can change how it attacks after a stopped blow, reconsider a breached guard, catch its breath or move clear of several known threats. Check the defensive manifestation's stated channel against the incoming attack. In the GM preview, similar braces and evasions share space so an available attack can also be seen.

#### Sustained fights and party support

A miss tells a fighter little about armour. A solid hit that caused no injury gives them a reason to try a different method or commit more force. Compare the delivered attack with the last one that failed, the reserve left afterwards and the time before the next opportunity. A beast may keep enough stamina or mana for its next response. A stronger cooperative Covenant discharge needs a fresh proposal and a separate decision by the spirit.

At the highest Martial realms the cost of circulating Vital Force still comes out of the user's reserve. Only the part conducted into the technique feeds its power. A practitioner can spend more on a deliberate release, and the target still applies its own protection. A Runic practitioner must distinguish wear from charge. Repairing an exhausted inscription leaves it exhausted.

A willing party or expedition companion can respond to an attack they personally witnessed against their leader. Check their knowledge, position, movement, agreement and inclinations again when they act. An instinctive beast needs a bond. An awakened beast can join as a willing traveller. A companion who can speak for themselves keeps the same right to leave as any other party member.

- **Cover.** Look for an exposed attack channel before duplicating a guard. The helper pays the bodily effort of a brace. For up to 30 seconds, one matching contact can lose a quarter of its damage, capped at the helper's committed physical impact. Use the lesser of the force paid for and the force still available. Ordinary cover retains its limit of 12.
- **Opening.** A helper can set up a known, single-use strike against the observed assailant. If the helper also sees the leader's reply stopped or two replies miss, they can create an opening against that opponent in the same channel without naming the leader's next technique. The next matching public strike consumes the opening even on a miss. The leader decides whether to strike and pays separately.
- **Withdrawal.** Repeated hits can prompt a companion to protect a known route. The leader chooses whether to take it. Losing the agreement ends the benefit.

Use the GM combat preview again after each intervention. The exchange clock tracks costs and recovery. Leave the duration of the larger fight, pauses and changes of objective to the scene.

#### Changing the objective in a fight

A companion who saw a hit from across the field can choose a familiar approach. The route must start where the helper stands, reach within two metres of the ally and fit the remaining 30-second opportunity. Resolve the movement first. Check where the helper actually arrived, the cost of intervening and whether anyone still needs help. A rescue attempt can end at a blocked crossing.

When the leader wants to break contact, preview a signal using a known route and a nearby party or expedition companion. Use the normal player or GM authority for the caller.

```js
const call = inspectCombatComposition(state, leader, principal, {
  withdrawalCall: { companion, route }
})
```

If the caller chooses the ready action, submit its quoted intent, target and inputs once. A signal costs three seconds and the caller's own effort. It conveys no route knowledge. The named witness can answer on their own turn if they saw a real threat and know the way out. The helper can switch from an opening or a guard for that ally to a screen. An existing guard on another person stays with them. Under repeated hits, a cautious partner may also recognise a single clear way out. At a fork, use the chosen route or an established manoeuvre.

The leader can take the protected road, choose a different exit or resume the attack. The screen and any interception contest only the initial three seconds, or the entire departure if shorter. A screen covers one named traveller on one road. It does not shorten the journey. An unscreened interception adds three seconds. A public strike or area attack abandons the withdrawal. Leaving the party ends its support even away from the original meeting place.

A witnessed departure ends the old exchange against that person. A pursuer needs a usable trail and must reach the destination before they can establish contact. Other opponents remain dangerous. Remember injuries, relationships and earlier experience on return. Use current observations to decide whether to attack again.

A wounded NPC can weigh the healing available from local rest against other plans once the threat has passed. Ordinary rest uses attained physiology and elapsed time. Circulation, pact renewal, treatment of structural wounds and other specialist recovery still have their own requirements.

#### Battlefield evacuation

A travelling companion can carry a party member who has collapsed or whose injury prevents walking. Use the original party greeting to discuss a specific route while both can answer. The leader can offer to carry the companion or ask to be carried. For example, the leader can ask in advance with these interaction inputs.

```js
const inputs = {
  purpose: 'request-evacuation', agreement, patient: leader, route,
  utterance: 'If I fall, get me down the scree path.'
}
```

An accepted answer gives this pair 120 seconds to start the lift. The journey may take longer. A refusal, departure or ended agreement invalidates permission. The player must personally agree even if they later lose consciousness. A conscious casualty needs a specific agreement. In the absence of a prior decision a collapsed world character can receive emergency help from an existing travelling partner, subject to their care policy, trust, fear and prior aggression. An ordinary invitation gives no authority over an unwilling companion.

Check the combat or aftermath window, or read `evacuationOptions` in the carrier's view or GM combat preparation. Submit the selected move once.

```js
const action = {
  actorId: carrier, intent: 'move', targetId: route,
  inputs: { evacuate: { patient, agreement } }
}
```

A witness can interrupt their routine to approach and help. With tactical positions in use, the carrier must reach within two metres. A distant helper first needs a feasible approach. Without an agreed exit a helper acting independently needs one unambiguous public road. The GM can weigh other known routes, injuries, personality, threats and available cover.

The lift takes three seconds. All eight disciplines and nine beast stages use the carrier's actual bodily capacity. Both travellers' gear counts once. Current frame allowances are provisional estimates of 35, 75, 300, 3,000 and 30,000 kg for compact through colossal bodies. Unweighed items stay visible as an uncertainty. Temporary strength must last through the lift, burden delay and any road inspection. The ordinary road cost and carrying effort belong to the carrier.

An established interception can stop the lift. In an encounter, a known hostile may land an earlier strike during that window. A damaging hit interrupts the rescue. An absorbed blow still uses time. A third companion can cover that exit through the existing withdrawal action. On interruption both stay in place and the road remains unspent. On success both arrive together with the patient's injuries and reserves intact. Resolve pursuit, care and recovery separately.

#### Expedition evacuation

Use the same `request-evacuation` and `move` as above. A provisioned journey, mounted ride, rift, guild gate, spirit procession or sacred passage requires an accepted agreement naming the exit. Both travellers must know it. The standing offer to help an unconscious companion covers ordinary roads only. A conscious traveller can survey a disclosed local rift through a normal `attempt`. The contextual GM can choose it for a present NPC from `inspectLocalActions`. Each observer earns their own knowledge and bears the survey risk.

Read `evacuationOptions` for the actual party before selecting a leg. The quote includes the lift, weather, load and any public inspection in the elapsed time. A timed passage has to stay open through arrival. A stopped lift spends no fare, passage, mount mana or expedition supplies. Check the receipt before narrating arrival, treatment or another attempt.

| Passage | What the engine checks and spends |
| --- | --- |
| Provisioned trail | The carrier brings the route supplies for both travellers. A pitched shelter wears once. Each traveller retains their own clothing and innate resistance. A leg that would incapacitate either traveller through exposure is unavailable. A patient at zero HP needs complete protection from exposure. |
| Bonded mount | Ask the animal separately for this rider, casualty and road. The rider must lift the casualty. The animal supports the extra body and all three inventories. It can refuse or lose the capacity to carry them. On a provisioned route the rider packs for three. Rider and mount pay fatigue and the mount pays its own mana. |
| Walkable rift | Both travellers need the discovered passage. The carrier supplies both mana costs. Opening windows, instability and severance still apply. |
| Institutional gate | Both need gate access. The carrier pays two fares and both mana costs. The gate supplies two places. A single remaining place still permits a solo crossing. |
| Spirit Covenant procession | Two travellers spend two crossings. The conducting field, network, participating spirits and pacts must last the entire passage. |
| Divine Mysticism | A climbing or swimming form supports its bearer's own exertion. On a bridge the intercessor must carry the exact beneficiary named by the patron-approved expression. Both use a place. A private bridge for one cannot carry an extra passenger. |

For a mounted rescue, obtain the patient's permission first. Once they need carrying, use the existing greeting for the bonded animal. The animal's reply is independent.

```js
const boarding = {
  actorId: carrier, intent: 'interact', targetId: greetMount,
  inputs: { purpose: 'request-mount', route, patient, agreement,
    utterance: 'Will you take Mirren and me down the ridge?' }
}
// After acceptance, use the boarding request ID as the mount permission.
const ride = {
  actorId: carrier, intent: 'move', targetId: route,
  inputs: { mount: boardingRequestId, evacuate: { patient, agreement } }
}
```

A solo ride permission cannot be reused for the patient. Recheck contact, independent willingness, expiry, territory and load before departure. Newly generated thornstags have a provisional 100 kg allowance beyond their rider. Existing animals retain their saved profiles. Mounts remain subject to the existing restrictions on contested exits, special crossings and personal passage powers. A named receiving ward may still meet the party when the journey succeeds.

#### Emergency treatment and coordinated extraction

A fallen companion may need medicine before they can answer, and a leg injury may still prevent walking after they regain consciousness. Agree on the dose in advance. A rescue request can include one named portable treatment alongside its route. Both people must still be in a position to decide when the request is made.

```js
const medicine = 'use-wintermoss-salve'
const permission = {
  actorId: leader, intent: 'interact', targetId: originalGreeting,
  inputs: { purpose: 'request-evacuation', patient, agreement, route, medicine,
    utterance: 'May I use wintermoss on you and carry you down the coast road?' }
}
```

Omitting the medicine leaves the agreement for transport alone. Standing emergency assistance never grants permission to administer a dose. Consent is specific to the two people, the chosen direction, the road and the named treatment. The medicine must finish inside the 120-second window. Leaving, withdrawing or replacing the agreement invalidates the earlier permission.

Read the combat or aftermath window, or the helper's `fieldAidOptions`. Only feasible actions appear. An accepted request creates no supplies. When the medicine is missing, consider an authorised carry or obtain the actual dose. The helper must be in reach, able to handle it and free to work. With an available treatment, submit the quoted action once.

```js
const aid = { actorId: helper, intent: 'treat', targetId: medicine,
  inputs: { fieldAid: { patient, agreement } } }
```

A completed application spends the helper's stock, ordinary treatment time and moderate effort. A damaging early strike in an encounter interrupts the work. Charge elapsed effort, keep the unspent dose and check authority again before retrying. An absorbed hit overlaps the work. The treatment clock never starts over for that hit.

Stabilisation is the transition from zero to positive HP on a living patient. Wintermoss restores up to 14 HP in 30 seconds. Each other dose uses its own potency and any specific remedy rules. Structural injury, depleted reserves and death keep their own rules. If walking is still blocked, check the route and lift separately. A witness can choose treatment, reconsider transport or prefer to escape under fire.

When a single eligible casualty is in reach, the carrier can use the existing withdrawal call to ask another companion to clear the exit. The witness can choose to pay for a screen even when the attack hit only the casualty. That rescue screen protects the original pair on the requested road. It cannot be used for a solo escape or a substitute passenger. The helper stays behind. A normal withdrawal under direct attack retains its own rules.

#### Hospital handover and rehabilitation

Use a patient-specific treatment target at the end of an ordinary evacuation road. For example, register a ward through `gm-register` with an existing healer, patient, credential and medicine. The healer must be distinct from the two travellers.

```js
const ward = {
  location: state.targets[route].travel.to, progress: 0,
  healthCare: {
    kind: 'treat', patient, clinic: { healer },
    credential: { profession: 'alchemy', qualification: 'field-alchemy' },
    medicine: { item: 'wintermoss-salve', amount: 1 },
    hp: 14, seconds: 30, cost: 0, uses: 1,
    consentSeconds: 2, consentWindow: 3600
  }
}
```

Register this target with `inputs: { targets: { ward } }`. Add `clinic: 'ward'` to the original `request-evacuation` inputs while the patient can answer. The optional field dose and the hospital procedure require separate permission. The carrier still has 120 seconds to start. Check `movement.evacuation.handover` on arrival. A missing or incapacitated healer leaves the pair at the destination without a handover. A received handover starts the clinic window, one hour in this example. The named healer must finish the procedure within that window. For a conscious NPC already on site, the healer can instead use `request-care` on the ward and await the patient's decision.

Check the healer's `clinicOptions` for the next feasible action. Submit each quoted intent and target once, then read again. If personal stock is short, the healer can buy a dose, gather or buy ingredients, obtain tools and craft locally. The planner checks available supplies, preparation time, credentials and reserves. A failed batch costs real materials. Only a successful `treat` spends the dose and applies recovery.

After evacuation or treatment a conscious NPC can choose further rest or known care at later routine intervals. A finite bed spends a use. Public rest uses the patient's attained physiology. Duties and danger can interrupt recovery. Check walking restrictions, structural injuries and native reserves separately before returning anyone to action.

#### Supplying a dispensary

For a hospital ward, set `ward.healthCare.medicine.institution` to the organisation ID and give the ward a matching `affiliation` that admits the healer's role. Register local goods targets with their own permitted roles and `goods.institution` containing that ID and a `wage`. Use zero for purchases and gathering. A treasury member can obtain ingredients and tools for a different qualified brewer on site. The planner checks the full bill for one dose, including the brewer's wage, protected stock, treasury reserves, outstanding courier wages and time left for care.

Read the **Dispensary** panel or `medicalSupply` in the actor view or GM preview. Members see shortages they manage, supply or treat. The report gives counts for the ward or dispatch route and keeps patient identities private. Two patients needing a dose each and one dose in transit leave one dose to source. Neither can use cargo until delivery. Resolve the returned `option` or the corresponding `medical-supply` local action once, then inspect again. A shortage can have no feasible local action.

An institution without offices uses its shared store. Otherwise the ward draws from its own usable office. The first successful branch purchase or gathering action for medicine or a local preparation can open an empty depot. For a measured dose, use the recipe's output item with `design` and `minimumPotency` on the medicine requirement and on any matching `configure-supply` route. A shop can specify the pair under `goods.medicineSupply`. Only qualifying lots count. A route can prompt work at the sending office. Dispatch, courier acceptance when hired, travel and delivery remain separate actions.

#### Triage and shared wards

A rescuer can see several casualties at once. Read the actor's `fieldAidOptions` and `evacuationOptions` and preserve each option's exact inputs. An independent rescuer can compare witnessed calls, try another feasible rescue if one is blocked and reconsider after each action. Every dose, lift, journey and handover still needs its own authority and resources. Giving one dressing grants no permission to carry someone else.

Read the **Ward triage** panel in the aftermath or administration scene. The attending healer's `clinicQueue` shows only current authorised patients and their treatment deadlines. `clinicOptions` contains executable next steps. A blocked admission has no treatment action. The GM can choose another authorised case. A waiting patient's condition, location and permission are checked again when the healer acts.

| Priority | Current condition |
| --- | --- |
| Critical | Zero HP |
| Urgent | Up to one quarter HP, or movement, walking or exertion blocked |
| Serious | Up to half HP or another functional restriction |
| Stable | Other eligible injuries or HP loss |

The same rules apply to all eight disciplines and all nine beast stages. Within a priority, the earliest last opportunity to start treatment comes first, followed by relative health and waiting time. A patient whose dose is unavailable can still trigger supply work. Clinicians sharing beds get their decision opportunities in order of feasible admissions. A player keeps control of their own choices.

For a finite ward, give every participating treatment at that location a matching clinic definition. For example, `clinic: {healer: 'linden', ward: 'amber', beds: 2, observation: 180}` requires a free bed and keeps it occupied for 180 seconds after treatment. Healers at the same institution share that ward. Private practices are scoped to the healer. The bed count and observation period must agree. A legacy `clinic: {healer}` has no bed limit.

`clinicWards` reports capacity without patient identities. A successful treatment records the bed and release time. Observation grants no extra HP. The bed becomes available at the stated second or when the patient leaves or dies. A full ward never consumes a treatment use or a dose. Waiting never extends consent. Time advances through ordinary actions.

A staffed branch can ask for more than its usual shelf target when multiple accepted cases need doses. Only a configured supply line carries this demand. Protect the sending ward's local patients and reserve, account for offers and in-transit lots, and keep the authorised batch limit. A stronger prescription requires a qualifying lot. A critical shortage can interrupt a supplier's or courier's routine. The courier can still refuse, and the receiving office can use only delivered goods.

#### Longer fights and coordinated offensives

An NPC can judge whether there is time to catch their breath from the spacing of three recent damaging hits by the same attacker in the same channel. A feint is less attractive if the fighter cannot afford to exploit it or keeps failing to do so. A tired beast can spend ten seconds breathing under pressure. That restores stamina while the fight continues. It grants no mana and leaves each technique's own recovery in force. After repeated failed strikes a beast can turn on another attacker it has actually seen.

For example, a leviathan strikes the expedition leader. The leader's reply cuts through its scales. A companion who witnessed both actions may now attack the leviathan on their own turn. Another companion might already be covering the leader. Each has a separate decision, an individual reach and a real cost.

1. Check `inspectNpcCombatPreparation(...).tactics.preferred` for each willing companion. A follow-up strike identifies the `ally` and the revision of the reply in `following`. The opportunity lasts at most 30 seconds from the original assault. A fresh assault calls for a new decision.
2. Resolve one `npc-turn` for the acting NPC. Recheck the agreement, witnesses, relationships, injuries, reach, resources and any spirit permission. Secret exchanges and controlled practice do not invite a follow-up. One intervention gives no authority to pursue a retreating opponent or use lethal force.
3. In `combatPassages`, include the participants whose cooperation matters. A contact can identify an opening, cover with the amount absorbed, or a `follow` link to the ally's earlier strike. Count each action once. Use the recorded costs and recovery to inform the scene. The GM decides how much of the battle to narrate in detail and its fictional duration.

#### Individual company brief

Begin with [A life beyond the power](NARRATIVE_STANDARD.md#a-life-beyond-the-power). Read `gm-context` before portraying new or returning individuals. Its `people[].portrayal` includes the reason behind a wish (`motive`), a part of life beyond the main theme (`beyond`) and, where useful, a plain reading of the power (`expression`). This also accompanies a peoples lookup. Explicit recall places these private notes in `portrayals` by actor ID, separate from the viewpoint's memories. Look to later events and actual capabilities first if circumstances change.

Use ordinary `gm-register` narrative facts on the linked person entity for durable details. The keys are `fact-motive-<actor>`, `fact-beyond-<actor>` and `fact-expression-<actor>`. Write only what fits the individual. A missing entry calls for GM judgement. These notes grant no knowledge, technique, success, agreement or action. Keep disclosure separate and use existing knowledge and history for subsequent developments. Never reveal a whole private note merely to display a habit. For the player use only their established preferences and choices.

For independent travellers, let each reader spend the posted time on a local public notice with `attempt`. A witness to a departure still needs their own route knowledge. On a local greeting, `invite-party` lets two independent people agree or decline. Either can use `leave-party` with the active agreement and original greeting. Invitations do not move anyone, transfer control or teach the route.

Use `request-service` or `promise-service` for a registered spirit ward or restoration naming that exact pair. By default the actor answering decides whether to agree. The authenticated GM can supply a contextual `npcDecision`. Either side can end the promise through `withdraw-promise` or `release-promise` as appropriate. The spirit must still earn the ability and commit the application separately. A travel agreement gives no permission to use a spirit service.

This is part of normal contextual GM work for new and returning NPCs. Select the people in the scene with `actorIds`. Each independent living actor’s private `people[].company` joins their history, preferred approach, practical skills, trained paths, personal manifestations and outstanding work. Generated specialists carry their pursuit into the briefing. An ordinary ruler can have a decisive civic role without taking a cultivation stage. A role can influence how an NPC responds to a witnessed threat. It cannot create an attack, override willingness or alter damage.

Ask for `combat: true` through the bridge for current quotes. `inspectNpcCombatPreparation` also returns the brief. A step with `ready: true` has passed the normal planner at this revision. Read its time and expenditure, then submit the chosen action once. Recheck after any intervening turn. A step marked `initiative: 'npc-turn'` may remain an independent goal. An unconfirmed invitation or an action in another place can remain in the plan without being available now.

| Practitioner | What to establish before choosing the response |
|---|---|
| Martial | Actual conditioning, awakened circulation, proven technique, weapon and Vital Force. Check personal deployment before pricing a volley. |
| Arcane | Proven formula, intelligence about the target, mana, shape and available field. Keep a sustained spell distinct from its release. |
| Soul | Earned access, present projection or incarnation, coherence and expenditure. A perceived echo can guide an investigation. |
| Runic | Recognised pattern, real medium, integrity, stored charge, wielder and location. Price an inscription, repair, transfer or demonstration separately. |
| Dimensional | Known anchor, local reach, strain, boundary and an actual route out. A mark cannot supply coordinates on its own. |
| Living Transmutation | Modified and integrated anatomy, adaptation, remaining uses and metabolic cost. Preserve injury and bodily limits. |
| Spirit Covenant | Individual spirit, perception, terms, willing participation and remaining permission for this action. Check each network member. |
| Divine Mysticism | Patron, local site, petition, response, beneficiary, sacred charge and expiry. The patron can decline. |
| Beast | Use the attained body at each of the nine stages. Check the signature, usable limbs, reach, recovery, alternative attack, group response and whether the manifestation leaves time and energy for a follow-up. |

Write one coherent role from the actor’s own past. For an established actor, a separate GM registration can attach the role once. For example, with a previously known narrative fact linked to this person, pass the following as `gm-register` inputs.

```js
{companyPractice:{[actorId]:{
  source:knownFactId, role:'Harbour rescue pilot', approach:'rescue',
  field:{description:'Read the scuff marks on the model quay to find a route for the litter.',
    finding:'The rail at the turn leaves room for two bearers walking sideways.',
    skill:'observation', dc:13, seconds:240, motive:'aid', priority:46},
  plans:[{intent:'attempt',targetId:registeredLocalAction}]
}}}
```

The optional field task adds a discretionary goal and an unrevealed discovery. Only a successful attempt reveals the finding. Plans refer to existing actor-bound actions or compatible native preparation. Supply at least one plan or a field task. Choose an approach from `protect`, `harry`, `breach`, `screen`, `rescue`, `direct`, `supply`, `observe`, `evade` and `contain`. The GM can change tactics as the scene changes. For animals, `beastExercises` builds two anatomy-specific attempts where the second needs the first discovery.

A historical maker missing their entire toolkit can receive a documented workshop once through `priorInscriptions` alongside its new entities, sites and narrative facts. The maker needs the historical order and mastery of each pattern. A personal inscription starts unproven. An untrained recipient may separately accept or return a real portable tool. For an established spirit missing its lineage, `spiritLineages` can supply a dormant route consistent with its potential and local trials. Evolution, materials, pacts and approvals still require independent actions. Keep existing gear, choices, rank, rewards and campaign events intact.

#### Developing an individual response

Ask for the selected NPC’s private [company brief](#individual-company-brief). On a personal form, `development.shared` identifies similarities to other living practitioners in the discipline. A `repeated` flag means the same peer shares both a presentation detail and the set of underlying actions. No peer identity, target or private record is returned. A shared school technique can be completely appropriate. Use the comparison to ask what this person can do with it.

Start with the bearer’s own observation or motive. Describe an outward change, a practical use and a limit. Look at `proven` for successful uses and `mastered` for established training. The optional `leads` list points to different native operations among this person's local plans. Read the corresponding plan and obtain a fresh manifestation quote. A lead confers no access and a successful exercise on its own cannot attach an application to a form.

For example, a cord maker hears tension in a wet line. An existing Soul exercise can let the maker isolate the pulse running through one strand. Use actual IDs from the current state. This example assumes the selected foundation has a mastered listening response and the registered target really performs that exercise.

```js
const design = {
  from: form.foundation,
  develop: {
    id: 'tuning', name: 'The taut strand', invoke: exerciseId,
    when: {known: company.source, mastered: [listeningResponse]},
    variation: {
      appearance: 'A silver loop hangs from each fingertip. One pulls straight.',
      principle: 'Separate the vibration carried by the taut strand from the pulse in the hand.'
    }
  }
}
const quote = inspectNativeManifestation(state, actorId, 'gm', 'soul', design)
```

The optional `variation` belongs to `develop` on an existing personal art, across all eight disciplines. Its `when.known` must name a narrative fact the bearer knows about their own life. Cite at least one mastered or proven response. The ordinary checks for timing, discipline, permission, equipment and cost still apply. Changing only an exercise description, condition or investment cannot establish this variation. A different native recipe or a genuine new working in the existing form can. Ordinary development without a variation keeps its previous rules.

Commit the ready quote once with its exact inputs. Failure can consume time and resources. Only a successful demonstration adds the response. Its own appearance and principle travel with the application. The foundation, former uses and earlier mastery stay intact. A qualifying combat application can later be chosen by the independent planner. The GM decides what a visible effect reveals to a witness.

#### Changing tactics after misses

Two recent misses with the same delivery against the same opponent and channel reduce its appeal. Another method landing does not restore confidence in the failed approach. A successful movement, contact with that method, an expiring memory or an earned opening can change the choice. The planner uses observed contacts and the actor's own available methods. It never needs the hidden difficulty of the next roll.

A beast distinguishes individual body attacks. Under renewed pressure, if each usable strike has repeatedly missed and a natural attack or breath is still recovering, the animal may spend a recovery action for an actual stamina or health gain. Guarding, escaping and changing targets remain possible. Each pause consumes its own time. It neither pays for a future attack nor resets its cooldown.

#### Building a fighting company

Start with a person, a reason to fight and something they will risk losing. Decide what their power looks like in action, where it came from, which part of it they rely on and what an opponent can exploit. Let the same idea shape their learned responses, equipment, relationships and conduct under pressure. A veteran can be reckless, sentimental, vindictive or simply wrong about a plan.

For a historical NPC, give the GM a specific fact and a repertoire grounded in the native record. Use the existing biography or prior practice route for eligible records. Before battle check the local scene, healthy anatomy, reachable targets, functional equipment, fields, partners and permission. Quote the named applications through `inspectNativeManifestation`. A mastered application still needs to work here and now. When a power relies on someone else, play their decision as well. Keep the live party's authority, including the player's, with its owners.

The independent Tidevault trials use Nhalor's existing history of guarding the reef, the Worldtide body and the Empyrean stage. The GM chooses the captains' tactics. Companion turns and the leviathan's replies use the ordinary NPC selector. In the heat and spatial trials the GM also chooses when Nhalor answers a witnessed attack with Trench Resonance. His fins, mana and natural recovery must permit it. These are trial biographies, separate from campaign history.

| Captain | True manifestation | Role and price |
|---|---|---|
| Uren Bellhand · Martial | The Diver’s Belfry | Meet the crest with a counter, then spend Vital Force driving the clapper home. A distant target can escape his hands. |
| Sefra Glasswife · Arcane | The Menagerie at White Heat | Break thin glass animals over the surface or carry furnace heat into the wave in the body of a bull. The heavy cast consumes mana and leaves her exposed. |
| Vey of the Empty Seat · Soul | Choir of the Capsized | Sound out the shell with a single voice before risking a full chorus. Track both soul reserve and coherence. |
| Nera Redheel · Runic | Encore, Little Emperor! | Conduct the puppet show with an engraved hook, paired footlights and a painted shield. Let Orra decide when to ring the borrowed bell. Track each charged core and wear. |
| Inka Nine Knots · Dimensional | No Customs Beyond This Knot | Weave the net around a fixed point, then fold both shores together. Stabilising the anchor costs an opening. |
| Garra Many-Mouthed · Living Transmutation | The Reef That Bites Back | Use the same hinged ribs as armour and jaws. A counter consumes a use that might otherwise drive a bite. Pay for new tissue and manage strain. |
| Maren Ninepence · Spirit Covenant | The Ferry of Stolen Seas | Two spirits evolve, join a coastal network and approve each combined working. The hart can attack independently and the heron can promise a ward. The realm field requires a second world in the trial geography. |
| Dessa Copperpot · Divine Mysticism | Room for One More | Defend a consecrated inn at the waterline. Aureth answers petitions, a chapel singer pays for the shared rite and Orra can spend an intercession. A shrine changes the fight. |

Mirren's copper ark catches the crest. Orra's broken harpoon drives into the opening. Both have their own trained responses and reasons for coming. A leader who breaks through can still lose the fight. In `combatPassages`, count only damage actually delivered, absorption actually used and HP actually restored. Keep a loaned weapon's damage with its wielder. Credit an independent ward to the spirit who supplied it. An offered guard that expires unused prevented no injury.

In the range trials, start from the creature's own instincts and anatomy. Give each individual its own place, behaviour and attained form. Compare a hunter targeting the animal with a robber targeting its travelling partner. Respect the difference between an instinctive bond and a speaking companion's agreement. Let a creature guard, recoil or refuse a follow-up. The first two builds fight without an active manifestation. The other seven have a distinct learned or evolved release. A stage by itself grants neither a specific morph nor a new personal history.

The five independent captains also fight without Mirren and Orra. The three specialist expeditions exercise their own preparations, and the inn has two tactical branches from the same opening. Compare the current equipment, support, conditions and stopping point before drawing conclusions. The older constrained trials in `sustained-apex.test.mjs` remain useful for checking payment and timing.

#### Sustaining a defence

A fast brace takes two seconds and commits to one attack. Use `{stance:'hold'}` through `inspectCombatComposition` to set a longer brace. The defender spends four seconds and twice the base effort to brace for up to two incoming attacks in the same 30-second window. An evaded attack still costs one attempt. The original one-third limit and bodily ceiling apply on each hit. A beast's paid natural brace of at least four seconds and five effort can also withstand two attempts. Check the guarding part again before contact. Stagger or displacement can break the guard early.

For a local, refined counter, the two to four streams the practitioner actually funds give the maximum number of interceptions. Every interception draws from **one** capacity. If the first hit breaks the ward, nothing remains. A miss or a different channel leaves the ward intact. Its original deadline still applies. Dedicated Runic reservoirs keep their separate glyph and stability rules. Regional defence, Godhood and borrowed blessings retain their existing limits. A Covenant proposal covers one particular guard, and the spirit must still agree to that exact investment.

Check `interceptions` on the preview and `combatGuard` on the fighter's own view. For a counter, read `reserve` for the amount still available. A plain counter with neither field handles one contact. Old receipts keep their original behaviour.

An independent practitioner may choose a learned personal response when it is mastered or previously demonstrated. A legal native action must match its discipline, conditions, opponent, reach and duration. A suitable response appears as `personalExpression` on the GM preview and the committed result. The named response and its technique share one action and one payment. Review actual harm and changes of channel before committing more energy.

### Personal reserves and peaceful routines

An established NPC can prepare for trouble between encounters. Check local means, individual motives, current demands, funds and condition. Martial practitioners circulate Vital Force, mages tend mana and stability, and Soul practitioners meditate. Runic work needs an actual proven core. Dimensional practitioners recover resonance and integrity. Living Transmutation distinguishes metabolic nourishment, strain and charge. Spirit Covenant practitioners tend their own resonance and strain. Divine Mysticism requires a legal rite. Ordinary rest, paid work, urgent duties and combat still compete for the person's time. A cautious practitioner can stop a voluntary training block early to keep a margin.

For a new historical life, omit an unspecified personal balance. The engine uses the attained capacity and can vary preparedness with the individual's temperament during generation. Supply an explicit amount for a deliberate shortage, including zero. Existing shared mana belongs to the actor. A new study estimate cannot overwrite it.

Only when the user authorises a correction to an older campaign, use a separate GM `gm-register` with `inputs.reconcileReadiness.openings`. Each reviewed row has `id`, `path`, the past registration request ID in `source`, an individually known biographical fact in `context`, the old allocation in `old`, the verified current balance in `current` and the contextual opening `percent`. Use a separate `metabolic` row where required. Check the original allocations and paid activity first. Leave ambiguous balances alone. The operation retains the net change from the original opening and recognises older health and stamina formulas while preserving deficits. It cannot be repeated. Reading a save never initiates this action.

### Earlier lives

For a person whose original record lacks ordinary skills or an entire prior discipline, first read the biography, existing practice, family custom and named GM combat context. An office establishes responsibilities. Check which personal training the individual actually undertook. A title restriction can coexist with excellent professional judgement. Retain existing rolls, including rolls that happen to match a common starting value.

`establishedLives(state,{seed,era,ids,individuals,templates})` in `established-lives.mjs` prepares reviewable GM registration inputs without mutating the state. Use the campaign's world seed and historical era. Each individual can supply private `text`, a `profile` or `specialties`, documented `career` skills and `training` with a path, years of actual study, focus and optional expression. Practice time, circumstances, aptitude and the native discipline determine what that training supports. The study helper covers the six independent study paths. A covenant or sacred practice requires its own history and actual partner or patron. A GM can describe a particular background directly through the existing native inputs. The `templates` set identifies verified stock career records. Leave it empty for authored rolls. Partial profiles require an individual history and an explicit `fillAttributes` request.

Submit reviewed inputs through authenticated `gm-register`. The one-time `priorExpertise` record binds a person to a fact. A first discipline requires a fresh private fact, the matching enrolment and native historical proof. Existing paths, career progress, qualifications, mastered skills, discoveries and live practice remain with their current owners. Earlier work provides no rolled attempts, money, item, permission or active guard. The ordinary check, profession and combat planners use the resulting records. Use `priorPractice` below for missing arts on an existing path, and elapsed development for training after introduction.

For a mature biological animal with an undocumented history, use a separate registration with `facts` and `beastHistory`, keyed by actor. Each entry names the private `fact`, an achieved `band`, a compatible `form` where applicable and a `branch` from Elder onward. Form ancestry and band determine physical growth. The engine rejects conflicts with previous growth, contact, injuries or active encounters. Inspect a named animal's `combat.beastPower` alongside its body and guards. A species hazard rating alone cannot settle an encounter. A supernatural being follows its own origin, vulnerabilities and eligible personal paths.

The generated continental opening applies these histories before play. Opening a saved campaign makes no changes. During an authorised update, use the same GM actions with the campaign's own biographies. Keep unresolved claims private and avoid assigning an art to every apprentice.

**Completing an older cast.** [Finish the person before the encounter](NARRATIVE_STANDARD.md#finish-the-person-before-the-encounter). For an authorised update where prior practice was left undocumented, an authenticated `gm-register` can submit only `facts` and `priorPractice: {npcId: {fact, personalArts, manifestations}}`. Include a new, private narrative fact linked to that NPC and one or both lists of new designs. Use the same formats as opening practice. Only disciplines flagged by the private review are eligible. Register any genuine underlying methods separately first. This cannot advance a rank, upgrade or replace an existing art, confer a grant, supply a live demonstration or refill a reserve. A historical quote may check an unfunded method at the person's own capacity or preview a nearby partner at arm's reach. Actual use requires the real resources, position and permissions. Use elapsed development for subsequent learning.

**During contact**, `combatPreparation.deployments` lists current personal forms separately from the designs the person knows. A lifetime use count can be zero while the projection stands open. Look for current outlets, expiry and remaining uses on the deployment. These records describe existing forms. Check the native application before spending one.

For an independently acting practitioner with a witnessed threat, `combatPreparation.tactics` can show their preferred ordinary turn and up to three alternatives of other kinds. Read the method, investment, target, cost and available uses together. When `ordinaryReleasesRemaining` appears, it compares how many ordinary releases this person could still fund after the selected investment or after an ordinary one. These estimates respect finite stock and expiry. They assume no new permission, successful hit or recovery.

The preview does not schedule a turn. A reaction has its own opportunity and may be much shorter. Select the next material exchange in context, respecting each person's motives and knowledge. Use the ordinary NPC turn or an authorised GM action once, then read the receipt. A changed situation can change the choice. A restrained demonstration alone does not make the initiator pursue an unrestricted attack. The other participant can still respond to what they experienced.

**When someone yields**, inspect the aftermath scene for the addressed person's options. In a combat composition, `{"control":{"mode":"spare","opponent":"scout"}}` grants the scout quarter without taking custody. Use `capture` to accept a live surrender into temporary custody and `release` to let the captive go. A willing captive can stay still. Resistance and lawful custody remain possible. Acceptance settles pursuit between those two people until fresh hostility gives them a reason to act. Other threats still matter.

**After the exchange**, follow each person's actual choices. Withdrawal uses a known route and pays the usual travel cost. A companion may offer a remedy after danger passes. Check the response before describing treatment. An incapacitated person can only receive previously authorised care while that exact permission covers completion. Distinguish the offer, the treatment and any remaining wound. Use the GM's pacing for the passage and show the player only what they witnessed or learned.

**Choose how much of the fight to show.** A GM can narrate one decisive exchange in detail or summarise a longer contest. The optional private `selection.pacing` on `gm-context` groups already committed exchanges. For example, a GM reading revisions 13–19 could use this selection if each boundary falls between complete exchanges.

```json
{
  "combat": true,
  "actorIds": ["smith", "warden"],
  "pacing": {
    "afterRevision": 12,
    "beats": [
      {"throughRevision": 16, "duration": "A long pursuit along the parapet"},
      {"throughRevision": 19, "duration": "The instant the footing gives way"}
    ]
  }
}
```

`combatGuide.beats` retains the GM's wording, actions and turning points. A reaction stays with its initiating action. `mechanics.worldSeconds` accounts for simultaneous activity once. The read changes no state. Narrative coverage never refreshes a technique, authorises another blow or advances a deadline. Use ordinary world actions for a consequential passage of time. A GM-directed NPC move through `gm-batch` uses encounter resolution, so read the responses and interruption before choosing another action.

**Check a witnessed exchange.** Each private passage includes the following evidence from committed receipts.

- `actions` separates uses of the same method at different investments. Each entry's `spent` gives the actor's combined debits for those attempts, including missed and interrupted attacks. This is a breakdown of the passage total. Never add it to that total.
- `resources` groups spending and recovery by participant, resource and any distinct equipment owner. `net` is recovery minus spending. An incoming ward belongs to its payer. A reaction has its own entry in history, so the parent summary adds no second charge.
- `contacts` gives the actual hit, damage, interruption and recorded reach for each direct attack or area contact. A spent technique can miss. Collateral effects, movement and repeated damage summaries do not count as additional hits.
- `manifestations` distinguishes raising, guiding, developing, dividing, using and dismissing a projection. When available, the firing outlet and its origin are recorded on the shot. A successful adaptation alone does not prove that anyone fired it. A passive presence can share a revision with a paid use.

Keep these details in GM context. If a receipt does not identify a payer or record a change, leave it unassigned. Use the actual character record for current reserves. For an observer, describe visible effects and disclosed information only. A separately requested out-of-character accounting can use the private totals.

For current high-progression laws, use the quoted expenditure of a strike, area release or counter. A basic technique's catalogue cost alone can understate the cost of delivering it at high power. Martial circulation, Arcane throughput, Soul form, Runic circuit losses, Dimensional work, Genesis metabolism, Covenant cooperation and the Mystic's own charge have separate calculations. The engine prices the release once after calculating its output. A miss still spends the committed resources. Splitting a release among several targets keeps one price. Real movement can tax stamina. Never multiply the costs by the duration chosen for a passage.

**Funding a manifestation in a fight.** Check the cost to establish or expand the actual form, then the cost of each chosen application. Current native laws prepay the sustained work at formation. A technique can still require a finite use and fresh energy. Moving an outlet, striking from it and developing another application are distinct actions. A narrated pause or a GM inspection cannot spend a use or recharge the form.

| Discipline | What the practitioner funds |
|---|---|
| Martial | Deployment of the personal body or weapons, then circulation for a committed pulse. Stamina pays for the physical delivery. |
| Arcane | The active formula and outlets held open, the distance an outlet moves and the spell actually routed. A new outlet during a release draws upkeep for its remaining window. |
| Runic | The root inscription and its active links. Each conducting core retains its own charge and wear. |
| Soul | The held presence or identity vessel. A chorus draws on the remaining host window. An application still requires its own SU and coherence. |
| Dimensional | Holding marks, boundaries and apertures, then conducting folds and any distance covered by an exchange. |
| Living Transmutation | Coordination of the tissues and spare organs actually grown, then the energy, metabolism and remaining uses of an active form. |
| Spirit Covenant | Protection promised by a guardian or crossings supported by a Procession. Separate authorisation and its cost belong to the spirit. |
| Mysticism | Finite workings of an approved rite and any empowered votive. A borrowed or prepaid working cannot create another charge against the patron. |

Concentrating several streams in a single release requires extra work at each use. The calculation takes the native output before a prepaid presence, weapon, physical carrier, target defence or voluntary restraint. It preserves the original output and leaves the physical cost separate. A caster who cannot afford another concentrated release can try a lighter one if the ordinary requirements are met. The funded-use estimate assumes identical conditions. A change of position, permission, injury, charge or equipment can change the next quote. No time multiplier or consecutive-turn penalty applies.

For an out-of-character audit, compare `spent` and `recovered` for each resource. A gain in strain consumes the available headroom. An established form's presence, an actual defensive intervention and a new expenditure are different facts. Where a protector pays on contact, the charge belongs to that protector. Newly recorded preparations retain their actor in private history even for shared targets. Older receipts rely on their original evidence.

The trusted `gm-scene` and local GM scene command include `manifestationGuide` in training, including before the first successful design. The normal training record contains owned foundations. Combat scenes recall the acting character's open designs with names, principles, appearances when supplied and demonstration counts for their techniques. A count of zero means untried. Even a successful application can be exhausted, interrupted or unavailable here. Use `selection.manifestation` set to `true` to bring the guide into another scene or `false` to omit it. The guide stays out of player responses and system windows.

To check a single proposed open design or a follow-up while reading the scene, pass `{discipline, design}` as `selection.manifestation`. Use the same design as below. For an existing form, take `from` and a technique's `response` from the repertoire and supply any needed opponent or task. The preview uses only the selected character's perspective. For example, after the touch in the example below, a GM could use the following selection, replacing the sample foundation ID with the one returned for that character.

```json
{
  "scene": "combat",
  "manifestation": {
    "discipline": "martial",
    "design": {
      "from": { "form": "personal", "id": "personal-example" },
      "response": "leave",
      "opponent": "b"
    }
  }
}
```

`manifestationGuide.preview` comes from the ordinary native inspector. It can report that a move is unavailable. A ready quote neither chooses for the player nor spends anything. After the player decides, use the existing authorised turn with the current revision. For GM-directed independent NPC designs, use the NPC's own authorised native design route as before.

### Authoring behaviour

Supply a name, a principle in the character's own terms and one or more possible responses. A single response with no condition works for a voluntary use. For a more elaborate design the GM can choose a response in context or let the actual situation select one. A principle can cover circumstances that have no numerical representation. The GM judges those circumstances and the engine resolves each consequential action.

For example, a Martial practitioner hears the sound of a room long after leaving it. At close quarters a touch sends the echo away. For five seconds after a successful touch, they can follow the echo out of reach. Further away they can let the echo settle and reinforce their stance. This example assumes the practitioner knows opponent `b` and the scene already has the three indicated actions backed by their proven reinforcement technique.

```json
{
  "name": "The sound of an empty room",
  "principle": "The echo of a touch leaves before the body does.",
  "opponent": "b",
  "responses": [
    { "id": "leave", "name": "Follow the departing sound", "when": { "after": "echo", "sameOpponent": true, "within": 5 }, "invoke": "dash" },
    { "id": "echo", "name": "Give the impact away", "when": { "maxDistance": 2 }, "invoke": "reinforced" },
    { "id": "root", "name": "Fall as a single weight", "when": { "minDistance": 3 }, "invoke": "sustainA" }
  ]
}
```

In this scene the first successful touch and the later movement are separate choices with separate costs. Missing the touch breaks the sequence. Another practitioner could express the very same echo by using a spatial exchange, or by releasing a spell from a previously prepared outlet. Neither needs to imitate the Martial practitioner's behaviour.

Each response resolves one action that the practitioner can actually perform.

| Field | How to supply the action |
| --- | --- |
| `invoke` | Give a disclosed, registered native action ID. For a joint or sacred working, use the actual authorised application or mission. A fresh equivalent target can be supplied as `targetId` and needs its own permission. |
| `method` | Give a proven method, technique, formula or inscription accepted by the native application inspector. Supply the real task as `targetId` on each use. This supports research, work and other local tasks. |
| `composition` | Supply a valid combat composition for this practitioner. An opponent field can use `"$opponent"` to bind the actor selected on this use. Existing restrictions on range, control and targets apply. |
| `combine` | Give the IDs of two or more registered parts for [one simultaneous action](#evolving-from-several-applications). Each part needs its own proven source. |
| `shape` | Supply an existing native expression for formation, development or activation. An unsigned proposal or an unpractised technique still needs its ordinary approval or proof. |

An explicit `response` selects one response ID. Otherwise the first matching entry is quoted. A blocked attempt cannot silently spend on another choice. All supplied conditions must hold. `when.known` checks a fact in the character's own knowledge. `injured`, `healthAtMost` and `healthAtLeast` use real injuries and health percentages. `minDistance` and `maxDistance` require current positions and a disclosed opponent. `after` checks the last use of this manifestation, with optional `within` in seconds and `sameOpponent` for the previous contact.

The first successful use establishes the design in `gameplay-progression`. Use its returned `foundation` as `from` with the current bindings on later turns. The record distinguishes proposed responses from successful demonstrations. To extend an existing manifestation, send `from` and a new response as `develop`. It joins the record only on success. To grow a separate descendant, send a new design with `evolves` set to the parent's foundation ID and demonstrate a changed behaviour. By default the earlier art remains usable. Nothing about a name or picture grants a rank, an extra attack or free resources.

### Maturity and mastery in play

Maturity describes how a particular manifestation works. Mastery belongs to the bearer and to **one application**. A singer might learn to split glass with a note while their great bell is still a faint outline. When the bell finally takes shape, it can ring in two places at once. That change does not teach the singer to aim the second note.

Choose the actual evidence for this character. A trial might depend on handling a difficult contact, finding a lost inscription, keeping a promise or completing work at a forge. There is no automatic promotion, common number of uses, age requirement or extra cultivation rank. The optional labels are `partial`, `developing`, `mature` and `true`. A character can skip labels, stay at any one of them or have no named stages. A stage requirement is a minimum. A True Manifestation is a discovery on the same foundation. Evolution has its own decision.

After the first successful expression, use its foundation ID and demonstrated response IDs. The GM can register an ordinary one-use local trial for its owner. For instance, this singer has already used `echo` and heard the second note.

```json
{
  "location": "belfry",
  "progress": 0,
  "context": {
    "actorId": "singer",
    "description": "Keep one bell silent as its twin sounds across the river",
    "dc": 17, "cost": 3, "seconds": 14, "uses": 1,
    "requiresKnowledge": ["fact-second-note"],
    "successFacts": [],
    "manifestation": {
      "foundation": "personal-1234567890abcdef1234567890abcdef",
      "proven": ["echo"],
      "growth": {"master": "echo", "uses": 3}
    }
  }
}
```

Here three actual demonstrations make the trial available. They grant nothing automatically. For a different trial, one successful demonstration may suffice. A missed strike, an interrupted technique or a preview earns no evidence. Use the ordinary knowledge, completion, materials, credential or attribute requirements to reflect what solving this problem actually takes.

| Desired change | Terms on the existing manifestation |
| --- | --- |
| Prove mastery of a single application | `"growth":{"master":"echo","uses":3}` requires that application in `proven`. The optional count defaults to one. |
| Realise a full form | `"growth":{"stage":"mature","appearance":"Two bronze rings turn in opposite directions."}` replaces the visible appearance on success. Appearance is optional. |
| Discover a True form | `"stage":"mature","mastered":["echo"],"growth":{"stage":"true"}` with knowledge of the discovery on the task. Only demand earlier stages and mastery if this design calls for them. |
| Unlock a new response | Set `"when":{"stage":"developing","mastered":["echo"]}` on that response. Its actual delivery still needs the character's training, resources and permissions. |
| Require the same progress on a working | Put `"stage":"developing","mastered":["echo"]` alongside `proven` on the working itself. This protects direct attempts too. |
| Reduce a working's strain | Use `"stamina":3,"ease":{"mastered":["echo"],"stamina":2}` to pay one extra stamina after mastery. Savings can only remove the declared surcharge. |

Ready trials appear in local actions and the progression report. Commit the selected `attempt` once. The usual resolution pays the time, effort and costs. A failed trial consumes that opportunity. Later attempts need a fresh opportunity. Success updates the same art, records a milestone and stops the GM batch for a decision. Neither a guest nor an heir can claim another person's mastery. A trial cannot serve as a new response, generate a free demonstration or replace an existing native proof.

#### Learning to retain control

On an individual `bodily` offer, the GM can define how experience changes the risk. This example assumes an authorised `strikeAtGate` in the possession terms.

```json
{
  "control": [
    {"stage": "developing", "bonus": 2},
    {"mastered": ["echo"], "bonus": 3},
    {"stage": "mature", "protect": ["strikeAtGate"]},
    {"stage": "true", "steady": true}
  ]
}
```

Matching bonuses add together and reduce the difficulty of the ordinary channel or resistance check, down to one. A protected action cannot be ordered by the other will. Remaining risks still require the usual check. With steady control the bearer keeps control without rolling, and an opposing will cannot compel movement or start possession through this bond. The channel still takes time and spends its cost. The other will remains a person with its own motives. These terms change only the declared bond. Other risks and powers retain their own rules.

### Refinement, combination and surrender

Choose what fits this particular life. A character can add applications indefinitely without needing a successor. No common sequence of stages, number of years or compulsory sacrifice applies.

| What the player intends | Open design |
| --- | --- |
| Discover a technique after using several others | Put `"when":{"proven":["echo","leave"]}` on that response. Each named response must have succeeded on this very form. Combine with `known` for actual study, or `after` for a particular sequence. |
| Grow only by refinement | Put `"refinementOnly":true` in the original design. New applications can still be developed. The art cannot be a parent. |
| Keep earlier powers while learning a new form | Give the successor `evolves` and optionally `"requires":["echo","leave"]`. These IDs refer to the **parent's** demonstrated applications. Both forms retain separate techniques and evidence. |
| Surrender one form permanently | Add `"evolution":"replace"` to that successor. Show the player the name in `preview.personalExpression.replaces` before they commit. Only successful demonstration of the new behaviour closes the parent. |

A miss or interruption can cost resources without proving the new behaviour. A successful exchange names the lost art in `personalExpression.replaced`. Its training record retains `retiredBy` for history. Combat omits it and later attempts to call, extend or evolve it fail. Unrelated powers, previously established siblings and separately learned native techniques survive. Place any exclusive privilege on the exact foundation below so a renamed technique cannot recover it.

### Evolving from several applications

A singer can hear a bell under the lake. A separate art lets her find a building by its reflection. She wants to see every room the bell can reach while it rings. She is willing to lose the first art and wants to keep the second.

Supply `origins` on a new design in place of `evolves`, `requires` and `evolution`. Use the actual foundation and response IDs from this bearer's record. One foundation with several demonstrated responses also works. A successor can use an ordinary native response, or bring several registered workings together with `combine`.

```json
{
  "name": "The Drowned Belfry",
  "principle": "Each sound in the rain draws a picture of its source.",
  "origins": [
    {"foundation":"personal-11111111111111111111111111111111","proven":["hear"],"surrender":true},
    {"foundation":"personal-22222222222222222222222222222222","proven":["reflect"],"stage":"mature","mastered":["reflect"]}
  ],
  "responses": [
    {"id":"storm","name":"The lake tolls","combine":["listenRain","readRain"]}
  ]
}
```

Each source must be active, held by this practitioner in the same discipline, eligible to evolve, and able to show its own successes. Add `stage` and `mastered` only where those discoveries matter. The successor must do something new. It starts with its own evidence. Changing a name or raising an entry requirement alone cannot establish it.

Preview `personalExpression.origins` with the bearer. Omitted `surrender` keeps the entire source. Surrender closes that whole foundation, including unlisted techniques and dependent privileges. Explain the scope of that loss before the decision. Only a successful release writes these choices into the new art's history. The GM batch stops there for the next decision.

**One simultaneous action.** In the example, the GM registers two single-use local tasks. A real known clue must lead to each one. Bind the first through `context.manifestation` with the first foundation, `"proven":["hear"]` and `"fusion":true`. Bind the other to the second foundation and `reflect`. Give each its own difficulty, costs, duration and any resolved facts. Every named contribution must be present once. The component IDs cannot be used separately.

- Check every part before resolving anything. Neither part can pay for the other, expose its own prerequisite or spend a permission twice. A blocked proposal changes nothing.
- Quote the sum of mana and stamina, the longest duration and the highest difficulty. Use the ordinary certainty rule or one roll. A committed miss spends both opportunities and costs. Success records each task's completion and any discoveries. Both outcomes occupy one interval and one revision.
- For a tactical use, register exactly two combat tasks in order. Follow an ordinary `reposition` with a `brace` or `evade` guard. Both require movement and pay physical exertion. The stance must fit inside the movement interval. A threshold can stop the bearer short, in which case the guard applies where they actually land. The combination cannot grant an extra strike, counter, mount action or new reinforcement.
- Other combined tasks are local discoveries or completion conditions. Keep rewards, skill grants, native attacks, consent and independent actors' choices in their own actions.

**Using it again.** For a fresh site or situation register new parts bound to the successor's own foundation, each with `"fusion":true` and `"proven":["storm"]`. Supply the successor as `from`, select `"response":"storm"` and give the fresh target IDs as `"parts":["hearChime","seeChime"]`. Preserve the original number and kinds of parts. This can contribute to mastery without restoring a surrendered power or spending the original targets again.

### A working available through one manifestation

A GM can connect a known local task to a particular art through ordinary `gm-register`. For instance, a singer has already demonstrated two notes. The echo in a foundry lets her hear a fault in the casting while the second note still rings. On the actual target, use this field **inside** its actor-bound `context`, alongside the usual cost, seconds, uses, check and nonempty `requiresKnowledge`. Replace the sample ID with the character's returned foundation ID.

```json
{
  "manifestation": {
    "foundation": "personal-1234567890abcdef1234567890abcdef",
    "proven": ["low", "high"],
    "within": 12,
    "supplyMana": true,
    "stamina": 7
  }
}
```

The site, named practitioner and successful demonstrations are required. Everything after `proven` is optional. `within` lets the task start while the latest response on that art is one of the listed successes and still within the specified seconds. A subsequent miss breaks that opening. Leave it out for lasting access. `supplyMana` pays this task's mana at the site. The actor cannot carry the supply away. `stamina` adds exertion to each attempted use. An insufficient reserve blocks the action. Time, materials, native proof, permissions, other reserves and the task's normal use limit still apply.

A disclosed plain task with that binding can be invoked through `develop` on the same art, or used directly. The living character's feasible applications appear in `gameplay-native-applications`. A compatible proven spell can still perform an authorised spell task. The quote and receipt identify the source in `manifestationAccess` and show any mana it supplied. This binding supports local work and experiments. Combat, remote casting, partner decisions and unregistered powers have no general override.

### Active forms and limited uses

A bearer can turn one Dharma point into a full-body stance. Talking, crossing the courtyard or using another technique leaves that choice in place. A successful switch replaces the stance. A failed switch costs the attempt and leaves the original stance to run its ordinary course.

Use a GM-registered, actor-specific working as above. Inside `context.manifestation`, give the choice a `slot` on that particular foundation. One slot holds one selection. Separate slots can coexist. The GM decides which slots the bearer can support and when the character earns them. Neither the discipline nor a common level table fixes their number.

```json
{
  "foundation":"personal-1234567890abcdef1234567890abcdef",
  "proven":["stillness"],
  "stage":"true",
  "stamina":5,
  "sustain":{
    "slot":"wheel",
    "forms":[{"id":"stone","name":"Standing Mountain","appearance":"The six hands close into a ring around the heart."}],
    "seconds":45,
    "uses":3
  }
}
```

The numbers illustrate one working. Each activation, release or spending opportunity has its own target with one attempt, known prerequisites and actual costs. No character request supplies the size or availability of a reserve.

| What the bearer can do | How the GM represents it |
| --- | --- |
| Choose a form | Offer a separate working for each available choice with one entry in `forms`. Place discovery, demonstration, mastery or material requirements on each choice. |
| Reach into an uncertain source | Include several unique entries in one working. A preview shows the number of alternatives. Only a successful activation draws one from the campaign generator. Replaying it keeps the same result. |
| Keep a benefit available | Omit `uses` for ongoing availability. Omit `seconds` for no time limit. A timed form starts on successful completion. A delivery may finish exactly at expiry. |
| Confine a privilege to a place | Add `"local":true` inside `sustain`. The form remains at that site. Its clock runs while the bearer is away. |
| Let a reserve fade | With finite `uses`, `"decay":60` loses one additional use each elapsed minute. Repeated actions never restart the interval. The learned application survives depletion. |
| Release a form | Put `"release":"wheel"` alongside `foundation` and `proven` on another working. Successful release ends that slot alone. |
| Require a stance for a technique | Put `"when":{"active":[{"slot":"wheel","form":"stone"}]}` on a response. The condition must cover the entire action. It spends no charges by itself. |
| Spend a limited use | Put `"draw":[{"slot":"wheel","form":"stone","units":2}]` alongside `foundation` and `proven` on the actual target. This protects direct attempts as well. A finite source defaults to one use. Omit `units` for ongoing forms. |

A draw may name several different slots. Every required form must still be available through delivery, including passive losses, before any of them can pay. A rejected order spends nothing. A committed miss still uses the charges. Resolve the selected action once. Movement uses the body's actual travel time, a guard has its normal window and a strike gives an eligible opponent their normal reaction. A restricted working cannot become an unrestricted movement or combat template.

An accepted guest can draw through the original `share` grant at the registered site. The offered proofs must cover the working that opened the form. A visitor can spend the same finite reserve as the owner or use a continuing privilege, such as tower mana. They cannot switch or release the owner's form. Withdrawal stops further use. Succession carries the existing legacy rules and leaves temporary active selections behind.

### Spending and replenishing a finite reserve

A raindrop held in the air can be hurled at an enemy or caught in a basin. The same drop cannot pay for both. Add `"refillable":true` to a finite `sustain` when that particular form should remain available to refill even after it runs dry. An empty reserve appears separately from active forms. It cannot power a technique until it has at least one use again.

The following `context.manifestation` assumes that the bearer has already established both selections. The GM decides whether they can exchange power and registers the opportunity. The bearer chooses whether to attempt it.

```json
{
  "foundation":"personal-1234567890abcdef1234567890abcdef",
  "proven":["fall"],
  "draw":[{"slot":"sky","form":"rain","units":2}],
  "refill":{"slot":"well","form":"water"}
}
```

The destination must have room at delivery. Each use spent restores one use on success. A committed failure spends the inputs. The check rejects a self-transfer, overflow, indefinite source, equipment call, visitor grant or expired destination before charging. Only the bearer can move uses within the same art. This does not convert a character’s mana, vitality, Soul or other native resource. Refilling preserves the original expiry and decay schedule. Time spent empty creates no debt. A released or replaced selection must be established anew.

### Eight decisions in play

These scenes illustrate GM choices. The mechanics below are available across the eight disciplines. The examples grant no automatic effects and impose no limits on appearance.

| Example | A decision the GM can resolve | Where another mechanic is needed |
| --- | --- | --- |
| Martial · Ren’s Dharma wheel | The six hands are busy. Does Ren embody one understood point for its particular response, or pay the strain of a combined release? Check each required proof and active point. | Give each point its actual effect and countereffect. Describing six hands grants no additional turns. |
| Dimensional · Heavenly Arsenal | A portal has just returned the last weapon. Call again at random, choose a known weapon if that control was earned, or [give up the arsenal](#permanent-equipment-fusion) to keep three treasures as one. | Generating a realm’s entire stock and resolving a mass barrage need their own sources and delivery. |
| Arcane · Mage’s Tower | A visitor can [contribute a formula, copy it or steal the original](#sharing-knowledge-through-a-manifestation). A spell tied to the volume ends if it leaves. [Destruction resets the art](#making-a-manifestation-physical). | [Compare distinct fragments](#studying-a-fragment-or-comparing-works) to recover a clue. Casting still needs the practitioner’s own native ability. |
| Runic · Fafnir’s Legacy | A keeper accepts a bearer, then withdraws its help before a final inscription. End [the dependent working](#working-with-a-willing-partner) and keep earned understanding. Use refinement-only inheritance for the next bearer. | The keeper’s return as a new creature and the judgement of several predecessors require more than transferring an application. |
| Soul · Spectrum of Life | Two voices draw from separate stores of feeling. Spend both to shape an object or move their finite uses into an existing reserve. A stronger reflection can escape during the very step it helped the original take. | Actual emotion, erosion of identity and changes to another mind need their own consequences. |
| Living Transmutation · World Genome | A willing partner can withdraw a linked trait. Let a practised base response remain when its stronger version fades. A death can transmit the declared backlash to surviving links. | Which beast traits can cross species, consumption, and the bearer’s biological limits come from the living participants. |
| Spirit Covenant · Spiritual Insignia | Spend a captive source’s remaining uses on one action or replenish an already opened reserve where the fiction supports it. Honour the spirit’s independent choices outside the scope of actual control. | Barring a rival covenant, draining the spirit’s own resources and burning lifespan require effects on those actual records. |
| Divine Mysticism · Embody Samsara | A failed channel can cost bodily control. Practise a particular response until it becomes safe, or switch to another earned form. | Determine karmic consequences and divine access independently. Existing patron-bound rites still need their native authority. |

### Calling and returning equipment

A keeper strikes a bell and one of two heirlooms appears. The mail might save her from a spear. The mace leaves her exposed. If she learns to choose, the same two heirlooms can answer separate calls. Her next visitor cannot buy either from her pack while the bell holds them.

Use the existing one-attempt workings. The keeper must own each individual object, have the art and have demonstrated the named application. For example, these are four separate `context.manifestation` values. Substitute actual foundation, response and item identifiers. The surrounding tasks set their own known requirements, duration, difficulty and mana or stamina costs.

```json
[
  {"foundation":"personal-1234567890abcdef1234567890abcdef","proven":["echo"],"store":"mail"},
  {"foundation":"personal-1234567890abcdef1234567890abcdef","proven":["echo"],"store":"mace"},
  {
    "foundation":"personal-1234567890abcdef1234567890abcdef","proven":["echo"],
    "sustain":{
      "slot":"bell","seconds":30,
      "forms":[
        {"id":"shell","name":"The hollow bell","item":"mail"},
        {"id":"striker","name":"The bell's tongue","item":"mace"}
      ]
    }
  },
  {"foundation":"personal-1234567890abcdef1234567890abcdef","proven":["echo"],"reclaim":"mail"}
]
```

1. **Store.** A successful deposit removes one sound, unequipped weapon or armour piece from ordinary stock. Use a single crafted object or an individually tracked durable item. An inscribed Runic host keeps its existing custody. The reserve cannot supply a trade, recipe, loan to a visitor or second deposit.
2. **Call.** Give an equipment form a positive duration. Every possible item must be available and usable before commitment. Each needs a free physical slot or the one being replaced by this selection. A single entry gives a deliberate choice. Several give one campaign draw on success. A response can require the selected form in the usual way.
3. **Use.** A called item counts towards carried weight. Existing damage channels, wear, activation costs, knowledge and cooldowns apply. A strike may finish exactly at expiry. Armour can absorb an impact arriving at that instant. An earlier disarm or break can interrupt preparation. A simultaneous reply cannot undo a committed contact.
4. **Return.** The object returns to the reserve on expiry, release, a switch, exhaustion, disarm, breakage or departure from a local call. To end the example call early use `"release":"bell"`. Once the object is back, `reclaim` restores it to ordinary stock with its actual condition. Broken equipment needs repair before another call.
5. **Lose access.** Permanent replacement, surrender of an art, succession, usurpation or the end of the bearer’s life releases the whole reserve to the original bearer’s inventory. Possessions can then follow ordinary estate or trade rules. Inheriting the art alone conveys no equipment.

The same operations work across all eight disciplines. The GM can describe any number of portals or appearances. A call that delivers an actual item needs an existing object. It cannot create an artefact, merge its properties or grant extra attacks through narration.

### Permanent equipment fusion

For a voluntary exchange, give a one-attempt working this kind of `context.manifestation`. Name all the objects and the entire art that will be lost before committing. The example assumes that the bearer has already demonstrated `open`, discovered the True form and stored the three identified weapons.

```json
{
  "foundation":"personal-1234567890abcdef1234567890abcdef",
  "proven":["open"],
  "stage":"true",
  "forge":{
    "name":"Winter Thunder",
    "items":["crafted-82","maul","rod"],
    "surrender":true
  }
}
```

The GM can require a different milestone or number of objects. Use at least two distinct weapons or at least two distinct armour pieces in the same reserve. Each must be sound, returned and individually tracked. A bound aspect, refinement-only legacy, existing fusion or Runic host cannot fund this exchange.

On a failed check the bearer pays the attempted working and keeps the art and objects. On success the named components leave circulation, the art closes permanently, dependants are released and unused possessions return. The result enters ordinary stock once. It can be equipped, used, damaged and traded. No portal or continuing expenditure is required to keep it.

- Matching channel and discipline ratings combine. A magical implement and a kinetic hammer can serve different attacks through one object. A strike uses its own compatible delivery and the existing precision and native output limits.
- Matching activated effects require their instructions and total mana. A live cooldown carries through fusion. Techniques of the same delivery share the longest applicable cooldown.
- Effective ratings and remaining durability at the exchange set the new starting condition. One impact wears the combined object. Repairs cannot recover damage already present in the inputs. Equipment fusion conveys the supported equipment effects, without copying a spirit, inscription or independent native technique.

### Making a manifestation physical

A mage can stake an entire library on a constructed tower. Give the bearer a working with `"anchor":{"item":"crafted-105","backlash":5}` alongside the foundation and proofs. The named facility must belong to the bearer, be standing at the site and have real durability. The backlash amount is an optional example. There can be one current anchor per art.

While anchored, a registered `supplyMana` benefit works at that location alone. Other spell requirements still apply. Authorised guests keep their own knowledge. Public access to a building and an invitation into the art are separate permissions.

When the building loses its last integrity or its world ceases to exist, resolve the following consequences once, regardless of who caused the damage.

1. Release dependent forms, close old offers and invitations, and return stored possessions. A bound being becomes independent.
2. Remove later applications, demonstrations, mastery, maturity, the developed appearance and active selections. Keep the original identity and starting possibilities. Native progression, separate manuscripts and personal memories remain with their owners.
3. Apply any declared HP backlash to the living bearer. It can incapacitate. A visitor who caused the break sees their own action, without the owner’s private health record.

Repairing the structure restores its ordinary function. The bearer must demonstrate the art again, rebuild its progress, renew invitations and bind a sound facility through new actions.

### Sharing knowledge through a manifestation

A ferryman lends a tide almanac to a woman whose ink flows uphill. She can use it to animate a route across her map. A visitor uses a local chart to work out when the ford opens. A second visitor slips the almanac into his coat. The ink stops moving. The first visitor still knows when to cross.

Any of the eight personal disciplines can support this scene. The GM chooses the fiction, which works matter, and what they enable. Use an ordinary, crafted or previously copied manuscript with real passages. A work can contain a method, a diagram described in a passage, an observation or a collection of existing world facts. Ownership of the text never grants the author's achievements, native resources, skills, editing rights or authority to act for someone else.

#### Giving a visitor access

Use a separate [share offer and reply](#sharing-and-passing-on-a-manifestation) at the agreed place. The example below is the owner's `context.manifestationLink`. Substitute the actual foundation, demonstrated application and visitor.

```json
{
  "kind":"share", "to":"ferryman",
  "foundation":"personal-1234567890abcdef1234567890abcdef",
  "proven":["fall"], "archive":["contribute","consult","study","copy"]
}
```

Each invitation grants only the listed permissions. It grants no access to the bearer’s other powers. An ordinary invitation to use a power grants no archive rights. The recipient must accept before using any privilege. Withdrawal by either side closes access. An independent actor makes their own decision.

Register each opportunity as a one-use `attempt` with its own actor, site, required knowledge, difficulty, time, cost and optional stage gate. Here is a visitor's `context.manifestation` for a copy. The visitor's `grant` points to the accepted offer target. Omit `grant` for the bearer.

```json
{
  "foundation":"personal-1234567890abcdef1234567890abcdef",
  "proven":["fall"], "grant":"inviteFerryman",
  "archive":{"kind":"copy","item":"tideAlmanac","stationery":"paperAndInk"}
}
```

Include `stationery` only for `copy` and `pirate`. Leave `successFacts` empty except for consultation. A guest must have access to the application under which the work was contributed. Multiple manuscripts can coexist. Each item ID occupies one place in an art. Identical market stock can still have additional copies in circulation.

| Operation | What the action actually does |
| --- | --- |
| `contribute` | Moves one physical volume from the contributor's inventory into the art. The bearer gains access immediately. A contribution remains with the bearer when the contributor leaves. |
| `consult` | Uses the available work with the reader's own knowledge to reach a specific conclusion. Put the distinct, resolved finding in `successFacts`. A crossing time can be learned without learning the almanac. |
| `study` | Requires the selected text’s reading time, language and prerequisites. The reader keeps newly learned passages. Reading a claim gives no credit for independently proving it. |
| `copy` | Charges real stationery and writing time under the ordinary hand-copy rules. A committed failure spends the paper. Success creates a separately held transcript and leaves the source in place. |
| `take` | Moves the held volume into the authorised actor's stock. The bearer or a visitor with explicit removal rights may take it. |
| `steal` | Requires a separately registered opportunity for an admitted visitor with study, consultation or copying access and no removal right. Success transfers the volume. Failure leaves it in place. The owner cannot grant a theft permission. |
| `pirate` | Makes a prohibited transcript through a registered opportunity for a visitor with consultation or study access. Uses the same paper, time and reading rules as a permitted copy. The source stays in place. |

For example, a text of three short passages needs three leaves and 900 seconds of copying. A bundle with capacity for two leaves makes that two bundles. Someone can trace unfamiliar writing. They must still satisfy the original comprehension requirements to read it. The transcript preserves the edition, sections and language. Reading it later uses the ordinary portable `read` action, including when the GM selects an independent NPC's decision to study their own copy.

#### Studying a fragment or comparing works

A visitor who works out when a ford opens can record the discovery through [Free Creation](#free-creation-in-play), spend their own paper and contribute the resulting manuscript. The bearer can consult it without learning the visitor’s other observations.

The GM can limit a share to particular physical works. For instance, add `"works":["tideAlmanac","pilotNotes"]` beside `archive` on the share offer. The invitation names the permitted titles. A copy of a named work needs its own permission. Omitting `works` preserves the ordinary invitation covering the offered applications. A visitor can use only a registered action. The grant alone makes no new action and reveals no passages.

These are alternatives for the `archive` field on separate workings.

```json
[
  {"kind":"study","item":"pilotNotes","passages":[2]},
  {"kind":"copy","item":"pilotNotes","passages":[1,3],"stationery":"paperAndInk"},
  {"kind":"consult","item":"tideAlmanac","compare":["pilotNotes"]},
  {"kind":"pirate","item":"pilotNotes","passages":[3],"stationery":"paperAndInk"}
]
```

- Count passages from one, in increasing order. Use the numbering of the volume in hand. Omitting the list means the whole work. Set the task duration to at least the selected share of the edition’s reading time, rounded up by the proportion of written leaves. Copying instead uses the selected leaves’ writing time and stationery.
- A transcript of an extract contains only those passages. Copying it again preserves the same limits. The text keeps the edition’s language and prerequisites. Section headings from the original and the assessment of the full work stay private. A GM can find an independent reader’s eligible carried works in their local options.
- A comparison uses the original `item` and each work in `compare`. All must be held and understood, with one invitation covering them all for a guest. Allow at least their combined reading time. Two copies of one edition cannot supply two sources. The conclusion in `successFacts` must be distinct from every source passage. The GM decides which evidence supports the deduction. A decoded instruction still needs its own native practice and authorisation.
- A sustained form may name several works with `"reference":["tideAlmanac","pilotNotes"]`. Removing either ends the form. A separate tide clock that depends only on the almanac keeps running when the notes leave.

#### What disappears when a work leaves

An effect may rely on the physical presence of a particular work. For example, the following `sustain` belongs to the bearer and uses the same demonstrated application as the deposit.

```json
{
  "slot":"tide", "reference":"tideAlmanac", "uses":2,
  "forms":[{"id":"map","name":"Ink tide"}]
}
```

The bearer must be able to understand the text. Activating this form does not teach the passages. Removing that volume ends the dependent form, even if the bearer remembers every word. It leaves independent forms, completed discoveries and separate copies alone. Returning the book makes a new activation possible. If only the information is needed, use ordinary knowledge requirements after study.

When the art has a physical anchor, visitors and physical transactions require that site. The bearer can still consult or study the inner collection elsewhere. Destruction, surrender, succession or death releases held volumes to the original bearer's stock. Existing copies remain wherever they were. A witness sees only consequences available to them.

#### Restricted copying and restitution

Check every accepted invitation for this visitor, work, application and site. A visitor who can remove the volume cannot commit `steal` through a narrower invitation. Permission to copy similarly rules out `pirate`. Revoked rights no longer count.

Where local law applies, attach an ordinary `offense` with an investigative lead to a specific `steal` or `pirate` opportunity. Success opens an uninvestigated case. Only named living witnesses present at the site receive the lead immediately. Failed transcription still costs paper. The affected bearer can report the offence but cannot investigate or judge it.

A law with `restitutionRequired` or `restitutionOnly` can require the stolen volume back through `return-property`. The suspect and the bearer who granted access must meet at the site after adjudication. The actual item returns to the bearer’s inventory. A transcript cannot replace it. Reshelving it and restarting a lost effect are separate choices. A prohibited copy can carry its own penalty, but the original remains in the archive and cannot be ordered returned.

### Sharing and passing on a manifestation

A visitor can work in a mage’s tower without learning the mage’s spells. A successor can take up an inherited art before learning to practise it. Both use the same recorded decisions across the eight disciplines.

Use ordinary `gm-register` to place each decision at the site. Give it a separate one-use target with `progress: 0`, a known fact, an actor, a description, a difficulty, a cost, a duration and success facts. The following example assumes that the owner demonstrated `flame`, that both characters know the invitation fact, and that the GM has substituted the real foundation ID.

```json
{
  "targets": {
    "invite": {
      "location": "tower", "progress": 0,
      "context": {
        "actorId": "mage", "description": "Invite the glassworker to use the furnace",
        "dc": 1, "cost": 0, "seconds": 2, "uses": 1,
        "requiresKnowledge": ["fact-invitation"], "successFacts": [],
        "manifestationLink": {
          "kind": "share", "to": "glassworker",
          "foundation": "personal-1234567890abcdef1234567890abcdef", "proven": ["flame"]
        }
      }
    },
    "enter": {
      "location": "tower", "progress": 0,
      "context": {
        "actorId": "glassworker", "description": "Accept the furnace invitation",
        "dc": 1, "cost": 0, "seconds": 2, "uses": 1,
        "requiresKnowledge": ["fact-invitation"], "successFacts": [],
        "manifestationLink": {"kind": "accept", "offer": "invite"}
      }
    }
  }
}
```

Use the disclosed local `attempt` for each choice. Registration alone changes no rights. The recipient can `decline` a pending offer, and the owner can `withdraw` it. Each uses its own target with the original offer ID. Make both choices available when staging the scene. A successful decision ends the GM batch. The GM can play a present NPC’s decision in character. Routine goals cannot make this choice.

| Offer | When acceptance is possible | Consequence |
| --- | --- | --- |
| `share` | The named guest acts at the site while the source remains available. | Only the named applications can power registered tasks. The owner can withdraw access and the guest can `release` it. |
| `pass` | Both living characters are present for the offer and for acceptance. | Acceptance permanently transfers the art. Its former bearer keeps a record of past achievements. |
| `bequeath` | The named heir can answer only after the existing lifecycle records the owner’s death. | The same transfer occurs on acceptance. No automatic claim, estate settlement or award on death occurs. |

For the guest’s actual task, put `"grant": "invite"` inside the working’s `context.manifestation`. Keep the site, original foundation and recipient fixed. List only offered demonstrations. The guest uses their own resources, with any local supply applied to that task. Releasing, withdrawing, replacing or passing on the source closes guest access. A spent task remains spent.

For succession, `proven` specifies the required demonstrations and bounds any working tied to that offer. The inheritance carries the art’s name, appearance, principle, refinement rule and accumulated names of demonstrated applications. It excludes untried ideas, private action targets, personal mastery, reserves, ongoing effects and partner consent. Later bearers can add their own contributions. The next generation sees both earlier and recent work.

An heir can use a working explicitly bound to the accepted offer. To develop it as a personal technique, use the heir’s new `foundation` from `gameplay-progression` as `from` and the registered task as `develop.invoke`. Native practice still requires the heir’s own discipline. A timed opening follows the current bearer’s latest demonstration. A guest cannot claim the host’s working as a personal technique.

### A manifestation with a mind of its own

Give a speaking shadow, an inherited beast or an emotion given flesh an ordinary world actor. The GM establishes that actor’s personality, knowledge, motives, routine and capabilities through normal world registration. The bearer can be new or already part of the story. Use this link when the character and the power have separate agency. A visual apparition with no decisions of its own can simply be described.

For example, a reflection wants to rescue someone its maker has abandoned. The reflection knows how to catch a single drop of the maker’s suspended rain. Whether it uses that drop to open a floodgate, goes looking for help or refuses to act belongs to its own scene and goals.

Put the following fields inside the separate decision contexts described above, with real actors, demonstrations, costs and IDs. The owner makes the first choice. The GM plays the other character’s answer. Both must be present and able to act. Use the ordinary `decline` and `withdraw` choices for a pending offer.

```json
{
  "manifestationLink": {
    "kind": "embody",
    "foundation": "personal-1234567890abcdef1234567890abcdef",
    "to": "reflection",
    "proven": ["fall"],
    "contest": "soul",
    "reach": 4
  }
}
```

If that target is called `offerRain`, the reflection’s answer uses `{"kind":"accept","offer":"offerRain"}` inside its own `manifestationLink`. Neither a standing goal nor the original player can accept for the reflection. The decision preview shows the offered applications and any Soul contest and reach. Explain the risk of losing the art before the choice.

Both bearers keep their own foundations. The reflection sees only the shared application names. It can pursue a registered working bound to `grant: "offerRain"` on its own routine, or develop its own techniques with its own native capabilities and resources. Its own memories, controller, loyalties and unrelated powers remain intact. While linked, the reflection can refine its form. It must become independent before passing it on or evolving it. Each additional mind gets its own offer, decisions and history.

| Follow-up decision | Who may attempt it | Effect on success |
| --- | --- | --- |
| `suppress` | Original bearer with control | Suspends this form and its dependent workings. The NPC can still act independently. |
| `restore` | Original bearer | Reopens a suppressed form with its previous techniques and evidence. |
| `liberate` | Original bearer | Ends the tie permanently, even if suppressed. Both retain their own arts. |
| `usurp` | Stronger linked bearer within reach, under a Soul contest | Permanently removes the original bearer’s access to this art. The linked forms become independent. The original body and its decisions stay with their character. |

Each follow-up is a new actor-bound decision referencing the original offer. The registered site still matters. These actions confer no control over another actor’s dialogue or unrelated actions. Already paid effects keep their own expiry rules.

### Working with a willing partner

When an existing world actor can end an embodiment, put `"voluntary":true` on its `embody` offer. The partner’s acceptance is a separate decision. To depend on their participation, add `"support":"offerRain"` to the original bearer’s `context.manifestation`, using the real offer target. The offer must cover the same art and all required proofs. A grant to a guest is a different permission.

The partner can withdraw through its own `{"kind":"release","offer":"offerRain"}` decision. The bearer cannot make that decision for them. On withdrawal the partner becomes independent, the associated permission closes, and forms sustained by that support end. Independent selections remain available. Releasing a duet cannot take back a skill the other singer already learned. A suppression, escape or death that cuts off support also ends the dependent selection. A completed action that caused the separation remains paid and recorded.

**Contested control is optional.** Omit both `contest` and `reach` for an ordinary link. The Soul contest can be part of a design from any discipline when both bearers actually have awakened, refined Soul foundations. The engine compares each bearer’s current Soul circulation, capped by available Soul units and scaled by current spiritual condition. This is a sustained control comparison. It never creates a strike or spends an extra reserve.

A strict lead lets the original suppress the form. A tie lifts suppression and bars either side from taking control. A lead for the reflection lets it attempt usurpation or escape. Once it is stronger and beyond reach, the tie breaks permanently. A change of location puts the pair beyond reach. Within a site, use measured combat distance when both positions are known. At exactly the limit, contact still holds. Damage, recovery and travel use the same history, so returning later cannot undo a break.

Passing on, replacing or losing the source art releases linked forms. A recorded death ends the tie. A survivor keeps their own learned applications. No role, living body, pact or soul is duplicated.

### Death backlash between linked beings

Where the bond carries that danger, give an `embody` offer or `summon` decision a positive whole-number `backlash` inside `context.manifestationLink`. For example, `"backlash":7` exposes that participant to seven HP of harm and puts the source at risk if that participant dies. The risk appears before commitment and stays visible on the bond. An existing participant still has to accept the link. Omission leaves that link outside the shared risk.

A recorded death triggers the consequence once, before the ties end. The group consists of the source and the currently bound participants with that risk on the same art. Each surviving participant takes its own agreed amount. The source takes the largest amount attached to any participant lost in that event, even if several die together. If the source dies, the remaining participants take their own amounts.

A dismissed being is absent. An independent one has left the group. Suppression alone keeps the connection. Distance matters if it actually breaks the tie. Losing control, transferring an art or falling unconscious cannot trigger a death. This damage can incapacitate a survivor at zero HP. It cannot by itself kill them and set off another wave. Describe only the consequences each character can know.

### Calling a body into the world

Use `embody` for a being who already exists. Use `summon` when the release itself creates a new world actor. Both draw on a demonstrated personal art. A visible figure that never acts independently can stay in the narration.

For example, a bell rings and a small bronze animal steps out of the sound. It has its own curiosity and can learn through practice. The following field belongs inside the summoner’s ordinary one-use decision context. Substitute the real foundation, application and practice target. The context must name the site, the facts the body should know, the actor, timing, difficulty and cost as above.

```json
{
  "manifestationLink": {
    "kind": "summon",
    "foundation": "personal-1234567890abcdef1234567890abcdef",
    "proven": ["echo"],
    "to": "ember",
    "body": {
      "name": "Ember",
      "attribute": 35,
      "proficiency": 2,
      "mana": 24,
      "interval": 60,
      "personality": {
        "ambition": 60, "diligence": 70, "caution": 20,
        "compassion": 45, "sociability": 50
      },
      "goals": [
        {"id":"learn","intent":"practice","targetId":"stone","motive":"growth",
         "priority":80,"repeat":true,"done":false}
      ]
    }
  }
}
```

The GM defines the body. Use an unused actor ID. Its starting mana comes out of the invocation’s mana cost, at least 24 in this example. Give the summoning task only the knowledge prerequisites the new actor may inherit. An empty goal list is valid. Goals refer to existing targets. A successful invocation creates one living NPC with independent health, a lifecycle, personality, routine and the offered applications. It starts with ordinary physical capabilities. Its native training, agreements and personal memory belong to that actor. A failed invocation pays the attempt’s cost and creates nobody. A new attempt can reuse the unclaimed name.

If the summoning target was `callEmber`, use `{"kind":"dismiss","offer":"callEmber"}` and `{"kind":"recall","offer":"callEmber"}` on separate decisions by the original bearer. Both take place at the summoning site. Dismissal needs the living body there, outside a physical hold, recovery or judicial custody. A disputed link also requires the original’s superior Soul output. Dismissal takes that body out of the scene and its routine. Recall restores the same character at the same site. Costs, wounds, personal knowledge and memories persist. A permanent release while dismissed returns the independent body to that site.

### Losing control of a movement

An optional `"bodily": true` on the original `summon` or `embody` terms exposes the risk of involuntary movement. Explain the risk before the bearer commits. Without that term, none of the following movements can be attached to the link.

For instance, a practitioner allows a second will to guide their hands and feet while crossing a shrine. A misstep can carry them across a ward. Register the actual route first. The route is an ordinary `combat.kind` of `reposition` for the original body, with `movement` required, no attached reward or technique, and a known starting point. Both actors must be able to participate. They must know the route when one is compelling the other. The decision duration must cover the planned movement. The local preview names the trigger and endpoint and quotes the body’s own costs to its owner.

| Decision | Actor | Outcome |
| --- | --- | --- |
| `{"kind":"channel","offer":"callEmber","route":"stepAcross"}` | Original bearer | Resolve the ordinary task once. Success keeps control. A failed check takes the step. |
| `{"kind":"compel","offer":"callEmber","route":"stepAcross"}` | Linked NPC | Requires the optional Soul contest, a strict lead and contact within reach. Success forces that step. |

The decision consumes its normal time and cost. Movement uses the body’s real reserves and the ordinary physical route, including any intervening threshold. A blocked or unaffordable movement cannot be proposed. A successful channel leaves the route unused. The action and movement share one receipt, so replay never repeats either. This is a single movement. No one receives the character’s controller, thoughts, speech, consent, unrelated abilities or a subsequent turn.

### Temporary possession in combat

One manifestation might seize a guard's hands long enough to raise them against a blow. Another might keep its bearer fighting while they plead with their opponent to run. The player chooses what they say. Let the bearer see the terms before they risk control. Use a single movement when the consequence is one step.

For a sustained risk, add the following fields to a `summon` or `embody` offer. The names here refer to existing local targets belonging to the original bearer. The duration belongs to this particular offer.

```json
{
  "bodily": true,
  "possession": {
    "seconds": 60,
    "actions": ["brace", "strikeAtGate", "stepBack"]
  }
}
```

The preview identifies the allowed actions, their durations and the opponent or destination where applicable. Use a plain guard, a physical reposition or a repeatable unarmed kinetic strike requiring movement and grip against a specific known third party. A strike cannot carry a fatal flag. Rewards, attached native abilities, weapons and counterattacks fall outside these terms. Each participant needs the relevant knowledge. Register the actual decisions as separate one-use tasks with their normal requirements, cost and difficulty.

| Decision on the offer named `callEmber` | Who attempts it | Effect |
| --- | --- | --- |
| `{"kind":"channel","offer":"callEmber","takeover":true}` | Original bearer | One failed check starts control. Success leaves the bearer in control. The check includes no attack. |
| `{"kind":"possess","offer":"callEmber"}` | Linked NPC | A successful challenge starts control. Requires an agreed Soul contest and strictly higher current output within reach. |
| `{"kind":"resist","offer":"callEmber"}` | Original bearer | Success ends possession. A physical grapple remains in force. |
| `{"kind":"relinquish","offer":"callEmber"}` | Linked NPC | Success releases the bearer. |

A voluntary channel can carry this risk in any discipline. If the offer includes a Soul contest, both triggers require the linked actor to be stronger. Describe the struggle and its stakes in the terms of that person's power.

During control, `inspectLocalActions` for the linked NPC under the GM principal returns feasible `possessed-action` choices. Submit an `attempt` from that NPC with the selected target and `inputs: {"possession":"callEmber"}`. Each order needs a fresh request at the current revision. The bearer pays the normal physical and mana costs. The ordinary combat engine checks range, injuries, guard, recovery and opportunities to interrupt. The order has to fit the remaining time. Time spent elsewhere counts too.

The bearer can speak, wait or attempt the registered resistance. Neither actor transfers identity, private knowledge, consent or other permissions. Control expires on the shared clock and ends early if either participant becomes unavailable, the link breaks, they separate or a contested lead disappears. A release cannot be undone by replaying an old command.

### Existing native designs

These more specialised actions are available when the character's idea needs them. The list describes available mechanics and their prerequisites. It places no restriction on what a manifestation can be.

| Discipline | Existing native actions | What has to be earned or supplied |
| --- | --- | --- |
| Martial | `manifest-body`, `manifest-blade`, `evolve-body` and `develop-blade-application` | A personal technique has to be practised and proven. A guard must actually have absorbed a hit before it can develop a stride response. Blade applications require a mature foundation and a demonstrated Intent strike |
| Runic | `inscribe-personal-threshold` and `arm-personal-formation` | A proven personal inscription, a demonstrated application, charge and integrity. A threshold is drawn at the user's real position. A regional defence also needs a known region and a functioning linked donor |
| Spirit Covenant | `propose-guardian` | The fulfilled, extended pact, its cooperative or projected capability, the spirit's own decision and both participants' contributions |
| Divine Mysticism | `petition-manifestation` | A compatible vessel and known shrine. The patron decides on a specific form. A bridge requires a real crossing using its parent and an eligible known route |
| Arcane | The existing personal Projection, Release, Domain and World designs, including their native evolutions | The relevant formula, structures, prior demonstrations and mana |
| Soul | `manifest-soul-chorus` and `develop-soul-chorus` | A live local Soul domain to form a chorus. Real contacts before developing a named focus or dispersion application. A directional relay also requires a successful transmission |
| Soul | `manifest-soul-vessel` | A demonstrated personal method as `subject`, the right active presence and anchor, Soul Units and Essence |
| Dimensional | `manifest-spatial-mark`, `develop-spatial-mark` and `shape-pocket-aperture` | An attuned local anchor and actual position for a mark. A real exchange before developing it. A proven personal Fold and the appropriate boundary for a pocket |
| Living Transmutation | `grow-renewal-form`, `activate-metamorphosis` and `develop-personal-form` | Compatible integrated organs, sufficient substrate and native reserves. A spare organ must have actually worked before a related application can be developed |

For example, a practitioner with an active Soul domain can propose this design.

```json
{
  "kind": "manifest-soul-chorus",
  "expression": {
    "id": "winter-bells",
    "name": "Winter Bells",
    "appearance": "Frost traces the shape of a bell in the air."
  }
}
```

The actor owns the chorus. A successful formation starts with no links and ends with its domain. After travel, use `gameplay-progression` to rebuild earned presences and raise the learned chorus locally. An aware opponent can interrupt that preparation. The first design and any new transformation trials still require a quiet interval.

### Developing an earned form

The training scene and `gameplay-progression` expose the acting character's `manifestations` when present. Each entry gives the discipline, a `foundation` reference, the personal design and native evidence. A witnessed organ, a struck target and an exchange of positions are different events. They do not contribute to a shared level. A record can outlast its active effect.

To develop Winter Bells after a real contact, send this design with `discipline` set to `soul`.

```json
{
  "kind": "develop-soul-chorus",
  "from": { "form": "chorus", "id": "winter-bells" },
  "expression": { "id": "last-note", "name": "The Last Note", "mode": "focus" }
}
```

Copy the chosen entry's `foundation` into `from`. The preview fills in the native fields and returns the complete action inputs. Submit only the returned action through the ordinary turn. The following examples describe the new information the character chooses.

| Foundation | Action | Fields in `expression` |
| --- | --- | --- |
| Martial body | `evolve-body` | A new `name` and `appearance`. The demonstrated guard can turn force into a stride |
| Martial blade | `develop-blade-application` | `name`, `application` and optional `appearance` |
| Arcane projection | `develop-projection` | Use an empty object and supply the other formula as `subject` |
| Arcane release, domain or world | `develop-application` or `mature-manifestation` | Supply the formula as `subject` and an empty expression for an application, or a native `focus` for maturation |
| Soul vessel | `manifest-soul-vessel` | An empty object renews the design. Setting `mode` to `embodied` requires restoration evidence and embodiment access |
| Dimensional mark or aperture | `develop-spatial-mark` or `shape-pocket-aperture` | A mark application needs `id`, `name` and a `mode` of distance, stability or approach. An aperture retains its Fold. Select mobile with a local `anchor` or interior with the requisite prior transfers |
| Genesis anatomy | `develop-personal-form` or `activate-metamorphosis` | An application names its witnessed `organ`, `mode`, `id` and `name`. An evolved form needs its own `id`, `name`, `appearance` and `organs`. An empty expression attempts to form the existing anatomy again |
| Runic inscription | `inscribe-personal-threshold` or `arm-personal-formation` | A threshold takes `amount` and the first `appearance`. An experienced threshold can add a `direction` or `relay`. A formation takes the local region's `fact`, the demonstrated `application` and minimum pressure as `amount` |
| Sacred passage | `petition-manifestation` | A new `name`, `appearance` and `route` propose a bridge derived from the witnessed passage. An empty expression petitions again for the original design |
| Pact guardian | `propose-guardian` | An empty expression proposes the same design. Changing to projection or requesting an enduring guardian requires the relevant native capability and fresh assent |

### Choices earned through use

The owner of Winter Bells has linked three opponents in the order Ash, Briar, Corin. They can now develop a relay if an echo has already reached another soul. With a forward relay, striking Briar sends the echo to Corin. A reverse relay sends it to Ash. If the chosen recipient leaves reach, the original strike keeps the pressure. The chorus cannot silently choose a replacement.

| Discipline and action | Choice in `expression` | Effect in play |
| --- | --- | --- |
| Soul · `develop-soul-chorus` | Give an application its own `id`, `name`, `mode: "relay"` and `direction` of `forward` or `reverse` | Select the learned application on a domain strike. Up to half the pressure follows one adjacent link, wrapping around the contact order. |
| Martial · `evolve-body` | Add `minimumAbsorption` to the new guard's name and appearance | Set a positive threshold up to the extra force the parent guard absorbed in a single hit. Lighter blows leave the guard up. A qualifying hit spends a remaining deployment to turn defence into a stride. |
| Arcane · `guide-release-outlet` | Set `turn` to `left` or `right` on a Relay Release | Rotate the entire array a quarter turn around its original centre. Every outlet must be witnessed, intact and within control range. Moving each costs mana. Formula assignments and expiry stay fixed. |
| Dimensional · `develop-spatial-mark` | Supply `id`, `name`, `mode: "approach"` and an integer `percent` from 1 to 99 | The traveller stops partway along the line. Both landing and mark must be clear. The landing must be exact. The mark takes the original position and the full link determines cost. |
| Living Transmutation · `grow-renewal-form` or `activate-metamorphosis` | Set `reserve` to `critical` when forming a proven ablative carapace | A plate that has already proved itself can be held for a substantial kinetic hit that would reduce health to zero. The same plate can still break without saving its wearer. The choice lasts for this deployment. |
| Runic · `inscribe-personal-threshold` | Set `mode` to `return` and `amount` to 2 after a previous crossing | Prepay both contacts. Let the first traveller pass, then stop only that traveller crossing back. The owner can see a return is pending. The seal keeps the identity private. |
| Spirit Covenant · `propose-guardian` | Set `protect` to `spirit` on a cooperative design. With `from`, choose `practitioner` to switch back | The local guardian intercepts hits against one agreed bearer. The spirit must assent to the new design. An existing ward keeps its original bearer until it ends. |
| Divine Mysticism · `petition-manifestation` | Add `traveller` to a bridge petition with a witnessed parent, specifying a previous beneficiary of the petitioner's intercession | The patron grants the named passage. The beneficiary must know the route and choose to cross while both are present. It spends the petitioner's use, leaves them behind and preserves the obstacle. |

The training scene offers valid Relay turns and carapace choices directly. Each action still goes through its discipline's ordinary preview and resolution. Existing forms retain their previous behaviour when these optional choices are omitted.

### Shared decisions

For a first guardian proposal, supply the pact as `subject` and give the expression a `name`, `appearance`, `mode` of cooperative or projection, and `channel` of kinetic, magical or spiritual. An eligible inheritance permits `enduring` set to true. The initial action pays for a request. The spirit may act on `authorizationId` or `declineId` using `cultivate-covenant`. A refusal closes just that proposal. After a grant the practitioner must still use `attempt` on the exact `applicationId`.

For a first sacred form, supply the shrine as `subject` and give the expression a `name`, `appearance` and `capability` of `swim-current`, `climb-rock` or `radiance`. Radiance also takes a magical or spiritual `channel`. The patron may use `answerId` or `declineId`. Once approved, the practitioner can form the exact `missionId` with sacred charge. All three actions use `cultivate-mysticism`.

Neither the initial quote nor a successful proposal funds a later action. A fresh revision, a valid participant and the appropriate native resources are required at each step. Godhood remains a separate divine system. Ascension does not supply a second personal manifestation.

## C-01 living actor and developmental actions

- Optional living actors retain shared HP, structural injuries, lineage and grouped potential without migrating legacy saves.
- The provisional `guided-practice-v1` law records earned competence, optionally bounds rewards per actor and target, and gates advanced practice on demonstrated capabilities and expressed constitutions.
- Trusted `nativeChallenge` targets define `demonstrate` and `awaken` actions, discipline-specific prerequisites, costs, time and difficulty. CP alone does not grant a demonstrated capability; awakening requires applicable evidence and a dormant compatible constitution.
- Evidence, competence and observed awakening are persistent and visible only to the authorised actor controller; hidden potential and undiscovered traits remain private. The same transaction handles RNG, resources, chronology and replay.
- Certain challenges do not roll; infeasible actions do not commit. No speculative resolution during cloud reconciliation when the request is absent.

This is an executable developmental foundation, not final native power-system balancing. Target requirements and aptitude coefficients are provisional; inheritance generation, distinct native discipline laws, injury treatment, independent NPC agency and full advancement remain open. No existing campaign was migrated and no requirements were closed.

Local suite: 53 passing tests, including 10 new development trajectory tests.

## Shared physical health

Trusted targets may declare physical function requirements and distinct success/failure damage or injury consequences. Injury function blocks are local to the actor and remain after HP recovery. Finite-use rest and treatment targets resolve through the existing action transaction, with separate HP and injury effects, explicit costs and elapsed time. Zero HP means incapacitated in this candidate, not a final death rule. Treatment of another actor requires the same controller and location; independent NPC consent and medical qualifications remain future work. Target-configured effects are provisional; no general combat or healing balance has been frozen.

Local suite: 63 passing tests (10 new physical-health tests).

## Independent NPC decisions and interaction

Optional private `actor.agency` records hold personality, directional relationships, goals, remembered events, knowledge-sharing boundaries and treatment preferences. A distinct trusted controller issues `npc-turn` with the NPC's own ID as target; the NPC ranks its configured goals and chooses a feasible action through the same planner used by player actions. The caller cannot prescribe the NPC's action. Goals may require known facts, and completed one-shot goals are persisted. The engine serializes these turns with normal action costs and chronology; no hidden background time or second simulation is introduced.

`interact` resolves trusted greeting and knowledge-request targets using the recipient's own personality, relationship and actual knowledge. The result exposes only observable responses. `request-care` produces an independent, remembered acceptance or refusal; accepted consent is limited to the named provider and care target, expires on the shared clock and is consumed on treatment. Refusal does not change health or spend supplies. Legacy co-controlled care remains supported; involuntary/emergency care and patient-initiated requests to player characters are not implemented. Medical qualifications, dynamic goal generation, movement and a world-wide scheduler are future work. The score ranges, weights and relationship changes are provisional, not final social balance.

Local suite: 76 passing tests (13 new NPC agency tests).

## World routines, travel and emerging opportunities

Trusted `travel` targets define directed routes with time, resource, knowledge and physical-function requirements. Characters move through the same transaction as other actions. NPCs can travel toward feasible remote goals using known routes; arrival alone does not complete a goal. Social targets follow the NPC's actual location. Optional `opportunity` targets expose finite, timed opportunities to characters who know the relevant fact; NPCs dynamically consider these alongside established goals, and successful use consumes availability globally. Failed attempts do not consume it. NPCs can request independent treatment consent as preparation for a care goal.

Optional routine intervals and per-goal cooldowns use the shared clock. The trusted `nextNpcTurn` query (gateway `next-npc`, bridge `schedule`) proposes the earliest due feasible owned NPC request, without mutating state or advancing time. The caller submits that revision-bound request through the normal transaction. This is a sequential scheduling foundation, not an always-running or concurrent world simulation. Routes are evaluated leg by leg; total journey affordability and future conditions are not guaranteed. Existing campaigns need no migration. Fixed fixture values are provisional.

Local suite: 90 passing tests (14 new world routine and gateway tests). Fixed a pre-existing intermittent `flock` contention error by reserving a distinct exit code for lock conflicts.

## Professions and paid work

Career points are retired for all professions. Old snapshots, offers and receipts can keep those fields. Leave them in place when reading an existing save. Never convert them to mastery, qualifications, reputation or money. Native demonstration requirements continue to use their own laws.

**Read the record.** The occupational description uses the strongest demonstrated skill and names it in the record. Equal mastery keeps the earlier skill. A learner can begin a second specialism without losing standing in the first. A learned skill starts at Beginner. A career with no learned skill carries no competence. Use the person's established form of address in dialogue. A professional description grants no job, institutional title, credential, consent or technique.

**Judge the particular task.** A smith can be an expert at ironwork, a beginner at working horn and a stranger to the local guild. Check the requested work against the skills it uses. Use `minimumMastery` for competence, `requiresKnowledge` for an actual source, `specialisation` for a method, and `requiresQualifications` for a credential the employer or service really requires. A restricted medical procedure keeps its credential and consent checks. Passing an examination can earn a licence. The fee, time and effort of an attempted examination are real even on failure. Employers pay successful work from actual funds.

**Teach through play.** The same mastery rules cover work, apprenticeship and Free Creation. An accessible method can come from a teacher, a manual, research or a personal discovery. Preserve the source as knowledge. For a distinct practical ability, an `apprentice` or `work` target can teach one named `skill` on success. Use `development.skills` for skills actually exercised, `challenge` for the ceiling of this application, and `method` for a required known fact. Use the mentorship system when the teacher's personal participation matters. The learner's potential affects progress. Routine work can bank experience, a difficult near miss can teach, and crossing a degree requires a successful demonstration. Resolve the work once.

### Professional balance

A half-hour batch of pins and an hour sorting metal pay one and two copper respectively. For a worker with E metalwork potential and forging 21, each successful batch earns 40 skill XP and the hour earns 80. Both jobs can take the worker to 25. A more demanding job or lesson can take them further. A fresh junior vacancy can teach to Competent (30), which is also the standard for a fresh skilled vacancy. The two hourly rates are two and four copper. Institutional work, negotiated offers, supply costs, report fees and commissions keep their own terms.

**Experience.** Worlds with `economy.masteryCurve === 2` use actual resolved practice time. Each skill uses its own aptitude, current degree and challenge. Before challenge and teaching modifiers, grades F through SS earn 60, 80, 120, 180, 260, 360, 500 and 720 skill XP per hour of successful practice. A beginner needs 160 XP per mastery point, an apprentice 480. The challenge bonus reflects the difficulty actually practised up to the next degree. A course ending partway through a degree retains its appropriate bonus. A familiar task at its ceiling gives diminishing returns and cannot raise mastery above that ceiling. A successful demonstration is still needed to advance a degree. There is no minimum time in a profession.

The engine carries fractions below one XP under the relevant skill until they add up. A near miss within five points earns one third of the practice rate and cannot grant a new degree. Other misses, abandoned work and time spent waiting yield no practice. Only a mentor with stronger demonstrated mastery in the skill being taught adds an instruction bonus. Aptitude and teaching do not supply credentials. Previously banked XP and earned mastery retain their values. Compact campaigns without the full curve retain their original experience formula.

**Access and evidence.** Existing subjects such as bookkeeping, survey work, public relief and languages use shared potential groups on first practice if the profession omits an explicit mapping. New professions can map skills to their own groups through `talent`. Incidental market assistance grants no trade. In new fixed and generated worlds, the initial estimate for missing NPC mastery considers documented work, recorded aptitude, related skills and competing occupations. Existing mastery is preserved. An explicitly skilled player background starts at Competent on the full curve. Years of work alone grant neither an examination pass nor a licence.

**Guild teaching.** The original introductory courses for forging, enchantment, fieldcraft and monster lore now provide two hours of practice per seat. Alchemical preparation provides three. All five cost three mana at DC 6. Public academy preparation uses three-hour blocks at the same hourly mana cost so that older, shorter courses can still reach their entry standard. Regional examinations and the basic field licence use DC 8. Hazard work requires a field licence and Apprentice mastery in both subjects. Field and remedy alchemy examinations use DC 10 and 12. The engine recognises the original public offers in older campaigns. Authored alternatives, negotiated teaching, academy assessment and existing licences keep their terms.

These rates and standards are provisional. Assess a specific situation using actual access, tuition, materials, living expenses and other obligations. Never convert old points or replay historical actions to apply a change of rules.

### Specialised work across professions

Start with the work. A surveyor who has taken bearings can attempt a difficult survey. A specialist in precision surveying has a better chance of getting it right. If the client requires a licensed surveyor or a guild-recognised expert, check that condition separately. Keep an early lesson, a simple helper shift and an examination on their existing terms.

New worlds install the relevant fields for their professions, including those introduced by historical civilisations. The 24 skilled professions across the different eras support 36 standard fields. Market assistance remains ordinary unskilled work. The existing campaign registration accepts `standardFields(state.economy.professions)` from `professional-fields.mjs` as `professionExtensions`. Use this once when adopting the rules in an existing campaign. It skips missing skills and existing definitions. It awards no skills, titles or qualifications.

For an authored trade, this example allows a river pilot to attempt a crossing under several conditions. The example assumes an existing steering skill, shoal notes and a real ferry job in the same profession.

```json
{
  "pilotage": {
    "mastery": {"steering": 40},
    "precision": 2,
    "workmanship": 3,
    "generalist": {
      "mastery": {"steering": 20},
      "demonstrations": ["ferry"],
      "knowledge": ["fact-shoals"],
      "experiment": true
    }
  }
}
```

Place this entry under `specialisations`. Set `specialisation` on the job or creation to select the field. The planner checks the following routes in order. It charges the quoted cost once on a committed attempt, including a failed attempt.

| Route | Evidence for this crossing | Precision | Workmanship when creating | Extra effort |
| --- | --- | ---: | ---: | ---: |
| Specialist | Steering 40 | +2 | +3 | 0 |
| Experience | Steering 20 and a successful ferry job by this pilot | −1 | −1 | 0 |
| Knowledge | Steering 20 and the shoal notes | −2 | −2 | 1 MU |
| Experiment | Steering 20 and an offer permitting experimentation | −4 | −3 | 2 MU |

The generalist foundation always applies to the three alternatives. Omit an alternative to withhold it. A foundation alone accepts demonstrated skill. Each list requires every listed entry. The standard fields use the relevant working skill. A character relying on material knowledge for an independent personal pattern pays the knowledge cost. A trained or experienced maker can use the cheaper route. Workmanship affects created objects only. The workshop, resource and action owners resolve the full cost, stock, outcome and learning.

Use `recognition.specialisations` on a contract for a compulsory field. A protected professional technique can declare its own `specialisation` alongside its source and foundations. Those always require full specialist eligibility. Required skills, knowledge of the actual method, qualifications, expressed constitutions, consent and native powers remain binding. A generalist can attempt the outcome without acquiring a protected method. Only skills actually exercised receive practice. Existing authored fields with no alternative remain exclusive. NPCs use the same terms when choosing work, arranging instruction and recovering enough to complete a shift.

### Expanding a profession during play

A trusted `gm-register` batch can add a new profession with `skills` and `qualifications` arrays. For an established field, use `professionExtensions`. This example assumes smithing already contains forging and the setting has established the indicated ordinary resolved fact. The fact and the matching lesson or workshop can also be registered in the same batch.

```json
{
  "professionExtensions": {
    "smithing": {
      "skills": ["inlay"],
      "roles": {"inlay": "inlayer"},
      "talent": {"inlay": "metalwork"},
      "techniques": {
        "inlay": {
          "name": "Wire inlay",
          "source": "fact-wire-inlay",
          "foundations": {"forging": "Apprentice"}
        }
      },
      "specialisations": {
        "filigree": {
          "knowledge": ["fact-wire-inlay"],
          "mastery": {"forging": "Apprentice", "inlay": "Competent"},
          "precision": 1,
          "workmanship": 2
        }
      },
      "recognitions": {
        "filigree-master": {
          "title": "Master of filigree",
          "recognition": {"mastery": {"inlay": "Master"}, "specialisations": ["filigree"], "distinctions": 1}
        }
      }
    }
  }
}
```

Extensions are additive. Declare talent and role names with the new skills they describe. Existing subjects and methods cannot be overwritten. A new definition teaches nobody. A practitioner who already meets the evidence requirements can qualify for the corresponding recognition immediately. Skill mastery, qualifications, usable specialisations, reputation and independently certified works can be combined in each recognition. Evaluate each recognition independently, including older named requirements. A specific language still matters to reading a text.

For a design using the filigree technique, include both exercised skills in `creation.skills` and select `creation.specialisation`. Its precision and workmanship apply to that design. The ordinary creation rules retain materials, tools, contributors, approval for commissions and actual native requirements across the eight personal disciplines. This works for an individually developed method and for a school tradition. Other professions can use the same conditions on paid work or examinations. NPCs may seek known prerequisite lessons or certification for their own goals.

### Technique foundations and resource practice

For creation, unfinished biographies and off-screen study, use [Practitioners and earlier lives](#practitioners-and-earlier-lives).

**Focused GM read.** In `gm-turn.mjs brief`, name the known school, movement or resource in `selection.topics` or `exchange`. For a specific path, use a learning hint such as `{"actorId":"a","selection":{"learning":{"discipline":"arcane"},"trainingTarget":"study-wind"}}`. Substitute the actual local study ID. Omit `trainingTarget` on ordinary turns. It alone requests an exact study quote from the native planner. The brief returns the visible offer with its actual costs and eligible focus choices, a visible unmet foundation, or simply unavailable in `privateGM.training`. A quote has no effect on play.

The brief, full play context, recall and training scene use the same `learning.foundations` within the selected grounding or recall. Check ordinary practice and next stage, the named movement’s personal proof and contacts, mandatory requirements and optional help. If the brief marks a partial result, read the full play context before deciding. Compare personal quality with usable stability and flow. Check any demonstrated floor and reduced routine rate separately from the practice tally. An inactive path has no personal quality. Local Aether is a condition of the place. Never treat it as a held reserve, sighting, invitation, proof or automatic discovery.

A fighter encountering a foundation gap or reaching 150 practice can try harder variations with fixed difficulties of 26, 30, 34 and 38. Each adds a physical constraint and takes more time. The original exercises keep their difficulties. An independent pupil seeking practice skips automatic checks that can teach nothing. The extra variations grant no free practice and leave all upper thresholds intact.

Look up the practitioner's own record. Use `inspectProgression` or `nativeProgressionReport` for authorised study, `inspectMethod` for a known school, and the existing application and combat previews for use. A displayed requirement gives the current tier or percentage and the threshold. A missing mandatory foundation stops the action before payment or a roll. An available local study blocked only by foundations appears under `unmet`. Let the player try another route or train the missing capability. An NPC can choose corrective practice for a known school.

Keep a distinction between understanding the method, demonstrating it, and performing it under pressure. A student might read a wind-step manual immediately, need Apprentice Balance to demonstrate a turn, and benefit from Adept Footwork when taking the turn on a roof. The first two steps give no right to draw on a spirit or someone else's reserves.

**Authoring.** A fighting move or ordinary drill can carry `foundations`. A fighting move can also require earlier demonstrations in the same school through `requiresMoves`. The pupil must have personally proved each one. Amendments preserve compatible proofs and changes to a prerequisite follow its dependent moves. A physical drill takes ordinary skills. For resources and quality, specify the fighting move's existing `system`. An evasion without explicit requirements takes Balance 2 as optional support.

```json
{
  "requiresMoves": ["step"],
  "foundations": {
    "mandatory": {"skills": {"balance": 2}},
    "recommended": {"skills": {"footwork": 3}},
    "supporting": {"skills": {"observation": 2}}
  }
}
```

For an existing named native method use a separate, authenticated `gm-register` action. The key is the ID of one registered, non-secret target for that method. This example is the inputs object for a Martial technique. Use the actual local ID and choose only the phases that need custom requirements.

```json
{
  "techniqueRequirements": {
    "study-wind-step": {
      "prove": {
        "mandatory": {"skills": {"balance": 2}, "resources": {"circulation": 1}},
        "recommended": {"quality": {"purity": 70}}
      },
      "use": {
        "recommended": {"skills": {"footwork": 3}},
        "supporting": {"quality": {"density": 120}}
      }
    }
  }
}
```

One registration binds the underlying named subject across locations and teachers. Each specified phase replaces only its default foundation rows. Omitted phases retain their usual demands. Existing anatomy, stage, proof, materials, permissions, costs, injury and opposition checks always run. Anonymous applications get their normal difficulty and cannot be used to impose a gate on a whole discipline. Do not guess a phase for a manual that already requires a personal demonstration.

**Balance.** The three phases are `learn`, `prove` and `use`. A given skill or quality has one role per phase. Requirements accept tiers 1–10. Ordinary practice can meet any tier. A profession or speciality can support a requirement up to tier 5. Use the strongest applicable evidence once. The ordinary practice modifier stays capped at +5. A missed recommendation costs one point. Exceeding it by a tier or five percentage points adds one. Stability only penalises a shortfall. Meeting optional support adds one. The rolled ordinary skill does not earn a second positive bonus. A prerequisite sets a floor and offers no additional bonus. The combined change to a check is capped at −3 to +2. An unaffordable action remains unaffordable. Foundations add no extra die or reserve.

Basic native work can benefit from familiarity. More involved work draws on a relevant speciality and practical skill. Advanced techniques can also depend on density or purity. Demanding applications check stability and can benefit from potency in combat, throughput during ordinary delivery, recovery in sustained or restorative work, or affinity in a shared or sacred working. The native discipline determines how much of the local supply can be converted and released.

| Discipline | Available practice keys |
| --- | --- |
| Martial | circulation, control, purification, compression, reinforcement |
| Arcane | circulation, weaving, purification, compression, parallel |
| Soul | resonance, pressure, cohesion, condensation, division |
| Runic | transfer, inscription, harmonisation, concentration, activation |
| Dimensional | resonance, coordinates, alignment, compression, anchoring |
| Living Transmutation | metabolism, cellular, compatibility, concentration, adaptation |
| Spirit Covenant | resonance, synchronisation, harmony, concentration, communion |
| Divine Mysticism | channeling, invocation, consecration, concentration, devotion |

**Named proficiency.** A teacher can ask for Apprentice Balance or Adept Footwork. Use the names in dialogue and on the expanded record. A requirement accepts the exact stage name or its existing numeric tier. The two representations describe the same evidence. Ordinary professions retain their own qualifications and each discipline retains its realms.

| Proficiency | Tier | Ordinary practice | Specialised resource practice |
| --- | ---: | ---: | ---: |
| Novice | 0 | 0 | 0 |
| Initiate | 1 | 3 | 60 |
| Apprentice | 2 | 10 | 240 |
| Adept | 3 | 25 | 960 |
| Expert | 4 | 60 | 3,840 |
| Virtuoso | 5 | 150 | 15,360 |
| Master | 6 | 900 | 61,440 |
| Grandmaster | 7 | 4,500 | 245,760 |
| Sage | 8 | 18,000 | 983,040 |
| Transcendent | 9 | 72,000 | 3,932,160 |
| Pinnacle | 10 | 288,000 | 15,728,640 |

**High mastery.** Read each column as the total earned for that specific skill. The first five ordinary thresholds keep their original check bonuses. The upper stages can qualify someone for a more demanding movement or method. A teacher can require Master Balance even though a Virtuoso and a Master both have a +5 practice modifier. Terms such as Grandmaster here apply to an individual skill. They confer no office, school title, professional licence or cultivation realm.

**Demonstrated skill and practice.** The existing record can demonstrate competence directly. For example, a sequence of finished meridians supports Vital circulation and a personally proven repertoire supports Spell weaving. The stronger of recorded practice and specific demonstrations sets proficiency. An ordinary native proof establishes at most Adept and contributes no practice points. Higher stages require specific practice. Historical applications can supply a documented or estimated portion of that practice as described below. The upper stages divide the existing range of resource quality into finer steps. Pinnacle reaches the original maximum for each handling contribution. The expanded record identifies a stage supported by demonstrations. A movement retains its own history from Unproven through Proven, Practised, Skilled, Expert and Mastered. Expertise in footwork never supplies a missing demonstration.

**Playing a lesson.** Choose an offered `resourceFocus` on the existing cultivation action, for example `{"resourceFocus":"purification"}`. Where ordinary sustained training is legal, `{"resourceFocus":"purification","sustainedSessions":6}` requests six sessions under the normal time and world budget. Each payment can teach one handling skill. Short exercises pool before rounding. Practice at the ordinary reference density follows these rates.

| Activity | Incidental | Deliberate focus |
| --- | ---: | ---: |
| Gathering and routine regulation | 1 per active minute, up to 1 per session | Up to 2 per session |
| Theory and ordinary study | 1 per active minute, up to 5 | Up to 10 |
| Integrated practical work | 2 per active minute, up to 10 | Up to 20 |
| A designated, individual proof or breakthrough | 6–15 on success | 12–30 on success |

**Diminishing returns.** The first 3,840 points of routine gathering, regulation and theory for a given skill earn full credit. Further drills and theory for that skill earn 25%. A different classroom, repeated short sessions or a change of teacher cannot reset that allowance. Integrated practice, successful releases and individual proofs retain their normal value. Their credit leaves the drill allowance intact. A sustained session crossing the limit splits the credit exactly. The expanded record shows when drills are at the reduced rate.

For example, at ordinary density a pupil practising Arcane weaving for an hour in eligible focused spell exercises earns up to 240 points. The same hour of focused theory earns up to 120 points at first and 30 after the allowance. At these rates, reaching Master from zero takes 256 productive hours of integrated exercises or 1,952 hours of routine work alone. These are comparisons at the stated rates. No time gate, payable shortcut or automatic progress during a wait applies. Actual results depend on what the student can practise and pay for.

Local Aether scales productive cultivation credit from 80% to 125%. Each receipt preserves the original conditions. Moving cannot reprice an earlier lesson. Rolled setbacks contribute limited credit after successful practice. No gain from waiting, gaps, a full vessel, uncompleted sessions or a failed release. When an eligible personal application succeeds, credit up to a minute of real use plus up to two minutes weighted by the share spent. Cap the extra credit at four seconds per unit paid. A borrowed contribution, prepaid hit or mixed order cannot teach the same release again.

| Path | Practice from a successful personal release | Source |
| --- | --- | --- |
| Martial | Meridian control | Vital Force |
| Arcane | Spell weaving | Mana |
| Soul | Soul pressure | Soul units |
| Runic | Coordinated activation | Own apparatus charge or personal mana |
| Dimensional | Coordinate control | Spatial resonance |
| Living Transmutation | Cellular precision | Genesis charge |
| Spirit Covenant | Spirit synchronisation | Practitioner's resonance in an authorised channel |
| Divine Mysticism | Invocation precision | Own sacred charge |

**Energy in motion.** Use the expanded record or `resourceMastery` for the practitioner's quality, demonstrated stage and current flow. A major discharge leaves a short disturbance in that path. It depends on the share of the available source actually spent, density, throughput and stability. A second release carries any pressure that remains. The ordinary world clock clears it at the rate established by purity, recovery and stability at release. Reading, retrying and switching disciplines cannot change that clock. The same paid discharge still disturbs the channel if the working fails.

Flow is Settled at zero load, Stirred through 20, Strained through 55 and Turbulent above 55. Throughput protects the first 20–40 points. Beyond this, a technique may temporarily fall short of its stability requirement for proof or execution. Reading about the technique remains possible. An authorised record shows the current stability and time to settle. Settling restores no mana, repairs no damage and removes no native strain. Consider what the practitioner can feel. A compressed pulse might fray at the edge of a blade, while a rune might take longer to accept its next charge. Show only consequences supported by the paid action.

**Intake and control.** The current embodied laws use local density, recovery, purity, throughput and the concentration of the resource. A native gathering effort above a fifth of capacity tapers toward a third before quality and local conditions. Existing smaller native ceilings still apply. Below 75%, 50% and 25% stability the practitioner retains 90%, 75% and 60% of the adjusted intake respectively. A newly awakened Martial vessel remains limited until its meridian networks develop. Runic charging adjusts time for the same paid conversion. Batches reprice at relevant proficiency, stability and day boundaries. A cautious practitioner may refill before attempting an exercise that an ambitious peer can already afford.

**Paid delivery.** Purity can conserve up to 10% of a personal utility payment. Throughput and density each contribute up to another 5%. High load can remove up to half the saving. A fragile channel retains less of the saving. A local Aether working uses affinity, purity, density and usable stability to determine how much of the personal payment binds to the land.

In combat, potency and compression improve the personal share of a release. Affinity helps aligned uses such as reinforcement, a pact or a rite. A compressed release disperses first under pressure. The adjustment is bounded between a 10% loss and a 12% gain on the eligible share. Price the full attempt even when some of that power dissipates. Purity and flow can conserve up to 20% of additional discharge overhead. A paid enhancement keeps its settled strength for later contacts. An ally's contribution and a free effect receive no personal multiplier.

Purity spans 60–100%, density 100–240%, stability 0–100%, affinity 50–100% and potency, throughput and recovery 100–120%. Actual ceilings depend on native development. Covenant consent, sacred access and the separate law of Godhood remain in force. Never infer an earlier training session or grant access before awakening.

### Practitioners and earlier lives

Use the trusted GM context when designing a practitioner, before assigning a new field of study, or when an established person returns with a changed repertoire. For a new person request `{"development":{"newCharacter":true,"discipline":"arcane"}}`. For a particular individual use `{"development":{"actorId":"sailor","discipline":"arcane"}}`. Omit the discipline to review all relevant personal paths. These are selections for `gm-context`. Keep the participant’s history, aptitude, intentions, location, identity, private knowledge and current condition within the existing visibility boundaries.

The existing-person read exposes the person's own native evidence, resource quality, flow, handling skills, source of earlier practice and any off-screen anchor. Check `practiceSource`, the separate ordinary skill record and the current method. A study quote, possible exercise or provisional comparison has no mechanical effect. A person without an active reserve has no usable handling profile. Godhood remains separate.

**Authoring an individual.** First decide what effective applied work the person could sustain in their circumstances. Use work, training partners, access to teachers and materials, aptitude, limitations and genuine interests. Leave an unsupported skill alone. For example, an experienced practitioner might have spent 40 effective hours weaving spells and 12 on circulation. Include `"resourcePractice":{"arcane":{"weaving":40,"circulation":12}}` inside that person's existing plan. The keys are those in the resource practice table. Use whole hours. Never supply a tier, a quality percentage or a desired result.

| Situation | Existing route | Limit |
| --- | --- | --- |
| New NPC or an established player at creation | `historicalAttainment` with the matching native path and biography | Requires active handling. An ordinary beginner starts without earlier hours. |
| Missing earlier native path | `priorExpertise` with a fresh eligible enrolment | Uses the same individual biography. |
| Existing NPC with an omitted earlier course | `priorPractice` with a new private fact linked to the person | Once per active path. A course cannot predate a first opening witnessed in play. |
| Off-screen change | `npcDevelopment` with the prior `from` anchor and a new account | The interval must be eligible and unspent. A new anchor alone awards nothing. |

A whole hour of effective practical application at neutral density contributes 120 practice points to the named skill. This uses the unfocused practical rate. It creates no live success, reserve, item, proof, cooperation or movement contact. The maximum total documented prehistory across disciplines is 480 effective hours per year of age at registration. This generous plausibility ceiling is never an automatic award. For an elapsed absence, subtract recorded work attributable to the person, then allow at most one effective hour per six remaining hours. Use less when the character’s life calls for it. Expired anchors cannot be reused. A new method still has to satisfy applicable mandatory learning and proof requirements.

**Generated people.** Historical specialists can use 5–10% of spare study time after tuition and other commitments for personal application. Diligence affects the amount. Ambition and caution affect which skill receives the larger share. Covenant study preserves the other spirit’s decision. A past rite gives no continuing permission. The generator spends no additional world time or random draws.

**Returning campaigns.** Read older biographies without resaving. A mastered historical response is evidence for the associated personal release skill alone. Without documented hours, the strongest qualifying repertoire supplies a provisional equivalent. One mastered response permits up to 12 hours in a partial form or 36 in a developed form. Two permit 96 hours, or 160 in a mature form. Three in a mature form permit up to 560 hours. The estimate is also limited to 12 hours per adult year at registration. A title, age or native rank alone earns nothing. The estimate cannot reach Grandmaster. A documented earlier course supersedes the estimate for that path. Subsequent paid actions and valid off-screen intervals remain. The skill's `historical` field is the portion of total practice from past accounts. The `estimated` flag identifies a provisional component. Read `practiceSource.estimated` and `practiceSource.elapsed` for the split.

**Independent practice.** First the NPC chooses whether and what to do. Only an eligible growth exercise can receive a specialised focus. Mandatory gaps in known methods and available goals take priority over recommendations, then a diligent practitioner may refine an established strength. The actor can only select a skill offered by that exercise. Recovery, survival, payment, scheduling, fatigue, attendance, permission and interruptions stay with the existing action. A settled lesson credits one skill, including when grouped during a long absence. Recheck eligibility at a new boundary. Never add a second GM award.

### Aether in a living place

Aether moves through Elyndra's living things, minerals, storms and ley lines. A grove may have ample potential and little left after a season of intensive practice. A weathered bell can gather enough for tonight's lesson while the new roots take hold. Let the scene show the difference through local details such as dew lifting in threads from a leaf when the bell sounds. Keep the identity of an unseen adept private.

Read `worldSource` on the authorised local record or progression report. **Density** is available now, **equilibrium** is where the site naturally settles and **potential** is its ceiling. The normal reference is 100. Realm, wilderness, shelter, terrain damage and habitat loss influence these values. Destroyed worlds supply nothing. A local reading does not disclose a distant site. No actor can spend Aether as a universal reserve.

Mapped sites work immediately. For a distinctive location the GM can establish its natural character once with `gm-register` inputs such as `{"aetherSites":{"spring":{"equilibrium":120,"potential":160,"density":85}}}`. Use a real local ID. Do not overwrite existing work or use registration to refill a site. A source can rise as high as 200. The world day settles drift of up to two points toward equilibrium, then takes one point for every sixteen completed, productive draws that day, up to ten. A day with no draw can recover from heavy use.

**Improving a site.** Register an ordinary local `attempt` target with `context.actorId`, at least sixty seconds of work and the existing requirements. The following entries go inside that context. The same rules apply to an independent practitioner. A failed attempt still pays its actual costs. Use a real owned object or learnt method.

| Working | Context and existing payment | Lasting effect |
| --- | --- | --- |
| Cultivate herbs | `"aetherWork":{"kind":"plant","item":"moonleaf"}` with the herb in `requirements.supplies`. Use a live botanical material with effective `aether-root` or medicinal value. | Roots add 1–5 per unit to equilibrium and potential, up to 20. Density takes time to rise. |
| Activate an array | `"aetherWork":{"kind":"array","item":"rain-bell"}` with a durable `aether-gathering` tool in `requirements.tools` or a matching local `requirements.facility`. | Current condition determines the gain. It costs wear, raises density immediately, can sustain up to 24 additional points and fades by one per day. |
| Weave a technique | `"aetherWork":{"kind":"weave"}` with the usual knowledge, check and one actual paid native application on the target. | The converted resource raises density immediately, supports up to 20 additional points of equilibrium and half as much potential, then fades by one per day. A plain context mana cost cannot do this. |

**Long residence.** Each living practitioner can leave one trace per seven complete days after first observation at the day boundary. Qualifying personal density is at least 140%, stability at least 60%, and either potency at least 104% or structural density at least 40 points. A hybrid counts once. Travel or death breaks the uncompleted interval. A site gains at most two points per day and twenty in total from residents. Earned traces persist after departure. A visitor's presence cannot awaken another person, reveal their identity, supply a missing pact or teach a technique.


### Learning and demonstrating a method

A method can be as narrow as setting silver wire into a blade or taking soundings at a particular turn of the tide. Describe it in a resolved fact. Attach the fact to a new professional skill through `techniques`. Use existing ordinary skills for its `foundations`. The actor must meet every specified minimum. Keep achievements, protected appraisals and native proofs out of the source. An existing method cannot be attached retrospectively to change what a character already knows.

1. **Study.** Reading the source, hearing it lawfully or discovering it through an experiment puts the method in the reader's record as *Studied*. Knowing the account allows an independent attempt once the foundations are ready.
2. **Attempt.** Use an ordinary checked `work` or `apprentice` target with `skill` set to the method and include it in `development.skills`. Add personal materials and tools under `practice` when appropriate. Describe equipment supplied by the workshop separately. The ordinary action handles time, mana, effort, wages and fees. Each committed trial consumes the stated samples and wears applicable tools even on failure.
3. **Instruction.** A named teacher can transmit a method during the same successful lesson. The teacher must know the source, meet the required mastery for the method and agree to the session. Use a separate public offer fact. Refusal, withdrawal, an expired offer or a failed lesson cannot reveal the method. An NPC can ask a teacher, buy supplies on known terms and practise for a chosen job. A refusal ends autonomous requests for that lesson.
4. **Application.** The first successful demonstration changes the method to *Practised*. It now works anywhere the ordinary skill is required, including a design, examination or contract. Existing mastery, challenge, aptitude and failure rules govern further practice. A guild may still insist on a credential.

For the wire example, the following fields belong inside a normal local research context. Provide its description, positive DC, known prerequisite facts, success facts containing `fact-wire-inlay`, duration, cost and single use. The smith exercises forging while discovering how to seat the wire.

```json
{
  "research": {
    "tools": {"punch": 1},
    "samples": {"wire": 1},
    "practice": {"profession": "smithing", "skills": ["forging"], "challenge": 40, "minimumMastery": {"forging": 19}}
  }
}
```

An experiment can exercise only skills the researcher holds. A failed attempt may teach from a close miss. Each retry needs its own time and supplies. Completing the discovery closes that research for that actor. Here are the corresponding fields for a later practical lesson or paid shift.

```json
{
  "skill": "inlay",
  "development": {"skills": ["inlay"], "challenge": 35},
  "practice": {"tools": {"punch": 1}, "samples": {"wire": 1}}
}
```

**Related crafts.** A jeweller's method based on the same source may declare `"transfer": {"profession": "smithing", "skill": "inlay"}`. When the prior application has higher mastery, success at the jeweller's bench earns an additional quarter of ordinary skill experience, rounded down. This provisional benefit ends when the new skill catches up. It never stacks with instruction, copies mastery, pays a second wage or grants a credential.

**Evidence beyond crafted goods.** A pilots' guild could require `"recognition": {"demonstrations": ["sound-the-shoal", "chart-the-channel"]}`. Each entry must identify a professional action or professional experiment in the same field. Every named demonstration needs the practitioner's own successful action receipt. Knowing another person's result, working nearby, repeating one task, or having an older receipt without an attributable actor and target cannot fill the gap. Titles, jobs and creation designs can use the same evidence. Keep certified works under the existing distinction rules.

### Professional methods in Free Creation

A weaver can know several braids and choose one for the stretch of a cord. A smith can apply wire inlay to the conductivity of a fitting. Start with the character's intended result and the properties of the available materials. Use a named method when a demonstrated skill matters to a particular property. Ordinary designs keep their existing rules.

For example, the following `creation` block fits an existing design with iron and wire inputs. Both inputs must actually supply conductivity. An iron input must also supply hardness.

```json
{
  "profession": "smithing",
  "skills": ["forging", "inlay"],
  "properties": {"conductivity": ["iron", "wire"], "hardness": ["iron"]},
  "challenge": 45,
  "methods": [{"skill": "inlay", "property": "conductivity", "minimum": 30}]
}
```

- Include the practised skill and at least one of its ordinary foundations in `skills`. The actor must already meet every foundation of the method. An optional `minimum` requires 10–100 mastery. The default is 10.
- Give each method one property. Two methods cannot claim the same property or spend the same native application twice. Each exercised skill practises once. Ordinary skill, tools, facilities, specialisations, native expenditure and the actual check determine the general result.
- Measure the chosen material or component after substitutions. For an ordinary property the weakest effective source sets the limit. Existing mechanisms keep their capacity rules. A method can recover part of the loss to workmanship. Multiply the remaining gap by mastery at the start of the attempt, divide by 100 and round down. With a limit of 90, an ordinary result of 60 and mastery of 40, the method recovers 12 for a result of 72. This coefficient is provisional. Other properties, mass, purity, overall workmanship and material grade receive no method bonus.
- For a native material treatment the limit is its existing authorised target. The binding must match the treatment's property and exact paid application. Residue stays untreated. An ordinary blend cannot acquire new properties through a name.
- Keep sealed measurements private. Workshop inspection shows feasibility, the proposed method and actual costs. It cannot reveal the result in advance. The completed item retains the maker's mastery at the time, the measured change and the link to the original receipt. Later study leaves existing items unchanged. A purchaser can use the finished object without receiving the maker's method.

**Personal disciplines.** When professional practice relies on a native operation, include the exact `system`, `subject` and `application` under the method's `native` field. These must match a paid entry in `creation.native`. A minimum attainment by itself cannot supply that operation. Keep the original capability, location, permission, tool, manifestation and expenditure checks of the native owner.

| Discipline | Example of paid work | Resource or access checked by the owner |
| --- | --- | --- |
| Martial | Focused shaping | Proven technique and Vital Force |
| Arcane | Heating a billet | Proven spell and mana |
| Soul | Resonance finishing | Coherence, formation and Soul units |
| Runic | Inscription | Proven artifact, charge, mana and wear as applicable |
| Dimensional | Spatial weaving | Traversal, attuned local anchor and spatial resonance |
| Living Transmutation | Cellular control | Genesis charge, metabolic reserve and strain |
| Spirit Covenant | Spirit refinement or cooperative work | Earned form or the required pact and permission, plus resonance |
| Divine Mysticism | Sacred finishing | Consecration, active manifestation, charge and a remaining use |

Godhood retains its separate divine rules. A title, recipe or traded component never authorises a native action.

**Original designs.** After the character has made the underlying design, a physical design request can include `method` and `property`. For example, use `{"workshop":"forge","name":"Silver-thread fitting","method":"inlay","property":"conductivity"}` if the demonstrated design at that workshop already has conductivity. A new property still requires a valid additional component. The new method uses the first available paid personal application in the proposed design, then the inherited design, if present. Reproduce or adapt through the usual manual and prototype rules. A second maker needs their own expertise and resources. A different title alone cannot earn fresh application experience.

An NPC can pursue missing skills, lessons or qualifications for a disclosed local design under an existing work goal or livelihood. The actor must be able to use the native process. The ordinary workshop planner checks availability and supplies again at the bench. No training or consent is granted by a plan.

### Recognition, employment and commissions

A smith may be skilled enough to make a hinge, trusted by a customer to make a matched set and still need a licence for a guild post. Decide which evidence matters for each opportunity. The same rules apply to surveyors, scholars, healers and other practitioners.

**Define the evidence once.** For example, a local guild could recognise smiths who have delivered two commissions and reached a particular standard of workmanship. Register the following through the existing profession extension route in a world with a forging skill.

```json
{
  "professionExtensions": {
    "smithing": {
      "recognitions": {
        "proven-maker": {
          "title": "Proven maker",
          "recognition": {"mastery": {"forging": 35}, "commissions": 2}
        }
      }
    }
  }
}
```

Each named entry states its own evidence directly. At the point of use, combine any number of names from that profession with additional conditions. Every condition applies. Two entries with the same displayed title can require different evidence. A demonstration must be successful, and a delivered commission must have a matching order, finished piece, maker and receipt. Personal practice pieces, unfilled orders and rejected goods earn no delivery credit. The actual maker keeps the record after leaving an employer.

| Where the GM puts the condition | Example field | Effect |
| --- | --- | --- |
| Paid work or a creation design | `"recognition": {"recognitions": ["proven-maker"]}` | Check the practitioner when they attempt the work. |
| Guild role | `"standard": {"profession": "smithing", "recognition": {"recognitions": ["proven-maker"]}}` | Check at admission or appointment. An explicit role credential still applies. |
| Paid work | `"premium": {"recognition": {"recognitions": ["proven-maker"]}, "bonus": 3}` | Quote three extra coins to eligible workers. Pay once on success. |
| Customer order | `"recognition": {"mastery": {"forging": 20}}` | Apply the customer's requirement alongside the actual recipe requirements. |

**Employment.** A paid invitation must describe a viable post for a new member at their starting standing. Recheck entry, role, work requirements and available funds when they accept. A subsequent loss of reputation can change future terms without removing an existing office. A joining bonus and a wage are separate transfers. Only ordinary paid work with a positive net wage can specify a premium. Incidental support work and shared survey contracts keep their existing terms. A worker who first qualifies during a shift can claim the better rate on a later shift. The shop records the full wage on its payroll and allows for the highest offered rate when reserving funds.

**A direct order.** Give a local `commission` goods target a `commission` field like the one below. Make the corresponding `craft` target point back with `order` set to the customer target ID. Use an existing individual creation recipe and a maker who can practise it. For guild work, omit `maker` and use the [institutional workshop](#creation-xiv--institutional-workshop-commissions) with its own stock and wage.

```json
{
  "work": "make-hinges",
  "maker": "local-smith",
  "price": 8,
  "minimumQuality": 65,
  "recognition": {"mastery": {"forging": 20}},
  "reputation": 1
}
```

Placing the order authorises the price. The customer keeps their money and can cancel while the order is open. The named artisan decides whether to take up the work. At delivery both parties must still be present and able to transact. Commercial orders honour explicit recipe licences. A direct artisan supplies the inputs, retains any rejected piece and receives the agreed price only for a qualifying delivery. The guild pays the normal wage for a successfully made piece even if the customer rejects it. A failed attempt costs its ordinary materials and time. The customer pays nothing in either case and can still cancel. A qualifying delivery transfers the piece once and applies any agreed gain to the maker's existing professional reputation, capped at 100.

**NPCs.** A chosen job or guild role can motivate a real lesson, examination, demonstration or delivery to a customer who has already approached the artisan. A known open order can also motivate work through an existing livelihood policy, with protected stock respected. A prospective teacher may remember work personally received in the same trade. Each delivered order contributes four points to that decision and each distinct successful lesson they supervised contributes two, up to ten in total. This private consideration leaves relationships unchanged. A negative disposition still blocks ordinary consent and an explicit NPC decision takes precedence.

### Living professions

A mill sells its last sack of flour. The proceeds cover current wages, a grain order and enough working cash for another shift. A miller who has worked here before is still nearby. The proprietor can open junior work while the miller is learning. As their grinding improves, a later sale can support skilled work. Each opening needs a new cause. The miller can take another job, lose out to a rival or leave town.

**Local hiring.** Businesses using the existing economic mobility rules can draw a pair of junior and skilled posts from an ordinary paid job teaching one skill. The employer must actually offer the work at that location. A production shift takes precedence, followed by other suitable paid work and the retail accounting option for shop counters. This works for professions introduced during play. A restricted technique, protected recipe, qualification or guild appointment cannot become an open lesson this way.

A sale at another branch cannot fund a new posting through this rule. When a posting comes from a production order, the sale must concern its output. A firm can respond to its own paid work and to former workers still present and qualified. Existing vacancies retain their terms. A generated shift cannot perpetually fund its own replacement. Incidental support work keeps its established limits.

**Professional choices.** Give an NPC a personal goal for a specific job or register known opportunities through their existing livelihood policy. A surveyor seeking a difficult post can practise on a paid coastal survey, gain reputation through real service, ask a tutor for a lesson or take a required examination. A shift can teach an ordinary skill if its own definition grants that skill. For further improvement, its development challenge must support the missing mastery. The worker stops pursuing the prerequisite when they meet it or when the opportunity goes away.

For an income shortfall, known livelihood choices favour net hourly earnings including applicable premiums. When choosing a route to a qualification, a worker can prefer a shift that offers more room to improve or a different method. These preference weights are provisional. The usual personality, health, knowledge, other obligations and actual action checks still apply. A full purse alone never orders an NPC to take a job.

**Passage of time.** Use the existing budgeted calendar wait and an NPC with a due routine. During that wait, an idle worker can reconsider local employment when the working day begins, when their existing rest interval ends, or when a transaction changes the work available. A professional lesson occupies both teacher and pupil and requires consent lasting through completion. A shift may finish at a deadline. An interrupted solo shift can carry its elapsed time across waits only when the quote still matches. Tied completions recheck stock, wages and remaining places in stable actor order.

An NPC customer can place or cancel an order. An idle NPC artisan can independently choose an ordinary solo commission, spend their own time and materials and deliver to the customer. Native, collaborative and complex fabrication and transactions that would charge a player remain with the ordinary action scheduler. A long wait grants no invented work or income.

**Career record.** Open the character's career window for recorded effort, paid shifts, lessons, passed examinations, pieces made, research and deliveries. Time comes from individual committed receipts, including attributable failed attempts. The worker's effort during a concurrent action counts once without extending world time. The summary never confers eligibility, and other people's clients, wages and appointments stay private.

An older skill-bearing paid receipt with no worker ID can count for a sole player when it is marked as a player action and the trade, skill, duration and net wage match performed work. This display rule grants no demonstration credit. Ambiguous records and failed crafts without a reliable maker are omitted. Earlier campaigns need no conversion.

### Beast forging in play

Specialist precision and workmanship for beast forging require 30 in both forging and beast forging. Training in the subject, independent ability, recognition as a specialist and the guild credential are separate.

The parallel field alchemy rule covers five standard personal formulae. Basic preparations require preparation 20 and advanced remedies require 35, along with familiarity with every active ingredient. Specialist medicinal preparation begins at 50. A fixed dose retains its original effect. Measured doses use the ordinary workmanship and potency rules. A changed recipe or commissioned or institutional brew retains its stated credential.

A smith making an established personal hunt design can rely on the guild credential or demonstrate ability. The independent route requires forging at 20, rising to 30 plus enchantment at 20 for advanced designs. It also requires the beast-forging skill or familiarity with each beast material through relevant species knowledge, actual appraisal or one's own previous smithwork with it. The same attempt also practises a learned beast-forging skill. Independent access covers the original personal patterns only. Explicit restrictions on altered designs, institutional work and commissions still apply.

New worlds have a practical lesson at the guild. Other teachers can offer instruction under their own terms. If an older campaign lacks the skill, add it through the regular authoring path when the teaching opportunity arises. Existing guild examinations use the same practical standard as new ones. The practical lesson requires forging 20. The provisional guild examination requires forging 30, lasts half an hour, costs one copper and two mana and uses DC 10. The resonant qualification requires that licence and 30 each in forging and enchantment. The examination neither enrols an apprentice nor confers a general smithing rank.

## GM-led persistent world

The GM is responsible for freeform interpretation, creative expansion, natural dialogue and contextual adjudication. The engine owns mechanical feasibility, uncertainty, costs, chronology, persistent outcomes and independent actor decisions. It is a reusable foundation, not a finite catalogue or a scripted replacement for the GM. Establish new world foundations and hidden facts before revelation; do not invent a convenient outcome after an attempted action. New content must respect established continuity and native laws.

A trusted campaign setup may opt in with `emptyWorld(gmPrincipal)`, using a GM principal distinct from actor controllers. `gm-register` accepts an additive batch of entities, facts, new NPCs, targets, profession definitions and zero-balance accounts; references and native records are validated atomically through the existing engine. Each registration has a stable ID and revision. Existing entities and mechanics cannot be overwritten through registration. `gm-reveal` records narrative observations, not uncertain discoveries. Facts distinguish established information, rumours and beliefs; facts designated `resolved` cannot be directly revealed via that operation. Knowledge may also pass through normal NPC interactions. `world-view` in the trusted gateway or `inspectWorld` in the cloud bridge returns full authoring context to the GM, or only known registered facts to an authorized actor controller. Read-only queries do not spend time or consume RNG.

### Ordinary skill checks and opposed actions

Apply Campaign Bible §117 first. Ordinary competence and intuitive connections require no check. Use an actor-bound, single-use `attempt` for a meaningful uncertainty outside a specialised law. A new ordinary personal task above DC 1 requires a skill. Direct opposition omits DC. Conversations, consent, combat, professional advancement, native powers, shared work and world events retain their own operations.

For a new solo, unopposed `recall`, `investigation`, `insight`, `tactics` or `magical-theory` check above DC 1, live GM registration returns `interpretation-only` when there is no new evidence or separate consequence. The uncommitted registration creates no target and consumes no time, resources or draw. Treat this as ordinary narration. Keep a guess uncertain. Do not change the skill, impose an artificial cost or invent a fact to force a roll. Separate a description of a hunch from any timed work actually performed.

The check uses existing action terms. An undiscovered resolved fact can be evidence. The same statement about the same subject, a prerequisite, a rumour or a fresh narrative description cannot serve as that discovery. A contest, partner exercise, method, actual effort, expenditure of mana or supplies, or another action gated on success in the registration has independent stakes. Observation of an uncertain external event retains its own roll. Existing targets, exact receipts, genesis and specialised progression remain compatible.

For an ordinary fixed check, choose a base DC using [the Campaign Bible §26 guidance](NARRATIVE_STANDARD.md#setting-a-fixed-dc). The private `gm-context` and local `context` commands include `checks.difficulty` automatically with `selection.checks`. Compare recent fixed checks by description and DC, then check `contribution.parts` for effects already applied. The anchors are guidance. Submit only the final integer `dc` on the context, including for 30 and above. No difficulty field belongs in the skill payload.

A quiet observation uses `check: {skill: 'observation'}` and a justified `dc` on the context. A feint against another person uses both actors. This example assumes two present characters and a previous, verified lesson. The GM registers the target once.

```js
const inputs = {
  targets: {
    crossing: {
      location: 'yard', progress: 0,
      context: {
        actorId: 'runner', description: 'Disguise the intended crossing',
        seconds: 12, cost: 0, uses: 1, requiresKnowledge: [], successFacts: [],
        check: {
          skill: 'deception', insight: 'fact-prior-practice',
          opponent: {actorId: 'reader', skill: 'observation'}
        }
      }
    }
  }
}
```

The acting character submits `intent: 'attempt', targetId: 'crossing'` with ordinary campaign, actor and request identity. The actor cannot choose a die, a bonus or a different opponent. If the reader has only a known person record, establish their actual NPC through ordinary GM actor registration. The optional `checkProfiles.reader.person` may bind that same name to the existing person ID once. A known fact about that person still governs disclosure. A contest grants no agreement, transfer of property, consent or native proof.

- **Attribute.** The skill selects a relevant attribute. For an additional skill, supply a stable lower-case skill ID and its `attribute`, for example `{skill: 'navigation', attribute: 'wisdom'}`. An optional one-time GM profile such as `checkProfiles: {reader: {attributes: {perception: 15}, specialties: ['observation'], traits: ['sharp-eyes']}}` describes established character details. Unspecified scores use the actor's existing attribute. The modifier is the floor of (score − 10) / 2.
- **Training.** The stronger of an exact professional skill degree and an explicitly named background specialty applies. Only specialties use the character's general proficiency. Training in another field gives no bonus. A matching `insight` adds one for a personally acquired, resolved fact from a successful rolled action. An older discovery must have one unambiguous completed personal source. A knowledge gate alone adds nothing.
- **Conditions.** Relevant traits, assessed motor coordination, physical training, fatigue and wounds contribute separately. The optional GM situation is one of `prepared` (+1), `advantageous` (+2), `distracted` (−1) or `adverse` (−2). Use specific evidence for it and count each circumstance once. Current provisional coordination modifiers for F through SS are −2, −1, 0, 0, +1, +2, +3 and +4. Physical conditioning adds one at a quarter of the applicable flesh benchmark and two at completion.
- **Resolution.** A fixed check meets or exceeds its DC. Under direct opposition the higher total wins. Equal totals leave the objective unmet, consume the attempt and award neither side a victory. The ordinary failure terms still apply. A margin of 1–2 is narrow, 3–5 clear, 6–9 strong and 10 or more overwhelming. Impossible actions reject before payment. Certain outcomes require no random draw. Both sides share the interval. Each pays for their own physical effort.
- **Practice.** Both characters learn in their own skill from committed, timed rolls. Each success contributes two points. Setbacks, including draws, contribute one each up to one more than the number of successes. The current practice bonus rises by one at 3, 10, 25, 60 and 150 points. These are provisional balance values. Preview, certainty, refusal and replay earn nothing. Professional degrees and native progress remain independently earned.
- **Presentation.** Local offers preview the acting skill and total modifier. The action window reports the confirmed personal roll, modifier components, result and learning. The opposing calculation stays in the private history entry. A visible NPC-initiated contest interrupts the player's routine and reports only that player's resistance. The Skills record lists practical progress. Reconcile the original request to revisit any uncertain write.

See [the executable examples](contextual-checks.test.mjs) and [the ordinary skill rules](contextual-checks.mjs) for supported skills, trait applicability and rejection cases.

#### Physical effort in ordinary actions

For ordinary local work, give the GM batch an `attempt` with a duration and an explicit effort. Omit both `check` and `dc`. A walk, a chore or a period of observation can take time without testing a skill. The engine checks access, injuries and available stamina, then advances the shared clock once. This path gives no practice, discoveries or rewards and consumes no die roll. Keep route travel, rest, paid work, training, combat and power use with their existing actions.

```js
// Inside a GM batch for the current actor at the yard.
const attempt = {
  registrationId: 'sweep-setup', requestId: 'sweep-play', targetId: 'sweep-yard',
  principal: 'player', location: 'yard', description: 'Sweep the courtyard together',
  seconds: 600, physical: {effort: 'light', requires: ['grip'],
    partner: {actorId: 'apprentice', effort: 'moderate'}}
}
```

For a solo walk omit the partner and use `physical: {effort: 'light', requires: ['walk']}`. For an NPC's independent work register a local target with the same `physical` field and `context: {actorId, description, seconds, cost: 0, uses: 1, requiresKnowledge: [], successFacts: []}`. The GM or the NPC's selected goal can use the existing `attempt` action. A sequence can include several distinct one-use tasks. Never charge the same minutes again for accompanying conversation.

The GM sets the duration and can select `effort` independently for each participant. Use the pace, resistance and actual work. Keep difficulty separate. A delicate step can be hard to execute but easy on the body. `cost` remains mana. Never supply stamina totals in a player request.

| Effort | Example | Base seconds per stamina |
| --- | --- | ---: |
| `none` | Watch from the side | Free |
| `light` | Slow paired steps | 120 |
| `moderate` | Sustained footwork | 60 |
| `heavy` | Struggle against a resisting grip | 30 |

Strength, dexterity and constitution checks, including custom skills, default to moderate. Other skills default to none. Mark movement during a perception task explicitly. For work without a skill check, use `physical.effort`. Walking, movement, grip and exertion requirements imply light work by default, while swimming against a current and climbing rock imply moderate work. A damage risk alone is free. Existing combat, travel, physical feats, cultivation and manifestation costs stay with their own rules.

```js
// One cooperative set. The leader watches while both move.
const drill = {skill: 'observation', effort: 'light', partner: {actorId: 'apprentice', effort: 'light'}}
// One contest. Each side uses its own skill and effort.
const contest = {skill: 'wrestling', effort: 'heavy', opponent: {actorId: 'guard', skill: 'balance', effort: 'moderate'}}
```

Use `physical.partner` for routine work or `check.partner` for a fixed check, only with a willing NPC who is present. Neither grants consent, a bonus, practice or an outcome to the partner. A spectator needs no entry. Reserve checks for genuine uncertainty with consequences, including resistance or a meaningful performance test.

Two active minutes cost 1, 2 or 4 stamina before conditioning. Heavy effort matches a standard Martial conditioning set of the same duration. Each existing conditioning point reduces effort by 10%. Larger stamina pools let stronger bodies sustain the same ordinary work longer. Use the appropriate feat or native action for extraordinary output.

Each body carries fractional work between actions and saves until it accumulates a whole point or recovers fully. The engine checks funding before rolling and charges committed work on successes, failures, ties and certain actions. The private GM skill view includes effort guidance. Personal windows show the viewer's actual whole-point changes. Earlier receipts and actors without a stamina pool retain their existing state.

### Practice from earlier campaigns

During an authorised save upgrade, review unclassified timed attempts for players and NPCs against the original action and any separate scoring rules. Attach `priorPractice: {targetId, skill, at}` beside the original history result only for a demonstrated skill. Use the revision when the upgrade takes effect for `at`. The engine checks the original request and derives practice from the roll using the usual rules. For a team check with a separately documented lower threshold for that actor, include `personalDc` only when the original description states the threshold. Keep team outcomes, earlier modifiers, time and resources intact. Skip random assignments, guaranteed actions, existing skill checks and work already credited by another system. This is save compatibility data, never an action input or a way to grant points.

### Compact checks during a chat turn

For an uncertain task, the trusted GM can send one check through the existing `gm-turn.mjs` batch command or the authenticated `gm-batch` endpoint. Use the current campaign, actor, location, rules version and opening revision. The actor's controller, two distinct request IDs, purpose, costs, duration and stakes are explicit. This illustrative crossing assumes that both participants already exist in the same yard.

```json
{
  "campaignId": "training", "actorId": "runner",
  "expectedRevision": 27, "rulesVersion": "b02b",
  "attempt": {
    "registrationId": "crossing-7-setup", "requestId": "crossing-7-play",
    "targetId": "crossing-7", "principal": "player", "location": "yard",
    "description": "Disguise the intended crossing",
    "seconds": 12, "cost": 0,
    "check": {
      "skill": "deception",
      "opponent": {"actorId": "reader", "skill": "observation"}
    }
  }
}
```

For a fixed obstacle supply `attempt.dc` and omit `opponent`. Optional fields on `attempt` include `requiresKnowledge`, `minimumAttribute`, `requiresCompletion`, `requirements`, `physical`, `successFacts` and `worldTurns` (default 1). New `facts` must be resolved discoveries named in `successFacts`. The normal registration and player action each retain their existing receipt. A rejection before the action commits leaves the entire attempt unpublished. A loss or tie commits the action and its costs. Ordinary multi-step batches retain their established prefix behaviour.

Use the exact same payload for `reconcile` or `gm-batch-reconcile` after an uncertain acknowledgement. One read checks every original fingerprint, revision span and activity budget. A partial pair cannot confirm a compact attempt. Readback returns the original action windows without rebuilding a present-day character sheet for every historical step.

For a focused read, pass `{"actorId":"runner","selection":{"checks":{"skill":"deception","query":"crossing","limit":5}}}` to `context` or supply those fields to `gm-context`. The private record shows the character's current contribution, practice, recent personal rolls in either role and confirmed lesson candidates. A text match only filters the list. Select `insight` explicitly when the earlier discovery applies. The optional `limit` ranges from 1 to 20 and defaults to 5. A skill contribution alone cannot establish that an action is feasible. Actual access, opposition, resources and all consequences remain with the resolver.

## Inventory, crafting and exchange

Optional goods records define persistent item types, recipes and owner stocks. GM registration accepts new item and recipe definitions and empty stock accounts; only newly introduced non-actor entities may bring opening stock into the world. Trusted gathering, purchase, sale and crafting targets use the shared action resolver. Gathering transfers finite source stock, purchases and sales conserve the existing coin balances, and crafting consumes recipe inputs while retaining tools. Recipes may require professional credentials and specify failure byproducts. Physical constraints, time, mana, finite uses, NPC goals and opportunities all remain authoritative. Fixed-price transfers are certain, while crafting uses the existing difficulty resolution. Actor views reveal only their own stock. No campaign migration or new currency conversion law. Prices are configured per target, not yet derived from regional supply and demand. Individual item quality, equipment effects, magical compatibility, dynamic market pricing, organisations and longer production chains remain open.

Local suite: 129 passing tests (11 new goods tests).

## Organisations and collective objectives

GM registration accepts new organisations linked to persistent world entities and existing economic accounts. New NPC founders can establish institution-specific roles, entry policy, permissions and collective objectives; existing actors join by action rather than authoring fiat. Membership and optional credentials gate affiliated work, training and other activities. Successful affiliated actions advance a bounded shared objective and institution-local standing. Authorised managers can appoint subordinate existing members, while authorised treasury holders can withdraw bounded sums; contributions and withdrawals use the existing currency ledger. NPC goals and timed opportunities support all institutional actions. Member views expose their own memberships, not private rosters or treasury balances. Membership roles, permissions and target amounts are configurable; no universal guild ladder. Closed recruitment, negotiated appointments, leadership succession, former-member reputation, inter-faction diplomacy and dynamic objective creation within existing institutions remain future work. The last manager cannot resign in this initial model. No campaign migration.

Local suite: 141 passing tests (12 new organisation tests).

## Institutional politics and succession

Political targets allow authorised institutional managers to propose bilateral treaties, accept or refuse another institution's offer, terminate agreements, declare or end directional rivalries, and create new collective objectives. Treaties have immutable terms and independent ratification; explicit access gates depend on an active treaty. A truce clears the parties' rivalries. Voluntary succession uses a nomination and separate acceptance by the proposed successor, rechecking roles and credentials at the moment of transfer. The same actor action resolver handles time, mana, feasibility, NPC goals, opportunities, and replay. The GM can introduce political targets dynamically and attach new tasks to established objectives without adding code. Political values are not a universal political rank law. This is not yet a complete noble succession model: birth order, legitimacy, legal disputes, elections, and coercive transfers remain open. Treaty terms beyond explicit access gates remain narrative; war simulation and economic treaty clauses are not implemented. No campaign migration.

## Families, genealogy and hereditary continuity

GM registration supports family entities and additive genealogy records for new and existing characters, including multiple house affiliations, biological parent links, birth order and setting-specific legitimacy labels. Cycles and missing references are rejected. Genealogy is disclosed through established knowledge facts, independently of institutional membership or hidden developmental records. New descendants can receive dormant constitutions from matching parental traits under explicit family-specific certain-transmission laws; acquired traits do not transmit, and governed traits cannot be preseeded on new descendants. Native awakening and competence requirements still apply. Existing characters gain no mechanical power from biographical registration. Family-only activities and optional family-linked institution succession rules use the same action planner; descent and legitimacy can restrict nominations, acceptance and appointments to managerial roles. Family resources remain under the existing institutional treasury, not duplicated into a second ledger. Birth order is recorded but not a universal succession rule. This is not yet a birth, marriage, mortality, estate settlement, probabilistic inheritance or complete cultural succession simulator. Certain transmission is an opt-in provisional native-law interface, not universal heredity canon. No campaign migration.

Local suite: 162 passing tests (11 new family tests).

## Character lifecycles and personal estates

Optional lifecycle registration establishes age at the current shared clock; age advances with ordinary actions and freezes at death. A trusted physical consequence may explicitly be fatal when it reduces HP to zero. Zero HP alone remains incapacitation. Both player and NPC mortality use the same transaction; deceased characters cannot act or receive ordinary treatment, and their identity, history, genealogy, achievements and possessions remain persistent. A voluntary will action designates one beneficiary; a subsequent inheritance action by that beneficiary transfers personal coins and item stock once, without transferring professional competence or institutional treasury funds. Existing nominations can still be accepted after the outgoing leader dies, but new appointments or nominations cannot target deceased characters. The GM can introduce lifecycle and estate targets through registration, without setting death or settlement by authoring fiat. This is a provisional single-beneficiary estate foundation, not a universal inheritance law. No automatic ageing deaths, birth events, marriage, alternate heirs, contested estates, resurrection, divine transitions or unplanned postmortem leadership succession are implemented. Unclaimed estates and vacant leadership remain persistent until a future lawful resolution. No campaign migration.

Local suite: 174 passing tests (12 new lifecycle tests).

## Linked mortal and divine identities

Traditional divine NPCs can be registered with no mortal predecessor. A trusted ascension target instead creates a separate divine actor only after a matching native capability demonstration and an explicit living or postmortem transition action. Ordinary death and incapacitation confer no divinity. Both identities use the same clock and transaction journal, with explicit actor selection, the same authorized controller for linked identities, separate health, knowledge, mana and a distinct zero-initialized DP record. Mortal history, estates and achievements remain intact. NPC ascension uses its own goal selection; the new divine NPC inherits personality, not goals, memory or relationships, and can participate in the existing scheduler. The GM cannot register an ascended link directly. This is an identity and transition foundation, not the native Divine Firmament progression, patronage economy, or randomized Sea of Souls discovery. Ascension proof, vessel HP, baseline attributes and zero initial DP are provisional; no universal ascension law, soul survival guarantee, automatic DP income, or cross-perspective knowledge transfer is imposed. No campaign migration.

Local suite: 184 passing tests (10 new divine identity tests).

## Experienced character foundations

New NPCs can enter the world with a GM-established dated biography, historical profession records, prior native demonstrations and ordinary membership in existing institutions. A biography uses actor-linked established facts and age-relative chronology, even for events before campaign time zero. Career and capability initialization requires a known source event; proof definitions match the existing native challenge owner and respect competence, ordered prerequisites and expressed trait requirements. Historical evidence is marked separately from performed actions: initialization never pretends to roll, spend time, pay wages or replay past events. Existing characters cannot receive mechanical achievements by historical registration. Historical memberships respect credentials and cannot grant privileged authority, which still requires live appointment or succession. Current career, membership and capability records remain the shared authoritative owners, and former membership history persists. The GM sees complete biographies; actor projections expose known facts only. No new coins or possessions are granted through this mechanism. Historical calibration, full power-system-specific laws, generated starting wealth, complex history and privileged historical posts remain outstanding. No campaign migration.

Local suite: 196 passing tests (12 new character history tests).

## Playtest feedback: player identity and civil time

An optional player persona stores established traits, speech style, known biography and a choice of manual or mundane conversational delegation. It is separate from NPC agency: the scheduler cannot act for the player. Initial persona registration is additive; subsequent `persona-reflect` requests require the player's controller, an established known fact, and explicit narrative profile changes. Reflection retains prior profiles without granting attributes, resources, skills or time. The GM should adapt the wording of player speech without changing its intended meaning, continue ordinary greetings, introductions and small talk using known character history, and return control at meaningful choices, commitments, risks, relationship decisions or resource expenditure. Delegation does not authorize new mechanical actions, invented outcomes, or disclosure of hidden information. Dialogue generation belongs to the GM; the engine persists the profile and enforces mechanical ownership, not semantic speech interpretation.

Optional civil calendars define named weekdays, variable-length months, seasons, era and an epoch mapped to the existing seconds clock. A `common` calendar supplies the default date projection; additional named calendars can represent other cultures. Targets may use recurring `calendarWindow` weekday/month filters and a same-day opening interval; the entire action must fit, and NPC selection uses the same gate. Calendar definitions and persona initialization are GM-registered, with no migration of existing campaigns. Fixed 24-hour days and repeating years are provisional; leap years, automatic festivals, region selection, historical era changes and overnight intervals are not implemented. Calendar examples are test content, not canon.

Local suite: 205 passing tests (9 new immersion tests).

## Phase D: native martial foundation

The optional martial law is distinct from guided practice: five body conditioning tracks require successful conditioning and explicit demonstrated capability before Vital Awakening. Law-specific proofs can increase shared HP capacity while preserving existing injuries and health deficit. Awakening opens an initially empty Vital Force reserve; successful circulation replenishes it, while pathway opening and reinforcement consume it even on failure. Configurable acyclic pathway anatomy grows reserve capacity without granting free replenishment. Expressed native constitutions may improve conditioning/control/capacity and unlock unique pathways; dormant traits require native awakening, and can be inherited through the existing family owner. Native capability gates can restrict other activities without replacing their mechanical owners. NPCs use the same planner, chronology and scheduler; ordinary physical failure effects still apply. Potential is assigned once per correlated discipline group or drawn deterministically during explicit enrollment; assessment discloses the grade. The provisional F–SS profile weights and learning/control values are native martial calibration, not universal rank ceilings. Existing groups cannot be rerolled. GM registration introduces new anatomy and targets, not live accomplishments. Existing saves need no migration. Recovered source designs disagree on meridian counts and martial ladders; this package deliberately does not canonize either. Full meridian/gate/dantian anatomy, later realms, techniques, natural resources, combat scaling, and nonmartial laws are unfinished; training benchmarks, HP gains and reserve numbers are configurable test values.

Local suite: 218 passing tests (13 new martial tests).

## Martial depth and techniques

Optional native depth definitions require opened pathways to be refined to configured benchmarks before Dantian Sea formation. Condensation spends Vital Force and increases reserve capacity without replenishing it. New martial techniques can be GM-registered against existing laws, with pathway, optional Dantian Sea and knowledge prerequisites. Study and a separate successful demonstration establish usable technique mastery. A declared compatible contextual application spends the technique's Vital Force and modifies the existing resolver, including on failure; it cannot bypass physical injury, knowledge, location or other feasibility gates. This supports projection as an actual contextual capability, not yet damage to opponents, automatic aura protection, conceptual intent, or combat scaling. The configured benchmarks, reserve gains and modifiers are provisional. The exact canonical meridian count and later realm structure remain unresolved. No campaign migration.

Local suite: 226 passing tests (8 new martial depth tests).

## Martial manifestations and physique integration

Additive `martialHigh` definitions extend existing martial laws with proven Qi Armour, temporary charged aura, a named intent domain and integrated physique. Dantian Sea and demonstrated techniques gate these capabilities. Raising an aura spends Vital Force and creates a finite timed shield; explicitly classified ordinary kinetic/environmental damage consumes its charge, prevents injuries only when fully absorbed, and cannot shield martial training backlash, magical or spiritual damage. Intent uses a separate demonstrated technique and pays native force for compatible contextual actions. Physique integration optionally requires an expressed native constitution, increases shared HP capacity without erasing damage or injuries, and expands Vital Force capacity without filling it. The existing NPC planner and transaction own all actions. One manifestation configuration per martial law, finite shield charges, duration, modifiers and health/reserve gains are provisional. Direct spirit attacks, armour penetration against opponents, higher realm laws, comprehensive physique variations and full combat integration remain unfinished. No campaign migration.

Local suite: 234 passing tests (8 new manifestation tests).

## Expanded martial design reconciliation (MC-01)

The recovered expanded design uses 24 Martial Realms and 216 meridians, 360 Vital Gates and three dantian, not the original 108-gate ladder. See `records/NATIVE-DESIGNS.md` for provenance, the recovered native system counts and remaining source gaps. Optional `mc01` laws require all conventional grouped slots, explicit connectivity and configured network and chamber requirements. Distinct paid gate opening, network proof, chamber formation, Vital Sea, condensation and core transitions extend the existing martial owner. Derived realm and anatomy projections and realm-specific access gates cover realms 1–13; all 24 names are preserved, but no rank 14–24 is awarded by prototype manifestations. Old laws and existing campaign states remain valid without migration. Exact original thresholds and connectivity are not recovered; the small test milestones and new integration rules are provisional, not final canonical values.

Local suite: 242 passing tests (8 new MC-01 reconciliation tests).

## MC-01 embodied advancement: Realms 14–18

The recovered MC-01 benchmark ranges now inform explicit conventional meridian and Vital Gate requirements for Physique Integration, Golden Body, External Force, Martial Intent and Intent Manifestation. The optional embodiment configuration uses the recovered lower bounds and requires the middle chamber, plus the upper chamber for intent. Physique integration grows shared HP and reserve without erasing injury or refilling force. Golden Body absorbs a configured bounded amount of classified kinetic damage per effect, not magical damage or training backlash. Each of the three external/intent capabilities requires separate technique mastery and a paid advancement action; compatible applications use the existing technique transaction, with native expenditure on failure as well. Legacy prototype manifestations remain usable on their original laws but cannot stack with the new embodiment profile. No existing campaign is migrated. Reference ranges for realms 19–23 are retained, but these and realm 24 remain unimplemented. See the recovered design record for provenance and open calibration. Exact per-path anatomy, physiological scaling and direct opposed combat remain outstanding.

Local suite: 250 passing tests (8 new embodiment tests).

## MC-01 apex advancement: Realms 19–24

An optional apex profile extends embodiment with six separately mastered and demonstrated capabilities. Recovered anatomy minima gate realms 19–23. Martial Domain activation consumes Vital Force and creates a timed, location-bound field; domain and sovereignty applications require the field for the entire action. Martial Soul provides bounded spiritual damage resistance. Heavenly and Primordial Physique increase shared HP capacity and reserve while preserving injuries and resource deficits. Worldborne Body requires an established realm and reduces environmental damage only there. Primordial Physique requires complete conventional meridian refinement as a provisional reconstruction, not a recovered benchmark. These are executable advancement foundations, not complete high-realm personal laws, spiritual identity, realm construction, or opposed combat. No campaign migration.

Local suite: 258 passing tests (8 new apex tests).

## MC-01 aptitude families, functional anatomy and constitution gifts

Optional aptitude profiles store five correlated native family grades in the existing private living-actor potential owner, derived once from the broad martial grade and a focus, chosen explicitly at initialization or drawn with the saved RNG. Assessment exposes the grades. Different families govern conditioning, opening and integration of anatomy, circulation and refinement, adaptation and technique practice. No grade gates a realm. Functional anatomy definitions require specified open structures and refinement, can enhance circulation and gate compatible activities without adding a second action owner. Expressed native constitutions can grant paid additional chambers or timed shared HP regeneration; extra trait-gated pathways remain outside conventional realm counts. Test configurations demonstrate the Nine Heavenly Dantian Constitution, Eternal Phoenix Marrow and Thousandfold Heavenly Meridian Body. Gifts consume Vital Force, require their own prerequisites and cannot be used by ordinary actors. All examples use provisional values, not recovered complete Supreme specifications. Birth apparitions, further Supreme gifts, precise canonical individual anatomy, physical scaling and combat are outstanding. No campaign migration.

Local suite: 268 passing tests (10 new identity tests).

## Supreme birth, probabilistic inheritance and structural integrity

Family-specific laws can use a certain transmission or an integer chance in basis points (1–9999). Eligible identical parental laws produce one draw per constitution per child, with conflicting grants rejected; dormant inherited traits are still separate from expressed capabilities. The existing campaign RNG and GM transaction own the draw and replay. Additive `supremeInheritances` definitions classify innate constitutions across native systems, and `birthRegions` assign disjoint established regions to location IDs. Introducing a classified innate Supreme newborn (age zero) immediately records a nature-specific apparition at the current world time and grants the anonymous regional fact to extant eligible witnesses. Private birth provenance is GM-only. Older historical actors and acquired traits do not emit birth apparitions. A classified innate actor introduced through GM registration requires a lifecycle record; a newborn requires regional visibility. This is a birth-registration foundation, not pregnancy, conception, demographic simulation or automatic divine intervention. Existing actors are not retroactively modified.

Heaven's Unbroken Body has a configurable reconstructed structural integrity gift: paid timed activation prevents one classified kinetic injury within a configured damage limit, without reducing HP damage or preventing death. Failed activation spends force; expiry and other damage classes bypass it. Exact original probabilities, manifestation text, ward calibration and the remaining six named martial Supreme mechanics are unrecovered or unfinished. No campaign migration.

Local suite: 277 passing tests (9 new tests).

## Six further Supreme martial capability foundations

The remaining recovered Supreme names now have distinct optional reconstructed gifts. Primordial Heavenly War Body converts bounded surviving kinetic HP loss into Vital Force once per paid activation; World-Bearing Titan Body enables explicit load-gated contextual actions; Eyes of the Martial Origin enable resolution of analyses based on known observations, with no automatic knowledge; Void Emperor Physique manifests finite magical absorption; Myriad Weapon Sovereign Constitution transfers practice once from a compatible proven technique without skipping knowledge or demonstration; Primordial Adaptive War Body attunes to a survived environmental or spiritual exposure, then resists that class until expiry. All use the existing constitution, Vital Force, health, knowledge, action and chronology owners. No campaign migration or assertion of recovered original numerical specifications. Load values and hazard classes are coarse; no full equipment, combat, physical force, technique observation or autonomous adaptation simulation. All ten recovered names now have tested configurable capability examples, not complete production definitions.

Local suite: 285 passing tests (8 new tests).

## Graded inheritance ecosystem and lower martial lineages

### Personal inheritance in current and returning campaigns

The eight personal laws share inherited provenance and the existing native training gateway. Godhood, species ancestry, spirit forms and beast lineages retain their separate owners. No registration, additional draw or transformation of a saved law is required on load.

- Use `node gm-turn.mjs SAVE.json CAMPAIGN brief` with `{"actorId":"a","selection":{"lineageActor":"a"}}` to read one practitioner's private inheritance record. A GM may select an NPC. See [Inherited constitutions and bloodlines in play](NARRATIVE_STANDARD.md#inherited-constitutions-and-bloodlines-in-play).
- Check `nativeProgressionReport` for the executable offer. A deliberate initiation needs personal knowledge of a method. The shared foundation checks inherited origin, enrolled law, native minimum and actual practice. Outside Martial, affinity practice, assessment or exceeding the minimum supplies the additional evidence. Each contributes once to the personal base difficulty. Canonical non-Supreme Martial constitutions can attempt expression after their own tissue proofs. Supreme Martial inheritances retain Vital Awakening. An existing local initiation keeps its own requirements. Hidden subjects stay out of the player offer. The same planners decide personal and independent activity.
- Existing ordinary and Supreme gifts still apply. Common and Uncommon traits support matching work. Rare and Exceptional traits add conditional responses. Legendary through Supreme entries have earned evolution routes. Each response uses its native training, reserves, proven work, anatomy and permissions. Look up effective Martial stages with `martialArchitecture(law,id)`, including for laws saved before the nine additional routes. Effects of a paid activation use the existing gift state. Save only normal native results.
- A Martial brace applies after innate resistance and spends at most one charge per contact. Arcane weaves can draw on related proven spells. Soul study can carry existing practice between structures. Runic drafting can reuse a maker's proven glyphs. The remaining four disciplines share a response dispatcher with distinct action families, including spatial anchoring, living tissue repair, covenant conduits and sacred intercession. A family response cannot independently grant a proof or choose another participant.

The current catalogue contains 457 personal entries. Exactly 196 have Legendary, Heavenly, Divine or Supreme grade. The lower 261 retain grade and family benefits without a separate evolution ledger. Balance numbers are tuning decisions.

### Awakening and understanding

All 457 personal constitutions and bloodlines use the same settlement hook for players and NPCs. The bearer’s own law supplies eligibility and the named upper-grade condition. The private lineage brief supplies the stable `trait` key. Use the [GM guidance](NARRATIVE_STANDARD.md#three-awakening-routes) to judge individual cases. Keep the following commands private.

A real change of native attainment or a matching milestone can cause a natural response. A serious matching impact, fulfilled transfer or substantial sacred healing can stimulate the recipient. For automatic harm checks the default threshold is the greater of two HP and one tenth of maximum HP, rounded up. A matching injury or native trauma can also count. For the exceptional difficulty trigger the check must have required a natural roll of at least 15. Preparation and any named condition still matter. A spontaneous response uses the bearer’s own attribute and proficiency against the personal DC. Certain outcomes consume no draw. An uncertain response uses one campaign d20. An involuntary reaction adds no voluntary rite cost or time. A deliberate initiation uses its original native payment and resolution, including on failure.

Use one authenticated `gm-register` per judgement with only `lineageJudgement` in `inputs`. An illustrative input for an existing local target follows.

```json
{"lineageJudgement":{"actorId":"a","trait":"arcane-heritage-affinity-rare","kind":"stimulated","targetId":"study-flame","intent":"cultivate-arcane","basis":"The wick holds an ancestral spark and answers the student’s flame.","adjustment":-1}}
```

Use `natural` or `stimulated` to recognise a particular successful event. The optional adjustment changes the response DC by −3 through +3 with a floor of 5. Use `stir` for signs alone and `defer` to suppress an inappropriate automatic response. The default initiator is the bearer. Specify `initiator` for an actual outside contact, for example the attacker. A cue binds the registered target, intent, place and bearer to that initiator’s next committed non-wait action. Intervening clock cuts and other actors do not consume it. A mismatch spends it without applying the special ruling. A separate cue for the same bearer and trait supersedes it. No cue commands an NPC or substitutes for a required agreement. Do not add a cue to an ordinary deliberate initiation.

For understanding, cite a real fact already held by that bearer, for example after an ordinary lesson and revelation.

```json
{"lineageJudgement":{"actorId":"a","trait":"arcane-heritage-affinity-rare","kind":"instruction","fact":"fact-wick-lesson","basis":"The tutor taught the student how to start and stop the initiating breath."}}
```

Use `instruction` for an understood initiation method, `identify` for a reliable identification and `control` for demonstrated intentional use after awakening and identification. Control needs separate evidence from the initiation lesson or diagnosis. The GM judges what an existing fact establishes. A private judgement grants no world knowledge. Persist actual discoveries with the ordinary fact and knowledge systems. A GM batch returns private changes on the affected step and stops before further commands on player awakening. Use the latest private `awareness.last` for later review. Older expressed traits keep their access. There is no migration or replay of earlier events.

### Historical catalogue foundation

The shared optional inheritance catalogue distinguishes Common, Uncommon, Rare, Exceptional, Legendary, Heavenly, Divine and Supreme innate constitutions; ordinary physiology has no special trait. Grade is separate from aptitude and native advancement. Additive population pools draw a grade first and a weighted trait within it, using the campaign RNG. The candidate ordinary-population distribution gives Supreme one birth per million draws per pool; family and exceptional origin rules remain separate. Only new actors can receive a population draw, once per native law; family-transmitted traits take precedence and governed family traits cannot be randomly granted after failed transmission. New parents and their descendants must be introduced in separate batches when generating parental traits. Graded Supreme definitions must agree with the birth-apparition registry. Expressed grades are visible to the owner, dormant origins and draw records remain private.

The exported `martialHeritage()` builder supplies 48 lower-grade native definitions across 12 branches, with action-specific aptitude-independent learning/control, reserve and bounded typed protection. New laws may include these entries; existing laws are not rewritten. Strongest matching passive inherited resistance applies once, and training damage bypasses it. The catalogue can grow beyond the old 100-trait per-law limit (now 4096). These are a starter catalogue and provisional rarity/effect calibration, not the full requested population of inheritances or final Supreme scaling. All ten prior Supreme examples remain intact; extraordinary structural effects require further deepening. Other native systems can register their grades and pools, but their actual abilities still need native implementation. No campaign migration.

Local suite: 293 passing tests (8 new inheritance tests).

## Permanent constitutional architecture

New MC-01 laws may opt into sequential, paid anatomical transformations with demonstrated realm, refined-pathway and formed-chamber prerequisites. These transformations preserve health deficits and injuries, do not refill Vital Force, and grant no realm or aptitude. An evolved constitution may unlock new trait-exclusive pathways, lower compatible technique expenditure (strongest discount, minimum one), or explicitly restore one eligible existing structural injury without restoring HP. The `deepenMartialLaw` builder binds three upper-grade and three Supreme examples to a new law: Mountain Load Lattice, Solar Marrow Furnace, Heavenly Breath Loop, Eternal Phoenix Marrow's two regenerative architectures, Nine-Sea Confluence, and Thousandfold's two branching architectures. Nine-Sea Confluence requires all three conventional and six additional chambers; the new twelve example pathways remain outside conventional counts. These are provisional reconstructed examples, not the final full Supreme catalogue, anatomy or balance. Existing laws and campaigns are unchanged.

Local suite: 302 passing tests (9 new architecture tests).

## Supreme constitutional laws

The optional `deepenSupremeLaw` builder adds two paid transformations each for the remaining seven Supreme martial examples. Completing both unlocks a persistent law: repeated surviving damage conversion, direct paid load or insight invocation, assimilation of absorbed magic, compatible first-study weapon memory, retained exposure adaptation with force expenditure, or automatic paid structural protection. These are reconstructed capabilities with provisional costs and bounded effects, not recovered final Supreme specifications. No rank, knowledge or mastery is granted automatically. Existing laws and campaigns are unchanged.

Local suite: 310 passing tests (8 new Supreme law tests).

## SC-01 soul cultivation foundations

The recovered eighteen transformation names and 268 conventional spiritual positions are preserved. The first eight transformations have executable sequential proofs, with distinct Origin Seed awakening, perception study, facet fortification, resonance formation, finite essence condensation, core formation, inner palace anchoring and refinement. Candidate dependencies link facets, channels, nodes, anchors and veils. Soul Units replenish through meditation; Soul Essence transfers from finite registered sources and is consumed separately from SU by structural proofs, including on failure. Fortification increases coherence capacity; spiritual HP damage reduces coherence first, then identity integrity and consciousness. Stabilization restores coherence only. Paid perception uses contextual observations and normal discovery, not unrestricted knowledge. Native potential and inherited trait expression reuse living-actor ownership and NPC actions use the existing scheduler. Existing campaigns are unchanged. Exact topology, thresholds and resource values are provisional; authority is reserved, and transformations 9–18, disembodied existence, soul techniques, deeper aptitudes and the full Soul inheritance catalogue remain unimplemented.

Local suite: 319 passing tests (9 new soul tests).

## SC-01 projection through dominion

New soul laws can opt into `candidateSoulLaw(true)` for transformations 9–12. A formed Soul Veil and opened anchors enable paid local projection, incarnation, split presence and domain demonstrations, followed by separate SU/Essence-funded proofs. Each presence is time-limited and bound to the actor's location; incarnation and multiplicity require distinct simultaneously active anchors. Manifestation-specific contextual actions require the earned transformation and an active presence for the whole action. Dominion grants a bounded authority modifier only to qualifying domain applications. All presences share one actor, health, knowledge, consciousness, resources and clock. Incarnation is a local spiritual manifestation, not a separate controllable body or possession; multiplicity does not grant parallel actions. Original numerical requirements were not recovered; configuration is provisional. Transformations 13–18, remote projection, independent soul survival, domain opposition and soul inheritances remain outstanding. Legacy eight-stage laws and existing campaigns are unchanged.

Local suite: 325 passing tests (6 new manifestation tests).

## SC-01 apex transformations

New laws may opt into `candidateSoulLaw(2)` for all eighteen recovered transformations. True Soul integrates identity through the second veil and active dominion, then permits paid identity repair without HP restoration. Undying Soul establishes a local existence anchor using the third veil; actual bodily death at the anchor can preserve the soul if SU, coherence, integrity and consciousness remain sufficient. Only pure, knowledge-constrained spiritual investigations remain possible after death, from the retained finite SU reserve; mortal actions, body movement and estate ownership are not restored. A linked divine identity disables disembodied actions. Sovereign Soul enhances domain authority after demonstration; World Soul binds to an established realm; Astral Soul traces a known link from another established realm to that bound realm for pure contextual investigations, without moving the body. Primordial Soul requires all 268 conventional structures and can expend SU to resist spiritual coherence loss, not bodily HP damage. All numerical requirements and mechanics here are provisional reconstructions. Independent vessels, unrestricted astral movement, soul combat and postmortem replenishment remain outstanding. No existing law or campaign migration.

Local suite: 333 passing tests (8 new soul apex tests).

## SC-01 aptitude and spiritual inheritance foundations

Optional soul laws support nine correlated aptitude families stored in shared private potential records; the same broad grade can produce different action modifiers and development efficiency. Assessment reveals the family profile without changing it. `soulHeritage()` supplies 34 lower-grade constitutions across seven grades and nine spiritual branches, with specialised learning/control, SU reserve, essence capacity and coherence effects. Three recovered Supreme Souls have distinct provisional gifts: Eternal Lotus Soul repairs identity and consciousness at an early transformation through paid SU and essence; Primordial Unbroken Origin spends SU on identity-only spiritual damage protection; Heaven-Devouring Soul Core converts finite Soul Essence into SU. The builder provides matching catalogue and birth-apparition classifications, for registration in new laws. All thirteen recovered Supreme names are retained; ten remain unimplemented. No grade caps advancement, no body HP restoration or independent turn is granted, and no campaign is migrated. Exact original aptitude distributions and Supreme abilities remain unrecovered.

Local suite: 341 passing tests (8 new soul identity tests).

## Four further Supreme Soul capabilities

The optional `soulHeritage(true)` catalogue adds Soul of Ten Thousand Minds, Heaven's Eternal Archive, Eyes of the Eternal Soul and Sovereign Resonance Heart. Parallel contemplation develops an eligible spiritual study while restoring coherence, within the same paid action. The archive engraves already-known facts in finite private memory slots and supports contextual applications requiring those engraved observations. Eternal Eyes provides paid enhanced spiritual analysis, not automatic knowledge. Resonance Heart expends SU on actual spiritual strain before coherence loss, without healing physical HP. Each uses shared actor, knowledge, chronology and resource ownership, and the shared Supreme birth classification. Original detailed abilities are unrecovered; these are provisional capability examples, not final constitutional architectures. Six recovered Supreme Souls remain unimplemented. Existing laws and campaigns are unchanged.

Local suite: 348 passing tests (7 new tests).

## Complete Supreme Soul capability catalogue

The opt-in `soulHeritage(2)` builder now includes all thirteen recovered Supreme Soul names and corresponding birth-apparition classifications, alongside 34 lesser constitutions. The six new reconstructed gifts support a prepared known-realm astral connection, early local anchored incarnation, single-use dream interpretation, early anchored survival after bodily death, realm-rooted coherence recovery during finite essence gathering, and time-limited facet-based spiritual sovereignty. Preparation costs SU and Essence; contextual uses pay SU, and dream preparation is consumed even on failed resolution. Survival does not restore bodily actions, and remote actions are restricted to pure contextual investigations. Register the larger catalogue in a separate batch from laws, actors and targets to respect the existing registration limit. Earlier builder configurations and campaigns are preserved. These are provisional capabilities, not complete original abilities or final Supreme architectures.

Local suite: 356 passing tests (8 new tests).

## Supreme Soul constitutional evolution foundations

New soul laws may opt into `deepenSoulLaw` after installing their inheritance traits. Four Supreme Souls gain two permanent, sequential transformations gated by existing spiritual anatomy, transformation proofs and actual SU/Essence expenditure. Eternal Lotus repairs coherence even after total coherence collapse if identity and consciousness survive; Primordial Unbroken Origin arrests otherwise complete identity loss by spending finite Essence, leaving critical integrity; Heaven-Devouring Soul Core expends stored Essence against spiritual strain rather than bodily HP; Heaven's Eternal Archive engraves newly resolved soul-assisted discoveries at additional SU cost, respecting its finite archive capacity. These capabilities do not grant transformation ranks, revive bodies or create knowledge. They are provisional reconstructions, not final recovered specifications. Nine Supreme Souls and deeper lesser architectures remain outstanding. Existing laws and campaigns are unchanged.

Local suite: 363 passing tests (7 new architecture tests).

## Four further permanent Supreme Soul laws

The opt-in `deepenSoulLaw(l,true)` extends the four existing architectures to eight. Myriad Consciousness Palace combines eligible study with coherence recovery and bounded SU circulation from its paid contemplation; Sovereign Harmonic Circuit restores coherence from completely resisted spiritual strain at its existing SU cost; Living Soul Tree converts part of newly gathered finite Essence into identity and consciousness repair at its bound realm; Deathless Origin Wheel permits a genuinely retained Soul Beyond the Cycle to convert remaining Essence into SU after bodily death. The last action is pure, finite, requires the evolved trait and retained identity, and never restores bodily actions or changes death, estate or divine-link rules. Earlier four-law builder and existing campaigns remain unchanged. Five Supreme architectures remain outstanding. Names, thresholds and effects are provisional reconstructions.

Local suite: 369 passing tests (6 new tests).

## Complete Supreme Soul architectural evolution

The opt-in `deepenSoulLaw(l,2)` builder supports all thirteen Supreme Soul architectures. Boundless Astral Bridge supports reverse investigation across the prepared realm pair with known destination evidence. Myriad Presence Network permits pure remote spiritual inquiry through an existing timed manifestation at its original location, not another actor or physical vessel. Enduring Dream Palace supports two paid attempts from one preparation, consuming a charge on failure as well as success. Origin Gaze Lattice substitutes two coherence per missing SU, preserving positive coherence. First Spirit Firmament applies bounded facet-based authority to ordinary pure spiritual investigation for the duration of its local field, without stacking modifiers. All remain knowledge-constrained and grant no native rank. Earlier builder options and campaign laws remain unchanged. Detailed names, costs and effects are provisional, not recovered canon.

Local suite: 375 passing tests (6 new tests).

## Upper-grade lesser Soul architectures

The opt-in `deepenSoulLaw(l,3)` builder adds seven two-stage lesser constitutions to the thirteen Supreme architectures, preserving earlier options and catalogue grades. Celestial Origin and Star Reservoir expand coherence and Essence capacity without refilling; Divine Origin repairs consciousness during paid stabilization; First-Origin Vessel spends SU to mitigate nonterminal identity overflow; Heavenly Essence converts a bounded part of newly gathered Essence into SU; Divine Essence Sea expands SU capacity and consumes Essence for coherence recovery during meditation; Heavenly Harmony reduces ordinary perception cost by one SU, never below one. All effects require earned architecture and use existing actor, resource and resolution ownership. No new grade, rank, survival exception or knowledge bypass is granted. These are provisional candidate mechanics, not original recovered specifications. Lower-grade catalogue breadth, combat calibration and deeper lesser evolution outside these seven remain open. No campaign migration.

Local suite: 384 passing tests (9 new tests).

## Arcane Cultivation: Circles 0–5

The recovered expanded ladder names all 21 Circles from Spark (0) to Absolute Magus (20). Optional `candidateArcaneLaw()` laws implement the first six through High Magister. The existing actor mana balance is the sole MU reserve; native capacity grows without refilling, and circulation restores its deficit. Core ignition and sequential channel, node, junction, affinity and formation development support paid advancement alongside proven spells of increasing complexity. Registered spells are composed from exactly one essence, one form and optional distinct modifiers; learned principles, known manual, derived MU cost, complexity, throughput and practice precede separate proof. Contextual casting pays the derived cost on success or failure, and failed practice or casting reduces stability. NPC cultivation uses the same resolver. Exact anatomy totals, numerical calibration and component catalogue are provisional; sustained spells, range and duration effects, opposed combat, inheritance, higher Circles and Sovereign Manifestations are not yet implemented. No campaign migration.

Local suite: 393 passing tests (9 new arcane tests).

## Intermediate Arcane Circles 6–10

The opt-in `candidateArcaneLaw(true)` extends the recovered Circle names through High Sage without changing legacy six-Circle laws. Five new structural bands add 25 positions to the existing core and early 25 structures. Grand Magister requires paid external-field attunement; Archmage requires a proven two-essence spell; Grand Archmage requires successful use of a prepaid timed sustained spell; Sage requires paid refinement of a proven spell circuit; High Sage requires successful field-assisted application of a refined high-complexity spell. Composite patterns derive available applications and mana cost from their components and select one application per action. Sustained spells and fields remain location- and duration-bound; refined circuits reduce only their own casting costs. All casting and cultivation share actor mana, chronology, context and resolver; failed attempts pay costs and may reduce stability. Requirements and calibration are provisional reconstructions. Range beyond the current location, general spell opposition, advanced Circles, Sovereign Manifestations and arcane inheritances remain outstanding. No campaign migration.

Local suite: 400 passing tests (7 new intermediate Arcane tests).

## Advanced Arcane Circles 11–15

The opt-in `candidateArcaneLaw(2)` adds five structural bands (76 positions including the core), integrated refined spell circuits, three-essence composition, local timed Release and Domain manifestations, and field-Release convergence. Advancement requires separate paid demonstrations using proven spells of sufficient complexity. Release is spell-bound; Domain can support other integrated spells within the anchor spell's application scope. Effects use the shared mana balance, clock, contextual resolver and knowledge restrictions; manifestation modifiers do not stack with the external field modifier. New spells and contextual targets can be registered at runtime without scenario-specific code. Earlier six- and eleven-Circle laws remain unchanged. All new numerical and structural requirements are provisional; World manifestation, Circles 16–20, opposed authority and broader spell interactions remain open. No campaign migration.

Local suite: 407 passing tests (7 new advanced Arcane tests).

## Arcane apex Circles 16–20

The opt-in `candidateArcaneLaw(3)` completes the 21 recovered Circle titles with 101 candidate conventional structural positions. Sovereign Magus requires a paid World manifestation anchored to an existing realm and demonstrated compatible casting. Astral Magus requires a known linked realm and successful pure remote inquiry; this does not move the actor or permit remote physical actions. World Magus binds the existing realm through an integrated circuit, enabling paid World renewal without an active Domain. Realm Magus forges and demonstrates a single application-scoped Personal Law; Absolute Magus unifies it through an integrated high-complexity circuit and completed anatomy, improving scoped casting efficiency. World fields remain time-bound and share mana, chronology, knowledge and contextual resolution. Runtime-created spell definitions use the same rules. Existing earlier law configurations remain unchanged. Exact structure counts, thresholds, effects and durations are provisional. Unrestricted world creation, general spell opposition, broader range and Arcane inheritances remain open. No campaign migration.

Local suite: 415 passing tests (8 new apex Arcane tests).

## Arcane aptitude and inheritance foundations

The opt-in `withArcaneIdentity(candidateArcaneLaw(3))` builder adds seven correlated aptitude families and 36 candidate constitutions (31 lower-grade, five Supreme). Talent profiles affect native learning and resolution without imposing a rank ceiling. Inherited traits remain dormant until paid expression; capacities change without refilling mana. Infinite Astral Mana Heart increases circulation and capacity, Heaven's Perfect Circuit improves casting economy, Myriad Element Origin aids essence study and composite casting, Eyes of the First Arcana improves knowledge-constrained contextual casting, and World Devouring Mana Core absorbs finite registered mana stock. The shared inheritance catalogue, birth apparitions, resources, time and action resolver remain authoritative. All names of the seven families and five Supreme inheritances are recovered; their numerical effects and lesser catalogue are provisional reconstructions. Architectural evolutions and broader spell interactions remain outstanding. Existing law configurations are unchanged; no campaign migration.

Local suite: 423 passing tests (8 new Arcane identity tests).

## Supreme Arcane architectural evolution

The opt-in `deepenArcaneLaw(withArcaneIdentity(candidateArcaneLaw(3)))` adds two paid structural stages to each of the five Supreme Arcane inheritances. Perpetual Astral Circuit renews live local manifestations at a mana cost within their existing duration bounds; Heavenly Circuit Concordance transmits refinement between compatible proven spell patterns; Myriad Essence Constellation comprehends multiple eligible essences from a known manual; Living Formula Observatory comprehends eligible form and modifier principles from a known manual; World Assimilation Crucible consumes finite absorbed mana stock to repair stability even at full reserve. All preserve existing spell mastery, authority scope, knowledge, resource, action and Circle requirements. Earlier laws remain unchanged. Names, requirements and effects are provisional. Lower-grade evolution and general magical opposition remain open. No campaign migration.

Local suite: 431 passing tests (8 new Supreme Arcane tests).

## Higher-grade Arcane constitutional evolution

The opt-in `deepenArcaneLaw(l,true)` builder adds five lesser architectures to the existing five Supreme architectures. Celestial Circulation Heart expands capacity and diverts a portion of actual circulation into stability recovery. Heavenly Reclamation Sea expands capacity and ends a paid local field to reclaim bounded mana once. Divine Origin Anchor expands capacity, supports paid stability restoration and permits explicit emergency ordinary casting at zero stability for additional mana; successful casting restores one stability. Heavenly Learning Current combines bounded circulation with partial study of one eligible essence from a known registered manual. Sovereign Attunement Matrix tunes one proven essence to reduce ordinary single-essence casting cost. All require two paid structural stages and preserve existing proof, knowledge, action and mana ownership. No Supreme gift, rank or grade is granted. Earlier law configurations remain unchanged. Names, thresholds and effects are provisional candidate reconstructions. General magical opposition and broader catalogue development remain outstanding. No campaign migration.

## RA-01 Runic Artifice foundations

The optional Runic law introduces five candidate Orders of the recovered sixteen, 144 candidate roots in twelve families and 64 candidate modifiers in eight families. Ordered root/modifier grammar derives load, mana, applications and wear; material tolerance and affinity and finite core throughput constrain construction. Glyph study, draft, practice, paid inscription and successful contextual activation earn distinct Order proofs. Inscription consumes existing inventory items on attempt; site-bound artifacts persist independently of their creator's mana and charged cores store only transferred actor mana. Failed use expends mana or charge and wears the inscription. Runtime-registered patterns and sites use the same resolver and knowledge constraints, with NPC scheduling and journal replay. Range, duration and capacity modifiers are reserved for later Orders; higher Orders, portable/transferable artifacts, repair, coupled arrays, industrial constructs, rift infrastructure, Architectural Authority and inheritance are not yet implemented. Exact original ladder and glyph catalogue were unrecovered; names, families, requirements and numerical effects are provisional. No campaign migration.

Local suite: 447 passing tests (8 new Runic tests).

## Intermediate RA-01 Orders 6–10

The opt-in `candidateRunicLaw(true)` extends the five foundational Orders through Infrastructure Architect. The five new proofs require successful repair of a proven inscription, accepted transfer of a proven portable artifact, successful linked-core activation, extended range or duration operation, and a proven three-root networked pattern with expanded core charging. Creator evidence survives transfers; portable core artifacts follow the current owner and can be operated by non-practitioners using finite prepaid charge. Offers require separate recipient acceptance, including autonomous NPC acceptance. Repairs consume shared inventory material and mana on attempt; same-location fixed core links support explicit charge transfer and single-hop networked activation without creating energy. Range is provisionally measured against known directed travel-route seconds; duration increases operation time, mana and wear; capacity increases storage but not throughput. Grades derive from pattern complexity and do not replace material constraints. Runtime definitions use existing contextual resolution. Full multi-hop routing, autonomous production, artifact sales and estate integration, Architectural Authority and Orders 11–16 remain open. Names, thresholds and effects are provisional; existing campaign laws are unchanged. No migration.

Local suite: 455 passing tests (8 new intermediate Runic tests).

## Advanced RA-01 Orders 11–16

The opt-in `candidateRunicLaw(2)` adds six Orders through Supreme Architect. Multi-hop routing moves finite charge through a bounded chain, wears each participating inscription on attempt and respects throughput. Coordinated arrays expend charge and integrity at both compatible core inscriptions for one contextual resolution. Commissioned fixed constructs can be operated by a specifically authorized independent NPC using its existing scheduler, even while the creator is elsewhere. Realm relays require existing fixed endpoints in distinct registered realms, known endpoint evidence and finite charge at both ends; remote inquiry cannot disclose unrelated facts or move the actor. Paid timed Architectural Authority is application-scoped and requires additional core charge on use; its final proof combines authority with a four-root coordinated array. Sovereign artifact grading reflects native pattern complexity. These are reusable foundations, not independent construct minds, unattended industrial production or unrestricted realm creation. Exact original ladder and detailed mechanics are unrecovered; names, thresholds and effects are provisional. Earlier law configurations remain compatible. No campaign migration.

Local suite: 463 passing tests (8 new advanced Runic tests).

## RA-01 grouped aptitudes and inheritance foundations

The opt-in `withRunicIdentity(candidateRunicLaw(2))` adds seven correlated aptitude families, 35 lesser constitutions and six Supreme inheritance candidates. The recovered Living Codex of Creation studies multiple eligible glyphs from a known registered manual without granting mastery. Five provisional Supreme identities provide one explicitly adapted material family at extra load and wear, faster inscription practice, lower linked-core activation expenditure, more efficient NPC commissioning and operation, and longer scoped Architectural Authority. All use existing native proof, material, mana, charge, knowledge and actor ownership. Supreme birth registration uses the shared grade-first population pool and regional apparitions; aptitude assessment and inherited expression are paid native actions. No talent ceiling or automatic Order advancement is granted. Only the Living Codex name and heavenly rune-pattern apparition concept were recovered; the remaining names, aptitude groupings, effects and numerical requirements are provisional. Architectural evolutions, broader catalogue and autonomous production remain open. Earlier laws are unchanged; no campaign migration.

Local suite: 472 passing tests (9 new Runic identity tests).

## Supreme Runic constitutional evolutions and Eternal Foundry

The opt-in `deepenRunicLaw(withRunicIdentity(candidateRunicLaw(2)))` builder adds six permanent two-stage Supreme architectures. Advancement requires expression, paid mana and existing native artifact proofs. Living Codex Constellation completes eligible glyph studies from known manuals; Myriad Material Crucible supports two adapted root families with extra load and wear; Perfect Inscription Loom transfers compatible practice but requires final practice; Boundless Resonance Bridge moves finite charge between local proven cores without a permanent link; Foundry of Ten Thousand Forms constructs two independently mastered fixed patterns within an active Eternal Foundry; Everlasting Architect Seal renews active scoped authority at a mana and core-energy cost. The recovered Eternal Foundry is represented by a timed workshop foundation available to qualified artificers with a proven commissioned construct, supporting paid paired repairs. Construction consumes real inventory materials, mana and anchor energy on attempts; outputs are uncharged and unproven. No extra action owner, automatic mastery or rank, autonomous factory or unrestricted material creation. Only the Eternal Foundry workshop concept and Living Codex identity are recovered; detailed evolution names, conditions and effects remain provisional, including the implementation of Foundry of Ten Thousand Forms. Earlier laws remain unchanged. No campaign migration.

Local suite: 482 passing tests (10 new Supreme Runic evolution tests).

## Higher-grade Runic constitutional evolution

The opt-in `deepenRunicLaw(l,true)` builder adds seven upper-grade architectures to the existing six Supreme architectures, with two paid stages and earned native artifact evidence. Celestial Script Lattice studies one known-manual root; Heavenly Modifier Archive studies one known-manual modifier; Divine Glyph Sanctuary completes one eligible selected glyph from a known manual. Celestial Restoration Lattice increases ordinary repair restoration; Heavenly Material Loom reduces repair mana without removing the material requirement; Sovereign Inscription Circuit improves modified-pattern practice; Celestial Flow Circuit reduces ordinary single-root direct mana expenditure but not stored core charge. No automatic knowledge, pattern mastery, Order advancement or Supreme gift. New names, effects and calibration are provisional. Existing laws remain unchanged. No campaign migration. Nine local focused Node tests and isolated evolution-module checks passed; full repository regression and new end-to-end tests are not yet executed in this workspace.

## Runic industrial production and portable artifact lifecycle

The opt-in `withRunicIndustry(candidateRunicLaw(2))` builder (also compatible with identity/evolution builders) enables owner-authorized production on proven commissioned fixed constructs at Order 13. Each authorized recipe is tied to a supported root application and a bounded batch size (1–4); the owner may revoke authorization. Owner or assigned independent NPC operates it through the existing Runic action transaction, spending the operator's existing recipe inputs and retaining reusable tools; qualification and overflow checks are shared with ordinary craft. Every attempt spends finite core charge and integrity, and only resolved success produces successful outputs (failure uses the registered failure outputs). No background production, duplicate mana balance, automated procurement or free materials. Portable artifacts support separate fixed-price offers, cancellation, exact-price acceptance and conserved coins. Free transfer cannot bypass a priced offer. Opted-in portable artifacts pass through the existing estate settlement without losing maker evidence, charge or integrity; fixed infrastructure remains unresolved. Existing campaigns are unchanged. New batch limits, thresholds and authorization rules are provisional. Eight focused native-module tests passed using the fetched published source in a JavaScript execution harness (Runic planning/application, shared crafting, qualifications, failure costs, paid sale and estate). Five additional full-engine trajectory tests were added, but the complete Node regression and those trajectories have not been executed in this session.

## Runic institutional enterprises and production networks

The optional `withRunicEnterprise(withRunicIndustry(candidateRunicLaw(2)))` builder permits owner-offered and independently treasury-manager-accepted facility agreements. Fixed title and maker evidence remain unchanged. Agreements specify one member role and per-successful-unit wages from the shared treasury. Local site stock accounts hold real inputs, tools and outputs; workers spend finite facility charge and integrity. Members can contribute stock or personal mana, and qualified artificers can maintain facilities. Treasury members can withdraw, buy/sell at registered local external vendors, and ship stock between active same-organisation facilities. Remote freight requires an existing simple directed route, pays route mana/time plus loading time and moves the acting character through the shared movement owner. Membership and role credentials are checked at action time; closure requires empty stock and personal production cannot bypass the agreement. Accepted operation survives the owner's death without fixed-title transfer. No unattended automation, new resource ledger, cross-organisation freight, automatic procurement or campaign migration. Terms and limits are provisional. Full regression remains outstanding.

Focused source-module regression: 27/27 passing in the JavaScript harness (9 upper-grade, 8 industry, 10 enterprise). Two full-engine NPC/treasury/freight trajectories added but not executed here. The complete Node.js regression suite is still outstanding.

## Runic advanced infrastructure and public utilities

Opt-in `withRunicInfrastructure(withRunicEnterprise(withRunicIndustry(candidateRunicLaw(2))))` adds finite, local heating/cooling, lighting, air, water and preservation service capacity on accepted institutional facilities. A treasury manager opens or closes service; an authorized operator can replenish matching terms. Each activation pays derived core charge and wear for up to four service units; capacity expires 60 world seconds after successful supply. Unused expired/closed capacity is lost, not refunded. Consumers of explicitly registered ordinary craft or contextual actions spend capacity and any exact tariff from personal coins to the operating treasury on either outcome. Insufficient supply, expiry during action, damage, wrong location, wrong tariff and insufficient funds block use. Public local views expose service availability, not private warehouse stock. Linked-core distribution between accepted facilities of one organisation uses existing directed donor links locally or proven known realm links remotely, bounded by throughput and capacity, with explicit energy loss and wear. Failure loses transmission energy and wear without delivering charge. No rank evidence granted, background simulation, automatic demand, municipal tax, or campaign migration. Candidate values and service catalogue are provisional.

Infrastructure focused source-module regression: 37/37 passing in the JavaScript harness (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure). Two additional full-engine utility/context/crafting/replay trajectories are published but unexecuted in this session. The complete Node.js regression remains outstanding.

## Runic grand formations and territorial engineering

Optional `withGrandFormations(withRunicInfrastructure(...))` coordinates three to five proven commissioned institutional installations in one registered location, connected by earned directed donor links to one anchor. A treasury manager with Order 14 and anchor mastery establishes a ward or engineering formation using one actual warehouse material per node and personal MU. Authorized qualified operators activate it for 120 world seconds by spending derived core charge/wear at every node. Any damaged, depleted, expired or disconnected node interrupts usable service. A node belongs to only one formation; enterprise closure is blocked until dismantled. Suspended/expired formations can be jointly maintained by a qualified member mastering all involved patterns, consuming one site material and 2 MU per damaged node for up to five integrity restoration each. Dismantling refunds nothing. Explicit local ward-tagged hazards absorb bounded kinetic/environment/magical damage after existing protections and before HP resolution; no spiritual/backlash protection or automatic injury cancellation. Engineering-tagged ordinary craft/context actions require active supply and receive bounded roll assistance; each attempt pays all node energy and wear. No automatic area simulation, automatic combat victory, rank evidence, new actor, parallel resource/clock, or campaign migration. Candidate thresholds and effects are provisional.

Grand formation focused source-module regression: 49/49 passing in the JavaScript harness (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation). Includes actual shared physical HP application and a rerun after correcting exhausted-node availability. Two additional full-engine ward/engineering and replay trajectories are published but unexecuted here. Complete Node.js regression is still outstanding.

## Runic formation warfare and opposed authority

Opt-in `withFormationWarfare(withGrandFormations(...))` adds four native actions: fortify, suppress, disrupt and counter-inscription. All require live institutional operators with mastered anchor designs and Order 14 (Order 15 for disruption). Hostile actions are explicitly registered local targets against a different organisation, require the attacking anchor's creator and live compatible earned Architectural Authority; disruption additionally requires existing authority-use proof. Source nodes spend their real activation charge/wear plus four anchor MU on every attempt, with personal mana/time resolved once. Defense DC is derived from defending node count, modifiers, creator Order, live compatible authority and independently prepaid one-use fortification. No fictitious defender roll or simultaneous action. A successful suppression blocks registered formation effects for up to 30 seconds, bounded by the remaining activation; disruption drains up to eight target anchor MU and three integrity. A prepared guard is used on either committed contest outcome. Counter-inscription uses compatible anchor glyphs, warehouse material and every node's energy/wear to end suppression early. Suspension/reactivation clears temporary contest state; no progression proofs, automatic combat, population simulation, permanent ownership changes or campaign migration. Candidate thresholds are provisional.

Formation warfare focused source-module regression: 60/60 passing in the JavaScript harness (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation, 11 formation warfare). Actual published Runic preparation/application and formation access/view modules were used, with focused constructed fixtures. Complete Node.js regression and full-engine opposed-authority progression/transaction trajectories remain outstanding; no live campaign changed.

## Runic Supreme Architectural Domains

Opt-in `withSupremeDomains(withFormationWarfare(...))` adds specialise-domain and release-domain. A living Order 16 anchor creator who is an authorised institutional operator with mastered anchor, demonstrated authority use and compatible live Architectural Authority can specialise one active unsuppressed grand formation. Every node pays one warehouse material, native charge and wear; the anchor additionally pays 4 MU and the creator pays 12 personal MU. Failure consumes these costs but forms no domain. Duration is at most 60 seconds (90 with the relevant evolved gift), bounded by formation and authority expiry. Citadel (ward; brace/reinforce/anchor) adds 3 absorption and 1 opposed resistance; evolved First Architect Sigil adds 5 absorption and 3 resistance instead. Loom (engineering; align/measure/shape) adds 2 action modifier, or 4 with evolved Heaven's Inscription Hand. Both spend two extra anchor MU per eligible action. Resonance (either mode; ground/regulate-energy) discounts each node's charge by 1 or 2 with evolved Infinite Resonance Network, minimum 1. Native wear is never discounted. Benefits require the full action to fit the domain window, live unsuppressed formation and payable costs; expired domains fall back to normal formation behavior. Inherited bonuses check existing expressed, two-stage constitutional architecture, not a new rank or trait. Suppression blocks effects; suspension and activation clear domain state; release requires treasury manager and refunds nothing. No campaign migration. Values and specialisation names are provisional.

Supreme architectural domain focused source-module regression: 71/71 passing in the JavaScript harness (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation, 11 warfare, 11 domains). The new focused cases exercise actual published Runic planning, application, inherited-gift checks, formation access and public views using constructed module fixtures. Complete Node.js regression and full-engine domain/authority progression trajectories remain outstanding. No live campaign changed.

## Runic Supreme constitutional masterworks

Opt-in `withRunicMasterworks(...)` requires the existing Supreme domain and constitutional evolution laws. Three distinctive actions use expressed two-stage gifts. Living Codex Constellation: synthesise a registered, unmastered (undrafted) cored pattern of at least three roots using two local, distinct, owned proven mastered cored reference artifacts whose combined glyphs cover the entire design and each contribute unique glyphs. Order 9+, existing eligibility (study/manual/material/Order) remains mandatory; success creates practice at mastery minus one, never proof or an artifact. Each reference spends 2 charge and 1 integrity and the actor pays design MU +6. Myriad Material Crucible: Order 13+, use an active owned mastered adapted Eternal Foundry to transform two real substrate materials into one different registered substrate, up to four per action, limited to at most double source tolerance/durability. Actual stock, overflow, core throughput, charge and wear checked; each output costs 6 personal MU, 4 core MU and 1 wear. Failure consumes all inputs and no output. Foundry of Ten Thousand Forms: Order 13+, retrofit another local owned mastered proven commissioned production construct while the Eternal Foundry is active, paying two target substrate units, one core, 12 personal MU, 6 foundry charge, 4 target charge, and 1 integrity at each. Permanent validated masterwork provenance; halves industrial wear per unit rounded up, minimum one, for personal or enterprise production. No additional output, mana generation, authority transfer, automatic commissioning, rank evidence, or campaign migration. Registered blueprint/material definitions remain GM-authored; limits and costs are candidate values.

Supreme constitutional masterwork focused regression: 82/82 passing in the JavaScript execution harness (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation, 11 warfare, 11 domains, 11 masterworks). Focused tests use published modules with constructed fixtures; the complete Node.js suite and end-to-end masterwork progression/transaction replay remain outstanding. No live campaign data changed.

## Runic native interoperability and professional support

Opt-in `withRunicCrossSupport(withRunicInfrastructure(...))` extends the existing utility service mechanism with four deliberately distinct, free-at-point-of-use institutional services. Arcane focus (regulate-energy/synchronize) reduces ordinary proven spellcasting mana by one third rounded down, capped at 3 and never below 1 MU. Martial balance (balance/align) similarly reduces proven ordinary Martial technique vital expenditure by at most 2, minimum 1. Both require the native unassisted resource and capability checks first. Soul clarity (detect/identify) adds +3 to ordinary embodied Soul perception, without reducing SU or granting facts or rank. Professional precision (measure/compare) adds +2 to ordinary work, not qualification or apprenticeship. Supply requires treasury manager or authorised operator, native Runic Order 5+ and mastery of the installation's actual pattern, accepted institutional facility and compatible root; all standard utility charge, wear, stock capacity and timing rules apply. Consumption requires one explicitly registered local utility unit at zero tariff, exactly one native action, and full native preparation. No remote or astral use, special manifestations, mixed native targets, physical hazard layering or progression advancement actions. Capacity consumed on either action outcome, with the benefit reported through the existing public service journal. Fix: replenishment no longer carries units whose old supply expires during the replenishment action. No campaign migration. Candidate values are provisional.

Native interoperability focused regression: 93/93 passing across the nine focused Runic suites (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation, 11 warfare, 11 domains, 11 masterworks, 11 cross-support). The cross-support tests use actual published Runic utility and support modules, actual profession preparation/application, and constructed native spell/technique/Soul action plans. Engine integration syntax checked; complete Node.js regression and full-engine native action/replay trajectories remain outstanding. No live campaign changed.

## Runic autonomous machinery and living-world engineering

Opt-in `withRunicMachinery(withRunicInfrastructure(...))` adds program-machinery and halt-machinery. A local treasury manager who is an Order 13+ Runic engineer mastering the actual commissioned institutional construct can program one persistent production or self-maintenance schedule, with interval 10–3600 world seconds, 1–4 production units or 1 maintenance unit. Programming spends 8 personal MU, 4 core charge and one integrity even on failure; halting requires local management and refunds nothing. Production uses only an existing approved non-credentialed recipe, the institutional warehouse, real inputs and retained tools, core throughput, charge and native wear (including masterwork retrofit savings). No wages, professional CP, actor action, roll, or fabricated knowledge. Manual enterprise production is blocked during an autonomous production schedule. Maintenance requires restore/reinforce/align root, a nonzero-integrity installation, one site substrate and 4 core charge per cycle for up to 3 integrity. Fully intact installations idle; destroyed ones require ordinary manual maintenance. On each committed time-advancing action the existing engine runs at most one due cycle per machine, in stable site order, after the actor transaction; schedules advance from the current shared time and do not catch up missed cycles. Failed or rejected actions do not invent machine resources: committed failures advance time normally; rejected/replayed requests do not execute cycles again. No GM zero-time cycle, background process, alternate clock, extra actor or RNG. Latest outcome/time and completed count persist on the site; full cycle details are returned only to creator/owner or eligible institutional members. Enterprise closure requires first halting machinery. NPC managers can program/halt and engineers can maintain/recharge via their ordinary configured goals; no automatic NPC goal generation or implied NPC consent. Candidate intervals, rates and costs are provisional. No campaign migration.

Autonomous machinery focused regression: 105/105 passing across ten focused Runic suites (9 upper-grade, 8 industry, 10 enterprise, 10 infrastructure, 12 grand formation, 11 warfare, 11 domains, 11 masterworks, 11 cross-support, 12 machinery). Tests exercise published Runic planning/application, shared-clock machinery tick function, actual recipe stock operations, institutional gates, maintenance, privacy and masterwork wear with constructed fixtures. Engine transaction integration is syntax checked, not exercised end-to-end; complete Node.js regression and live-campaign validation remain outstanding. The bounded schedule deliberately processes at most one cycle per time-advancing commit, so long jumps are not equivalent to a sequence of short actions; continuous catch-up and automatic NPC goal generation remain unimplemented. No live campaign changed. Next native implementation: DA-01 Dimensional Attainment foundations, using the recovered 19-Attainment design and F-04/CON-17 decisions; broader Runic balance and integration remain open.

## DA-01 Dimensional Attainment foundations

Optional native Dimensional law, registered anchors and enrollment. Preserves the recovered 19 Attainment titles and all 473 conventional lattice positions; first six capability stages executable. Separate SRU capacity, dimensional strain, lattice integrity, anchor capacity and transient spatial load; supporting mana remains shared actor mana. Grouped potential reused, hidden until assessment. Awakening creates nucleus and initial SRU; dependent anatomy opening and principle comprehension require actual resources and success. Axis proof from a registered contextual orientation attempt; anchor proof from actual known local anchor attunement; weaving and folding from compatible contextual actions; passage proof from successful traversal between two attuned known anchors along an existing directed travel definition. All require relevant lattice readiness and learned principles; no time-based rank or arbitrary teleportation. Failure consumes SRU/strain and fold/passage failure damages lattice integrity; recovery and stabilization require mana and time. Registered contextual uses keep GM-authored facts and shared uncertainty; no invented effects. Later 13 Attainments, complete topology calibration, inheritances, Realm Rifts and other spatial capabilities remain future work. Provisional early thresholds/topology; no campaign migration.

DA-01 focused regression: 12/12 passing in the JavaScript execution harness using published Dimensional and travel-law modules, including a complete early six-Attainment trajectory from fresh enrollment without seeded rank/anatomy. Module fixtures simulate committed time/mana and successful movement; full engine registration, authorization, replay, contextual discovery, NPC selection and the complete Node.js regression remain unexecuted. The preceding 105 focused Runic cases were not rerun in this pass. No existing campaign changed. Next: Boundary Attainment, Pocket Dimension Attainment, Dimensional Navigation and Rift Attainment, using persistent bounded spatial structures, actual inventory ownership and trusted world routes.

## DA-01 intermediate Attainments VII–X

Opt-in `withIntermediateDimensional(candidateDimensionalLaw())` preserves the original six-stage law and adds boundary, pocket, navigation and rift proofs. A local attuned anchor supports one sixty-second personal boundary; eligible kinetic/environment/magical damage is reduced by up to six after other protections, spending 3 SRU and 2 strain per damaging action, never removing injury. Boundary release is explicit before releasing its anchor. A registered private actor-owned pocket is formed inside an active local boundary, using an existing empty goods stock account; capacity is eight units per opened chamber, capped at 64. Transfers of 1–8 real goods require a local attuned anchor and native SRU/strain. Ordinary trade cannot access pocket stock; no actors, accounts, organisations or Runic sites may share its identity. Pocket contents persist, including after death; estate recovery remains unimplemented. Navigation traverses a two- or three-leg directed known route without intermediate attunement, requiring attuned endpoints and every route's existing physical/knowledge/energy requirements. Rift crossings use GM-registered natural rifts between known anchors, source attunement, a known rift fact, physical requirements and a window covering the entire action; destination attunement is not required. Travel moves only on success. All proofs require the corresponding native structures and learned principles, and failures consume costs without granting proof or transferring goods. No arbitrary rift creation, world creation, new clock or campaign migration. Provisional costs, gates and protection limits.

Intermediate DA-01 focused regression: 22/22 passing in the JavaScript execution harness (12 early, 10 intermediate). Published dimensional, travel and goods modules exercised through a complete ten-Attainment trajectory from enrollment, including individual lattice dependencies, real goods stock transfers, boundary damage preparation/application, directed routes, known Rift windows and failed movement. Fixtures simulate shared time, mana and movement; full engine transactions, replay, NPC selection, ward/health ordering and the full Node.js suite remain unexecuted. Previous 105 focused Runic tests not rerun. No existing campaign changed. Next native package: Dimensional Sanctuary, Realmwalker Attainment, Spatial Sovereign and Dimensional Dominion (XI–XIV), with persistent bounded spatial structures and legitimate realm access, preserving shared world ownership.

## DA-01 advanced Attainments XI–XIV

Opt-in `withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))` extends the unchanged earlier laws. XI: establish a 120-second sanctuary inside a live personal boundary (22 SRU, 9 strain), four prepaid local environmental protection uses up to 8 damage each. Explicit registered sanctuary access lets independent local actors use that finite protection without drawing personal SRU from the creator; no stacking with personal boundary on the same action, no injury removal. XII: record actual successful natural Rift crossings on advanced laws, then realmwalk bidirectionally between their known personally attuned endpoints even outside the natural opening window (26 SRU, 10 strain, existing Rift mana +4 and physical requirements). XIII: assert local spatial authority for 120 seconds (24 SRU, 11 strain); explicitly channel authority on an otherwise eligible native contextual spatial application for +4 modifier, +2 SRU and +1 strain; only a successful application records authority use. XIV: establish dominion from a local active sanctuary and current proven authority, plus a second distinct local attuned anchor (32 SRU, 12 strain); six prepaid protection uses up to 10 kinetic/environment/magical damage, capped by the authority deadline, replacing remaining sanctuary units without refund. Explicit release actions and anchor dependencies protect persistent state. All advances require structural and learned-principle gates. No forced travel, other-actor resource appropriation, automatic immunity, arbitrary world creation or campaign migration. Earlier laws remain unchanged. Costs and structure thresholds provisional.

Advanced DA-01 focused regression: 32/32 passing (12 early, 10 intermediate, 10 advanced) in the JavaScript execution harness against published source modules. Includes complete fourteen-Attainment progression from enrollment, witnessed Rift traversal, expired natural Rift realmwalking, authority use, finite protection for separate actors, and persistent anchor references. Fixtures simulate time, mana and movement; the shared-engine transaction, replay and NPC selection paths and full Node.js suite remain unexecuted. Prior 105 Runic tests not rerun. No existing campaign changed. Next native package: Attainments XV–XIX — Inner World Attainment, World Boundary Attainment, Astral Worldweaver, Genesis of Space and Primordial Spatial Existence; bounded creation and spatial authority must preserve actual world entities, resources and independent actors.

## DA-01 apex Attainments XV–XIX

Opt-in `withApexDimensional(withAdvancedDimensional(...))` preserves all earlier profiles. GM-register one `dimensionalWorldSeeds` entry per apex-law practitioner: owner, law, exterior anchor, two distinct reserved location IDs (entry, region), names, registered material substrate, and an existing seed entity. XV forms a private inner-world location through active dominion, spending 8 real substrate, 36 SRU, 14 strain, 12 mana. Shared world entity is created only on success; failed creation consumes inputs. Explicit owner entry and certain emergency exit, no forced transport or separate clock; the engine rejects ordinary movement into or out of reserved locations and validation rejects unauthorized occupants. XVI raises a 180-second internal boundary (30 SRU, 15 strain), four prepaid uses absorbing up to 12 eligible damage. XVII establishes a corridor to an attuned endpoint of a previously witnessed natural Rift, then proves it by actually crossing; bidirectional owner passage, no natural window dependency. XVIII genesis creates a second persistent region from the registered seed, consuming 12 real substrate, 44 SRU, 18 strain and 18 mana even on failure; owner entry records a visit. XIX requires all 473 lattice positions, fully learned primordial principle, witnessed corridor, actual genesis visit and active internal boundary; success grants 36 additional SRU capacity, +8 instead of +4 authority modifier, and 16 instead of 12 internal protection. Unification costs 50 SRU, 20 strain and 20 mana. Anchor references persist; emergency exit does not depend on reserve or integrity. No automatic population, life creation, physics simulation, material generation, forced travel, unbounded reality manipulation, or migration. Numerical costs and gates provisional.

Apex DA-01 focused regression: 42/42 passing (12 early, 10 intermediate, 10 advanced, 10 apex), against published modules in the JavaScript execution harness. Complete nineteen-Attainment trajectory from enrollment opens all 473 positions through native actions and creates actual persistent world entities, with material expenditure, owner-only passage planning, finite protection and failed-creation behavior. Tests simulate time, mana and movement; full-engine registration/transaction/replay, NPC selection, complete Node.js regression and live gameplay remain outstanding. Previous Runic regressions were not rerun. No existing campaign changed. Next: Dimensional grouped aptitude specializations, distinctive native inheritances and constitutional evolutions, including Supreme architectures, using the shared inheritance and independent-character foundations. All apex profiles are candidate implementation foundations, not a complete autonomous universe simulation.

## DA-01 grouped potential and constitutional architecture

Optional `withDimensionalIdentity` (19-Attainment law) and `dimensionalHeritage` export eight correlated aptitude families: perception, lattice, resonance, anchoring, boundary, realmwalking, worldmaking, authority. Base potential remains in its existing shared group; one adjacent-grade strength and one weakness are derived, with clamp at endpoints, and assessed view reveals the eight groups. Existing base potential is reused without overwrite; focus is optional. Catalogue provides 56 graded inherited constitutions and eight Supreme candidates, each with native lineage, shared catalog registration and Supreme apparition definitions. Legendary/heavenly/divine candidates and Supreme traits have two sequential earned evolution stages. Explicit awakening requires inherited dormant trait, native minimum, SRU and mana. Evolution requires expressed trait, attained proof and ordered stage, spending SRU, strain and mana even on failure. Supreme perception increases comprehension; lattice reduces opening cost/strain; resonance improves recovery/stabilisation; anchoring reduces passage cost/strain/wear; boundary enhances personal and prepaid territorial protection; realmwalking reduces realm corridor costs/strain/wear; worldmaking reduces real formation/genesis material and SRU costs; authority increases native authority modifier. All retain structural prerequisites, positive SRU expenditure, finite protection and actual movement/creation. No hidden rank, no new pool or duplicate character. No automatic regional birth event registration: use the existing GM-authorised catalogue, pools and birth-region workflow. Candidate names, coefficients and evolution thresholds provisional. No existing campaign migration.

Fully evolved Supreme gifts also unlock three native actions: Infinite Lattice Body may align two ordered eligible unopened positions in one action (both prerequisites still checked, positive SRU/strain); Eternal Anchor Heart may echo-attune an abandoned or previously witnessed Rift endpoint from its known, attuned local opposite endpoint (actual Rift history, knowledge and anchor capacity required); Absolute Boundary Body may replenish one or two prepaid sanctuary/dominion uses at 8 SRU and 3 strain per unit without extending the deadline. No automatic advancement or replenishment.

DA-01 identity focused regression: 57/57 passing (12 early, 10 intermediate, 10 advanced, 10 apex, 15 identity), executed against published modules in the JavaScript harness. Tests cover correlated aptitude enrollment and assessment, shared catalogue/pool validation, actual regional Supreme birth registration, dormant expression and earned evolution, distinct native resource/control/protection/material effects, three exclusive spatial applications, and the nineteen-Attainment trajectory with identity enabled. Fixed duplicated authority channel modifier; echo-attune test uses legitimate release and ordinary movement before restoration. Fixtures simulate time, mana and movement; complete Node.js regression, engine transaction/replay, family transmission trajectories and live NPC/gameplay testing remain outstanding. Prior Runic regressions not rerun. No existing campaign changed. Next DA-01 package: deepen Supreme and upper-grade architecture-specific applications, cross-system spatial operations and living-world dimensional infrastructure, before proceeding to Living Transmutation. Candidate names, gates, costs and grade effects remain provisional.

## DA-01 dimensional infrastructure and evolved architecture applications

Opt-in `withDimensionalInfrastructure` adds registered directed transit gates: an existing gate entity/fact, owner (Attainment XII+), organisation treasury, two attuned endpoints and either a real directed travel definition or a previously witnessed directed natural Rift. Owners must be local treasury managers with relevant credentials and knowledge. Opening/replenishing buys 1–6 prepaid passages at 6+4n SRU and 2+n strain; 120-second shared-clock lifetime. Expired units are not carried forward. Explicit close releases anchor dependencies. Public travellers use their own ordinary movement action with gate fact, inherited route physical requirements, minimum four seconds, zero personal mana, finite capacity and a registered fare transferred to the institution on committed movement. No free NPC movement; route selection considers gates only when currently local and affordable. Gate freight transfers 1–8 real units between existing same-organisation accepted commissioned Runic warehouse sites at the endpoints, costing 4+ceil(n/2) SRU, 3 strain and one prepaid use on success; failure pays native resources but moves no inventory. No gates into private inner worlds, arbitrary destination creation, forced movement or separate economy. Fully evolved Origin Resonance Vessel gains harmonize-resonance (simultaneous bounded SRU recovery and strain relief for mana); First Space Sigil gains renew-spatial-authority (cost 12 SRU and 4 strain, extend up to 60 seconds within a 120-second horizon, actual demonstrated active authority required). Candidate costs, tariff limits and access rules provisional. No campaign migration.

DA-01 infrastructure focused regression: 69/69 passing (12 early, 10 intermediate, 10 advanced, 10 apex, 15 identity, 12 infrastructure), executed against published source modules in the JavaScript harness. Tests cover gate registration, earned prepaid capacity, expiry, permissions/credentials, untrained travellers, fare transfers, physical gates, local visibility, directed Rift access, freight stock conservation with constructed Runic enterprise fixtures, and evolved resonance/authority applications. All 57 earlier dimensional tests rerun successfully. Engine and route-planning integration syntax checked but full transaction/replay, NPC pathfinding, actual Runic enterprise lifecycle integration, family transmission, complete Node.js regression and live gameplay remain outstanding. Gate graph discovery currently considers only immediately local eligible gates, not remote gates as later journey legs. No existing campaign changed. Current DA-01 native implementation milestone reached; additional spatial capabilities, calibration and comprehensive integration remain open. Next native system: Living Transmutation (17 Genesis Stages, 602-position Genesis Matrix), using recovered design register and approved native architecture; do not import Beastbound setting canon.

## Living Transmutation — early Genesis foundations

A-CON-04 reconstructed candidate (F-05 approved direction): seventeen named Genesis Stages and twelve biological axes, 602 conventional Matrix positions. `candidateTransmutationLaw(nutrient,substrate)` implements the first five stages; 12 axes each with one axis, four channels, twelve nodes, thirty-two loci and one integration position, plus Genesis Core and Sanctuary Seed. This is a new provisional topology, not recovered exact original anatomy. Separate Genesis Charge (GCU), metabolic reserve and regulatory strain; ordinary nutrition consumes registered goods, charge generation consumes metabolic reserve and shared mana. Optional conversion consumes actual awake Martial VU, never creates a separate Vital Force pool. First proof from contextual biological perception; Vital Attunement from developed cellular/metabolic anatomy and learned vital principle; Cellular Manipulation from a contextual application; Tissue Reconstruction from real self HP recovery; Organ Restoration from actual removal of an existing named self organ injury with matching anatomical development. All actions use shared transaction/time and actor potential, not elapsed training ranks. Failed attempts spend prepared resources and substrates without healing or proof. No patient agency bypass, new HP ledger, resurrection or genetic engineering of other actors. Later twelve stages, Genesis Sanctuary, deeper physiology, inheritances and treatment of other actors remain future packages. Provisional gates, costs and topology; no campaign migration.

Living Transmutation early focused regression: 12/12 passing against published native transmutation and shared goods modules in the JavaScript harness. Complete five-stage trajectory from fresh enrollment, actual stock and health changes, anatomy gates, hidden grouped potential, recovery, failure and optional Martial reserve conversion using a constructed martial fixture. Time/mana and contextual success are simulated by the module tests; full engine registration/transaction/replay, NPC selection, actual Martial lifecycle integration and complete Node.js regression remain unexecuted. Previous Dimensional and Runic suites not rerun. No existing campaign changed. Next: Organ Modification, System Integration, Adaptive Physiology and Constitution Refinement (VI–IX), integrating persistent biological adaptations with shared actor capability, health and native constitution owners. All numerical costs, 602-position subdivision, thresholds and injury eligibility are provisional engineering choices under the approved A-CON-04 reconstructed design.

## Living Transmutation intermediate Genesis Stages VI–IX

Optional `withIntermediateTransmutation` retains five-stage laws. Six actual organ modifications affect nutrition, charge generation, comprehension, tissue recovery, regulation or kinetic resistance; an injured modified organ temporarily loses its benefit. VII integrates two healthy modified organs, with cellular/metabolic anatomy and learned principle. Endurance (heart/lung), resilience (bone/muscle), or regulation (brain/immune) support corresponding adaptive modes. VIII requires activation (12 GCU, 3 metabolic, 5 strain), then actual matching residual physical damage during a committed action; finite three-use 90-second adaptation absorbs up to 8 damage for 2 GCU, 1 metabolic and 1 strain per use, after other shared protections. Spiritual/backlash not affected; injuries remain. Successful absorption earns adaptation proof only after anatomy and comprehension. IX permanently refines one integrated acquired physiological architecture, consuming 8 substrate, 28 GCU, 8 metabolic, 10 strain and 12 mana; improves the actual native resource or protection law without editing inherited lineage or granting a new HP ledger. No forced manipulation of others. Candidate numbers and organ combinations provisional. These are intermediate personal-scale mechanics; the documented world/realm ceiling requires later scope-level laws, not simple HP inflation. No campaign migration.

Intermediate Living Transmutation regression: 22/22 passing (12 early, 10 intermediate), executed against published transmutation, goods and physical-health modules in the JavaScript harness. The nine-stage trajectory exercises actual damage for adaptation proof, all three acquired refinement paths, injury-disabled biological benefits, nutrition/charge/strain/healing effects, and paid failure. Fixtures simulate time, mana and context resolution; full engine transaction and replay, NPC integration, protection-chain interaction and complete Node.js regression remain outstanding. Earlier Dimensional/Runic suites not rerun. No existing campaign changed. Next: Genesis Stages X–XIII (Hereditary Manipulation, Symbiotic Integration, Biological Metamorphosis and Living Architecture), with shared inheritance and consent ownership and persistent biological structures. Plan native scope escalation beyond the individual for apex stages XIV–XVII in accordance with the recorded world/realm-scale requirement; no current world-scale mechanics claimed.

## Living Transmutation advanced Genesis Stages X–XIII

Opt-in `withAdvancedTransmutation(withIntermediateTransmutation(...))`. X stabilises acquired hereditary architecture as a shared expressed acquired constitution, strengthens its actual physiological effects, preserves ancestry and existing inherited traits, and does not make it automatically transmissible. XI offers bilateral symbiosis: an advanced initiator offers, another enrolled practitioner accepts via their own certain action, either may withdraw at their own location. Actual local charge donation (sender amount+2 GCU, 1 metabolic, 2 strain; recipient amount, capacity checked) proves stage XI; no involuntary drain or free advancement. XII activates a 120-second, three-use metamorphic form; subsequent native contextual applications spend 6 GCU, 2 metabolic and 2 strain and one form use even on failure, with +6 control and earned proof only on success. XIII forms a registered owner-local living structure at an existing world entity/fact using real stock and native resources. Formation costs 12 substrate, 40 GCU, 8 metabolic, 12 strain and 18 mana; successful formation yields six registered units into the site's shared goods stock. Further cultivation pays four substrate, 14 GCU, 4 metabolic, 4 strain and 6 mana per six outputs, bounded at 24 stocked units; actual harvest transfers rather than duplicates goods. Ordinary vendor access blocked; registration cannot seed growth. Prior laws unchanged; no existing campaign mutation. Provisional costs, output ratios and anatomy thresholds. Actual family transmission, noncultivator symbiosis, full biological transformation and ecosystem simulation remain open.

Focused regressions: 32/32 (12 early, 10 intermediate, 10 advanced) passed against published modules in the JavaScript harness, including the complete thirteen-stage trajectory and actual shared goods/development/physical-health operations. Fixtures simulate time, mana, outcome and actor-owned requests; full engine transaction/replay, NPC decision and complete Node.js regression remain unexecuted. Prior Runic/Dimensional suites not rerun. Next: Genesis Stages XIV–XVII (Species Reconstruction, Life Dominion, Genesis Formation, Primordial Life Architecture). Introduce hierarchical biological world scopes and contested authority, with actual world/realm-scale consequences and shared ownership, in accordance with the user-directed ceiling. No world-scale capabilities claimed yet.

## Living Transmutation apex Genesis Stages XIV–XVII

Opt-in `withApexTransmutation(withAdvancedTransmutation(...))` completes the 17-stage candidate progression and all 602 conventional Matrix positions. Shared `world-scope.mjs` registers existing world entities and facts into region → world → realm hierarchy, with non-overlapping regional location membership, up to 512 scopes and 128 registered abstract wild species. Each regional biosphere owns its population map and capacity (up to one trillion abstract organisms); world/realm totals are computed from leaves, not duplicated. Additive registration requires new regional scope for opening biosphere stock, prevents extending claimed ancestry and does not seed Life Dominion. Scope visibility requires local membership and known scope fact; exact population aggregates require Genesis Stage XIII or above. Named actors remain outside the aggregate wild-organism ledger.

XIV Species Reconstruction converts all existing population of a known registered wild species in the selected region to a known same-family variant without altering total population (48 GCU, 10 metabolic, 14 strain, 16 substrate, 24 mana). XV Life Dominion establishes territorial biological authority (40 GCU, 8 metabolic, 10 strain, 20 mana); first proof requires regional assertion, subsequent world claims at XV+, realm claims at XVII. Overlapping rival living claimants increase the shared action DC according to their native attained stage and scope resistance. Successful claims displace covered rival claims only, never an entire larger ancestor claim from a narrower action. Explicit release available; no automatic claims. XVI Genesis Formation fills unused capacity across an authorised known world, preserving existing species (60 GCU, 12 metabolic, 18 strain, 24 substrate, 32 mana). XVII Primordial Life Architecture requires actual prior world genesis, all 602 positions including Sanctuary Seed, learned primordial principle, and multi-world known realm scope; successful realm genesis fills its unused capacity and establishes realm authority (72 GCU, 12 metabolic, 18 strain, 32 substrate, 44 mana). Scope unmaking at XVI world / XVII realm removes every registered wild population in the chosen authorised scope (64/80 GCU, 14 metabolic, 20 strain, 36/50 mana), contested by live rival authority. Failure pays prepared native resources without changing ecology or authority. Existing named actors, structures and goods are not silently erased. A depleted regional biosphere prevents food gathering and living site formation/production until restored; existing inventory remains available.

World/realm-scale ecological creation and destruction are executable, not a personal HP multiplier. The test realm has three trillion capacity across three regions in two worlds. This is an artificial fixture, not a canonical Elyndra population. Literal physical planet/realm collapse, full species inheritance, independent population dynamics, ecosystem food webs, famine/migration effects, broader cross-system scale resistance, and full Genesis Sanctuary functionality remain future work. Candidate scope capacities, costs, contest equations and topology provisional. No existing campaign modification.

Focused regressions: 42/42 (12 early, 10 intermediate, 10 advanced, 10 apex) passed against published source modules in the JavaScript harness, including full seventeen-stage earned trajectory, complete Matrix, paid failures, species conversion, persistent world/realm population creation and unmaking, cross-scope authority and knowledge bounds, ecological restrictions on gathering and production. Fixtures simulate time, mana and success; whole-engine transaction/replay, NPC decisions, Node.js comprehensive regression and live campaign effects remain unexecuted. Other native suites not rerun. Next Living Transmutation package: grouped potential, native constitutional architectures and Supreme inheritances, integrating existing inheritance catalogue, birth apparitions and hereditary continuity; then deepen Genesis Sanctuary and biological infrastructure. Retain user-directed realm-destroyer ceiling and future cross-system scale/combat review.

## Living Transmutation — grouped potential and inherited Genesis architectures

Optional `withGenesisIdentity` on a 17-stage Genesis law and `genesisHeritage` preserve the nine recovered A-CON-04 proposed aptitude families: Biological Perception, Genesis Architecture, Regulatory Control, Regeneration, Adaptation, Hereditary Comprehension, Biological Innovation, System Integration, Life Authority. Existing grouped base potential remains authoritative; each derived family is correlated to it, with one adjacent-grade specialisation and weakness, clamped at endpoints. Assessment reveals these profiles. Native action control and study depend on relevant family. 63 graded inheritance definitions (nine families × seven grades) and four recovered proposed Supreme names, with shared catalogue and birth-apparition definitions; upper grades and Supreme gifts each have two earned evolution stages (62 total). Dormant inheritance requires actual awakening; evolution requires ordered prior stages and native capability proofs. Failure spends prepared resources without expression or evolution. Acquired hereditary imprint remains separate, not automatically transmissible.

Origin Genesis Body: integration/architecture costs reduced, paired eligible Matrix opening unlocked after Integration proof, with both structural dependencies checked and positive cost. Fully evolved after Genesis Formation: may convert known same-family wild species across an authorised world at XVI, or realm at XVII, using shared scope population records, existing claim, local presence, knowledge, and contested DC. Absent populations skipped; total population conserved; no named actor alteration. Eyes of the Eternal Living Codex: exceptional principle comprehension and native perception control, no automatic medical knowledge or proof bypass. Primordial Adaptive Bloodline: additional 4/8/12 HP absorption on existing paid matching adaptive responses and reduced strain on native adaptation operations; no immortality. Heart of Unending Renewal: improves actual tissue reconstruction, reduces positive charge/substrate expenditure, and at full evolution unlocks renew-tissue (up to 16 HP per unit, capped by existing HP, pays material, GCU, metabolism, strain and mana; no resurrection). Graded Life Authority also contributes bounded resistance to overlapping Life Dominion contests. Shared inheritance definitions, rarity and regional Supreme birth phenomena are reused, not replaced. The names and broad concepts of these four Supreme candidates and nine aptitude families were recovered from the earlier proposed A-CON-04 discussion; new graded names, evolution names, apparition descriptions, thresholds, costs and exact effects are provisional implementation decisions, not recovered original canon or separately approved balance. No existing campaign changes.

Focused regressions: 54/54 passing (12 early, 10 intermediate, 10 advanced, 10 apex, 12 identity), executed against published source modules in the JavaScript harness. Includes shared population pool and birth-apparition registration, correlation and expression rules, all four gifts, earned evolution, realm-wide species conversion, and complete identity-enabled 17-stage/602-position trajectory. Fixtures simulate time, mana and action success; full-engine transactions, actual family transmission, NPC decisions, comprehensive Node.js regression and live campaign consequences remain unexecuted. Other native suites not rerun. Next Living Transmutation package: Genesis Sanctuary, deeper biological applications and institutional treatment/production infrastructure using actor consent, shared world scopes, health, goods and chronology. Continue to distinguish ecological realm-scale capabilities from literal physical realm destruction.

## Living Transmutation — Genesis Sanctuary and institutional infrastructure

Opt-in `withGenesisInfrastructure` on a 17-stage law (can coexist with inherited identity). Nine native actions. Genesis Sanctuary forms at an existing grown owner-controlled living structure in a known registered regional biosphere, after stage XVI, the complete Matrix Sanctuary Seed and paid formation (56 GCU, 10 metabolic, 16 strain, 20 substrate, 28 mana). It persists even if the surrounding wild biosphere is depleted; a successful sanctuary restoration fills up to 10% of the region's registered capacity (limited by unused capacity) with a known species for 36 GCU, 8 metabolic, 10 strain, 12 substrate and 18 mana. Restored wild population uses the existing regional ledger; it can restore food gathering and living-site production without creating a second population ledger. A sanctuary ward costs 32 GCU, 6 metabolic, 8 strain and 16 mana; three prepaid responses within 180 seconds. Rival world/realm biosphere unmaking overlapping active sanctuaries increases the shared contest DC by the strongest eligible ward (4 at XVI, 6 at XVII), spending one response from each participating ward on a resolved attempt whether successful or failed. The owner cannot ward against their own act; no automatic immunity or physical realm destruction.

Patient-owned native treatment authorization and revocation are certain actions available to ordinary living actors without cultivation. A patient authorizes one specific registered tissue/organ treatment target and named local healer for 120 seconds. They may revoke remotely via an appropriate local target; authorization must last through the complete treatment and is consumed on any committed attempt, including failure. No authorization is inferred from relationship, ordinary care consent or symbiosis; there is no automatic NPC acceptance. The explicit native permission is separate from the NPC ordinary care policy and uses the existing actor-owned transaction boundary. Treatment needs a local living patient, appropriate attained stage and organ-specific anatomy for organ repair, and real healer resources. Stage IV tissue treatment costs 4 GCU, 1 metabolic, 2 strain, 1 substrate and 2 mana per unit (1–4); restores 5 HP per unit plus eligible Renewal Heart bonus, capped at actual missing shared HP. Stage V organ treatment costs 16 GCU, 4 metabolic, 7 strain, 4 substrate and 8 mana, removes only the matching existing injury on success. Neither grants self-progression nor resurrects. Patient health, injury state, and healer inventory/reserves remain authoritative.

Stage XIII+ owner can commission an existing living site to an organisation whose treasury role and credential they hold. Continuing authorised owner cultivation uses the existing material-backed production law; private harvesting is blocked after commissioning. Explicit dispatch transfers up to 24 units of existing output into the organisation's shared stock without duplication; no fabricated revenue, alternate treasury or autonomous output. Institutional closure/transfer/succession, automatic operational schedules, non-owner operators, organisation-funded inputs, treatment of incapacitated patients, and permanent consenting enhancement are future work. Existing laws remain opt-in; no campaign migration. Costs, ward limits, ecological fractions and permission design are provisional implementation decisions.

Focused regressions: 64/64 passing (12 early, 10 intermediate, 10 advanced, 10 apex, 12 identity, 10 infrastructure) against published source modules in the JavaScript execution harness. Tests cover noncultivator authorisation/revocation, failed paid treatment, real other-actor health and organ changes, expiry, sanctuary formation and regional recovery, rival realm unmaking resistance, credential-gated institutional production and stock dispatch. Fixed continuing credential check and fixture recovery before primordial action. Whole-engine transaction/replay, live NPC decision selection, full Node.js suite, real institutional lifecycle and cross-system comprehensive regression remain unexecuted. Earlier native suites not rerun. The current Living Transmutation native implementation milestone is reached, not a claim of complete universe simulation or literal realm destruction. Next native package: Covenant (15 native Grades, unique binding and reciprocal obligations, consent/agency and world-scale covenant manifestations); recover the original approved covenant designs before implementing. Preserve the previously recorded world/realm power ceiling and broader high-scale combat review.

## Spirit Covenant Arts — early Covenant Grades I–V

Recovered expanded proposal (2026-11-27): fifteen Covenant Grades, 538-position Covenant Nexus, Covenant Resonance (CRU), twelve Spiritual Perceptual Facets, eight Resonance Axes and twelve Covenant Chambers. Ordered original titles and exact thresholds remain unrecovered. The early candidate uses Spiritual Perception, Spirit Communion, Resonant Attunement, Covenant Formation and Harmonic Channeling. New provisional Nexus subdivision: 1 core, 12 facets, 8 axes, 96 channels, 144 nodes, 264 links, 12 chambers, 1 sovereignty position. Structural dependencies and learned principles govern advancement. Law builder `candidateCovenantLaw` enables grades I–V, not the remaining ten. No historical campaign migration.

Spirits are independent living actors linked to real registered world entities and facts, with a registered native nature and resonance axis, not items or owner-controlled summons. Perception requires local presence and successful native action; a spirit can perceive its own nature. Communion requires the spirit's separate offer of a known fact permitted by its NPC shareable list where applicable, then the recipient's successful reception; offers expire after 120 seconds and do not reveal the fact in advance. Resonant Attunement requires the perceived spirit, compatible opened axis, other Nexus prerequisites and learned resonance. CRU generation spends shared mana and adds strain, recovery spends mana, reserve depends on attained grade. Potential uses existing grouped base aptitude; assessment controls revelation. No independent soul ledger or spirit-command authority.

Pacts are registered specific bilateral templates with known fact, two enrolled participants (one registered spirit), positive CRU obligations of 1–6 each and duration 30–3600 seconds. Registration cannot seed state. Initiator independently offers, spirit independently accepts, initiator successfully seals after chamber and principle gates (8 CRU, 3 strain). Early one-pact capacity is reserved for initiator at offer, for recipient only on acceptance; simultaneous incoming offers do not lock the spirit's choice. Contributions require local living parties, active unexpired pact, actual sender CRU and recipient reserve room. Each pays the contracted amount plus 1 CRU overhead and 1 strain; failed contribution consumes paid resources but does not credit the peer or satisfy terms. Both paid obligations make the pact fulfilled. Successful contextual harmonic application (8 CRU, 3 strain, +4 modifier) after fulfilled reciprocal performance earns grade V, once per pact. No compulsory spirit attack, movement, affection, loyalty or consent. Either party can independently withdraw before expiry (including remotely at their own location), retaining history. At deadline a participant may settle fulfilled obligations as closed or incomplete obligations as breached; overdue withdrawal cannot evade the record. No automatic punishment or automatic settlement yet. Existing NPC intent and opportunity selection recognizes the native intent; world registration and GM/player views integrated into shared engine.

Focused regression: 13/13 passed against published module in the JavaScript execution harness, including five-grade trajectory from fresh enrollment, knowledge boundaries, axis gating, resource conservation, independent offers/acceptance, deadline and settlement, and two competing practitioners. Fixed a fixture which tried to regulate zero strain, then fixed the unilateral incoming-offer capacity lock and tested independent choice. Engine, registry, NPC and routine wiring syntax checked; full engine transactions/replay, actual NPC decision trajectories, comprehensive Node.js regression and previous native suites not executed. Exact original thresholds, species cosmology, spiritual continuity after death, amendment, interference/load beyond one early pact, later technique/manifestation grades and world/realm-scale capabilities remain outstanding. Next: intermediate Covenant Grades VI–IX, expanded contract specificity/amendments and harmonic techniques, spirit projection and embodiment foundations, respecting independent agency and actual native cost. Keep fifteen-grade backbone and world/realm-destroyer ceiling.

## Spirit Covenant Arts — intermediate Grades VI–IX

Opt-in `withIntermediateCovenant(candidateCovenantLaw())` preserves existing five-grade profiles. New provisional titles: Covenant Refinement, Harmonic Coordination, Spirit Projection, Spirit Embodiment. Same 538-position Nexus; additional learned principles and dependent chamber/channel/node/link gates. VI requires the actual amendment of a fulfilled, already channeled pact: either participant may propose a fixed 120-second extension, the other must independently accept, either may reject, and the initiator successfully reseals for 10 CRU, 3 strain and 4 mana before expiry. One extension per pact; original payments retained. At VI a practitioner may hold two pacts and establish one additional compatible spiritual attunement (separate spirit-owned offer, known fact, opened axis, 120-second offer expiry; paid acceptance 6 CRU, 2 strain). Recipients below VI retain one-pact capacity; pending incoming offers do not reserve it.

VII requires actual successful cooperative contextual application under a specific, independently issued spirit permission (6 CRU, 2 strain, 2 mana prepaid by spirit; 10 CRU, 4 strain and ordinary context mana paid by practitioner; +6 modifier). Permission binds the exact unused practitioner-owned context, spirit source location, mode and deadline (up to 120 seconds, bounded by pact expiry); revocable and consumed on committed use, including failure. VIII remote projection is an explicit spirit-owned permission for a registered contextual attempt at the practitioner's location while spirit remains at its own different location (8 CRU, 3 strain, 4 mana spirit; 14 CRU, 5 strain plus context mana practitioner; +8 modifier). Neither duplicate spirit nor unrestricted remote action is created. IX requires the original spirit voluntarily taking an ordinary registered directed route to the practitioner after proven projection (12 CRU, 4 strain, route mana+6; route knowledge, injuries, travel time and engine spatial access respected; movement only on success), followed by another independently permitted local embodiment application (18 CRU, 6 strain plus context mana; +10 modifier, spirit prep as VII). Spirit's own actions and resources, no forced movement, consent or mental state. This is bounded native embodiment/travel and contextual cooperation, not a complete corporeal/incorporeal ontology, independent projection avatar or cross-realm summoning. Amendments and permissions cleared at withdrawal/settlement, historical proofs persist. Ten new native action kinds plus three context modes. All numerical thresholds, titles, capacity, costs, durations and modifiers provisional. No existing campaign migration.

Focused regressions: 24/24 passed (13 early, 11 intermediate) against published native modules and ordinary travel-law module in the JavaScript execution harness. Full nine-grade progression from enrollment, mutually accepted amendment, second connection and concurrent pact, exact context permissions, rejected exhausted/wrong-owner targets, revocation, paid failed cooperation and failed travel, remote projection without relocation, voluntary movement, earned embodiment. Fixtures simulate time, mana, context outcome, movement and some ordinary location changes; full engine transaction/replay, NPC choice, actual travel integration, context exhaustion in complete resolver and complete Node.js regression remain unexecuted. Earlier non-Covenant suites not rerun. Next: Covenant Grades X–XII, deeper spirit transformations and persistent multi-party covenant networks with separate agency, capacity/throughput and real shared-world effects. Continue toward XIII–XV sovereign/world/realm-scale manifestations; do not claim those are yet implemented.

## Spirit Covenant Arts — advanced Grades X–XII

Opt-in `withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw()))` extends the existing 538-position architecture with candidate Grades X Spiritual Transformation, XI Covenant Network, XII Harmonic Integration. Seven new native actions and one contextual network mode. X requires the spirit itself to perform a paid transformation under a live fulfilled covenant with demonstrated embodiment (16 CRU, 5 strain, 8 mana); records a persistent aspect of its existing native nature, without creating an actor or replacing its personality. Spirit CRU generation increases from 4 to 6 per unit of effort, still paying mana and strain. Practitioner separately integrates the aspect after learned transformation principle and chamber/node/link gates (20 CRU, 6 strain, 10 mana), earns grade X and gains +3 on applicable separately authorised harmonic techniques with that particular covenant. Transformation does not advance the spirit's own grade or confer obedience.

XI registers a persistent world-linked network definition with two distinct spirit pacts of the same practitioner, known fact and local location. Registration cannot seed state. Each spirit independently pays 8 CRU, 2 strain and 4 mana to join; formation requires both fulfilled channeled unexpired pacts, both current participants and separate membership, plus 24 CRU, 8 strain and 12 mana and earned Nexus/study requirements. Concurrent active network membership cannot double-book a spirit; either spirit may leave independently, without deleting earned advancement or refunding energy. Network history survives departure/expiry, but active techniques require live current commitments. XII requires each spirit separately prepaying 6 CRU, 2 strain and 3 mana for an exact unused context owned by the practitioner. Permissions are bound to target, source location, mode, and expiry (up to 120 seconds, bounded by both pacts), independently revocable, and all consumed on any committed network attempt, even failure. Practitioner pays 28 CRU, 9 strain and ordinary context mana, +12 modifier; successful application earns grade XII. Other active fully co-located networks increase context DC by 2 each, capped at +12, without drawing on unrelated spirits' reserves. No implicit consent, forced transformation of other actors, duplicate reserve, or remote network manifestation.

Focused regressions: 36/36 (13 early, 11 intermediate, 12 advanced) passed in the JavaScript execution harness using published native modules and shared travel law. Tests exercise full twelve-grade trajectory, self-owned transformation, real CRU generation and integrated modifier, independent paid membership, failed formation, exact permissions and consumption, revocation, expiry, movement, no double booking, historical proof and actual interference from a separately progressed network. Corrected test fixture identity remapping to preserve structural keys. Context outcome, mana, movement and time are simulated, including context exhaustion in advanced tests; whole-engine transaction/replay, actual NPC selection, full Node.js regression and live campaign testing remain unexecuted. Other power system suites not rerun. Provisional Grade names, threshold counts, costs and interference formula. Current transformation is an aspect/resonance change, not a complete spirit-species evolution or immortality system; networks limited to two spirit participants and current pacts. No existing campaign migration. Next: apex Covenant Grades XIII–XV, persistent spiritual authority and manifestation using shared region/world/realm scope, contested sovereign power and meaningful world consequences. Continue toward recorded world/realm-destroyer ceiling; literal realm destruction not yet implemented.

## Spirit Covenant Arts — apex Grades XIII–XV

Opt-in `withApexCovenant(withAdvancedCovenant(...))` completes the fifteen candidate native Grades and all 538 conventional Nexus positions. XIII Spiritual Sovereignty requires successful regional domain establishment; XIV World Covenant Manifestation requires prior sovereignty within that world; XV Primordial Covenant Authority requires prior world manifestation, a realm with at least two nonempty world branches, all 538 positions including sovereignty, and learned native principles. New names and counts are provisional because exact original titles/thresholds remain unrecovered.

The existing shared region/world/realm hierarchy is reused: `covenantFields` is a regional leaf ledger, with no duplicate world-level resonance state. Each field has owner, network, originating scope and mode. A successful regional, world or realm manifestation sets every affected leaf to resonant; an ordinary or transformed spirit's actual CRU generation gains two units per effort in resonant regions. Regional/world/realm costs are respectively 36/46/58 CRU, 10/14/18 strain, 18/28/40 supporting mana. Each of the two spirits independently authorises a specific registered scope/action target, after knowing its scope fact, for 10 CRU, 3 strain and 5 mana; permission expires within 120 seconds and both pact deadlines, can be independently revoked, and is cleared on membership withdrawal, pact withdrawal/settlement or any committed scope manifestation (including failure). Network owner, current pacts, live co-located independently joined spirits, earned harmonic integration and exact target ID required. No automatic consent, teleportation or duplicate spirit. Rival still-operational sovereign networks increase the DC on overlapping regional fields according to earned grade and regional resistance; failed actions do not alter fields or drain rivals. Regional replacement never deletes unrelated regions or historical advancement.

At XIV world / XV realm, Unmake Resonance (50/62 CRU, same scope strain/mana, separate spirit permissions) changes every affected regional leaf to silent, suppressing ordinary Covenant contextual applications and limiting actual CRU generation to one unit per effort across all enrolled Covenant laws. Existing spirits, contracts, named actors, physical geography, biosphere and inventories remain intact. Fields persist even after the founding network expires or members leave. A further eligible, independently authorised domain/manifestation can restore resonant fields within its selected scope; regional recovery does not automatically restore the realm. Apex authorisation, recovery and manifestations remain possible within silent regions. This is actual persistent realm-scale spiritual disruption, not literal physical destruction of realms, universal suppression of all power systems, or forced death of spiritual existences. No existing campaign migration.

Focused regression: 48/48 (13 early, 11 intermediate, 12 advanced, 12 apex) passed against native modules, shared travel and world-scope functions in JavaScript execution harness. The complete fifteen-grade trajectory opens all 538 positions through native actions; tests cover paid independent permission, exact request identity, failed manifestation, world/realm boundaries, actual resonance generation/suppression, persistence, restoration, expiry/revocation/departure, rival authority and invalid field references. Fixed missing request-ID guard found on first apex test run; confirmed shared resolver passes the original registered target. Full engine transactions/replay, real NPC autonomous decisions, comprehensive Node.js suite, other native regressions and live campaign effects remain unexecuted. Candidate costs, gates, resistance and scope limits are provisional. Remaining Covenant package: recovered thirteen grouped aptitude families and five Supreme inheritance candidates, awakening/evolution, birth apparitions and native sovereign/network advantages; later spiritual continuity, independent spirit ontology and broader covenant infrastructure. Retain cross-system world/realm-destroyer scale review.

## Spirit Covenant Arts — grouped potential and inherited spiritual architectures

Opt-in `withCovenantIdentity` on a fifteen-grade law. `covenantHeritage` defines 91 graded constitutions (13 families × seven non-Supreme grades), five recovered proposed Supreme names, and 88 earned constitutional evolution stages. The thirteen recovered families are Spiritual Perception, Communication, Resonance Flexibility, Connection Architecture, Conduit, Manifestation, Harmonic Coordination, Integration, Network, Environmental Resonance, Covenant Creativity, Sovereign Resonance and Structural Resilience. All derive from the existing shared base potential, with one adjacent-grade strength and weakness (clamped endpoints), using shared RNG unless an explicit focus is registered. Assessment reveals profiles; relevant operations use family-specific modifiers and study rates. Shared catalogue and rarity pools, native-law consistency and regional Supreme birth apparitions reused. No independent actor or constitution ledger. Dormant traits must awaken through paid action; upper grade and Supreme evolutions require sequential native proofs and attained grades. Costs remain positive and discounts do not reduce reciprocal payments, spirit authorisations or membership contributions.

Throne of Ten Thousand Spirits (network): awakening III; Harmonic Throne VII; Throne Beyond Distance XI. Reduces own network technique cost, increases native network control; fully evolved owner can resolve a network context with remotely located spirits that individually prepay target-specific authorisations from their actual locations. Owner still at registered network site, all pacts current, memberships active, source location unchanged, exact unused context and independent revocation enforced. No automatic remote movement or consent; current network still has two spirit members. This is a first functional Supreme capability, not a literal ten-thousand-spirit capacity. Eyes of the Primordial Spirit (perception): awakening I; Primordial Sight III; Nexus of Clear Vision VI. Improves comprehension and perception control; first evolution unlocks paid paired alignment of two eligible unopened Nexus positions (3 CRU, 2 strain, 2 mana), ordered structural prerequisites required. Eternal Harmonic Heart (resilience): awakening I; Harmonic Core V; Everlasting Resonance X. Increases paid CRU generation and strain recovery by expressed gift stage, reduces technique strain at advanced evolutions, no free energy or immortality. Primordial Elemental Covenant Bloodline (environment): awakening II; Elemental Concord VIII; Primordial Elemental Union XII. Improves ordinary resonance generation at evolved stages and discounts own projected/embodied contextual CRU costs, never the other spirit's preparation. Worldbound Covenant Soul (sovereignty): awakening III; World Resonance XIII; Realmbound Sovereignty XV. Improves sovereign cost/control and contested resistance; fully evolved user can perform otherwise eligible ordinary Covenant contextual techniques in silent fields and generate 3 CRU per effort instead of 1, while other characters remain suppressed. Does not automatically restore field, exempt costs or substitute consent. Sovereignty graded traits add bounded territorial resistance.

Focused regressions: 60/60 (13 early, 11 intermediate, 12 advanced, 12 apex, 12 identity) passed using the JavaScript execution harness with shared travel, world scopes, development validation, inheritance and Supreme birth modules. Tests include full identity-enabled fifteen-grade/538-position progression, actual shared aptitude validation, catalogue/pool and birth witnesses, paid failed awakening, ordered evolutions, all five gifts, source-specific remote consent, silence exception and malformed context rejection. Hardened existing network execution to require exact registered unused context and explicit request ID. Fixtures simulate outcome, time, mana and some movement; full engine transaction/replay, autonomous NPC decisions, actual family transmission, comprehensive Node.js regression and other native suite regressions remain unexecuted. Recovered family and Supreme names preserved; exact original gift effects, evolution titles, apparition wording and balance were not recovered and are provisional implementation decisions. No existing campaign migration.

Next Covenant package: spiritual continuity and independent spirit existence after bodily disruption, persistent institutional Covenant infrastructure and spirit-owned service commitments, integrating shared lifecycle/health/world registries without imposing ownership or duplicating actors. Then advance to Mysticism (18 Consecrations), recovering established design first. Broader cosmology, larger network capacity, literal physical realm destruction and cross-system apex combat remain outstanding.

## Spirit Covenant Arts — continuity and institutional infrastructure

Opt-in `withCovenantInfrastructure` on a fifteen-grade law. Nine new action kinds. A transformed independent spirit with a registered lifecycle can prepare its own location anchor (16 CRU, 5 strain, 8 mana). A genuine recorded fatal bodily death at that anchor may retain three finite spiritual echo attempts under the same actor identity. Existing Soul Cultivation survival takes precedence; divine succession disables further echo actions. Death, zero HP, estate settlement and ordinary action restrictions remain unchanged. No new actor or health ledger, resurrection or independent physical action. Echo costs 2 CRU and one response even on failure; successful echo is a local, independently sent shareable known fact with a 120-second reception window, received by a living enrolled recipient through its own paid action (2 CRU, 1 strain, 1 mana). No automatic knowledge transfer. Anchor can be voluntarily released; unspent continuity ends, previously sent echo remains until received or expired. Historical record binds to actual death revision. Candidate continuity is finite anchored communication, not unrestricted immortality or a complete spiritual afterlife.

Institutional sites are registered world-linked facilities with known fact, organisation and location. Grade XI treasury-authorised credentialed member commissions a site for 20 CRU, 5 strain and 10 mana. A registered service specifies independent spirit, recipient, amount 1–12 CRU and positive fee. Recipient must be an eligible treasury manager, independently offers terms, spirit separately accepts, and either may cancel or settle expiry. Offer/acceptance and delivery require known terms, co-location at site, live parties, continuing treasury authority, actual funds and recipient reserve capacity. Service expires after 180 seconds. Successful spirit delivery debits its own amount+2 CRU, 2 strain, 2 mana; credits recipient contracted CRU and transfers agreed coins from organisation treasury to spirit's existing balance. Failure spends spirit cost only, does not credit recipient or pay fee. No escrow or automatic renewal, autonomous production or forced service; offers are not a guarantee of funds. Shared actor and economy ownership, lifecycle, world registration and view integrated. No existing campaign modification.

Focused regressions: 73/73 (60 prior Covenant, 13 infrastructure) passed in JavaScript execution harness against native modules and shared lifecycle, travel, profession, character-development, inheritance and scope functions. Corrected fixture to preserve earlier communion knowledge, checked genuine death record, Soul-survival precedence, divine link, echo limits, failed delivery, ongoing credentials, actual treasury conservation, expiry and movement. Shared engine wiring syntax checked, full Node.js/transaction/replay, NPC decision trajectories, actual family transmission and cross-system regressions remain unexecuted. Numerical limits and service structure provisional. This completes the current native Covenant implementation milestone (seventh of nine), not all future expansion. Next: Mysticism, 18 Consecrations; recover established native design first and implement first functional progression package. Larger spirit networks, wider spiritual ontology, literal realm destruction and cross-system combat remain outstanding.


## Divine Mysticism — early Consecrations

The recovered native ladder contains 18 Consecrations. The first four candidate stages (Communion, Consecration, Benediction and Intercession) are executable; the remaining fourteen are not represented as implemented. A trusted shrine links a real registered divine actor, site and established fact. Petitioning, explicit patron approval/refusal in the patron's own location, paid communion and consecration share actor ownership and chronology. Rite preparation converts the actor's actual mana into a bounded candidate charge reserve, with grouped potential affecting preparation efficiency and hybrid resolution. One approved petition authorises one successful benediction or intercession; failed rites spend charge without granting a blessing. Blessings are time-limited and consumed on a single configured contextual attempt, including failure. A third party must separately accept (or may refuse) offered intercession; acceptance earns the source's fourth Consecration. Patrons see only petitions addressed to them, and no Divine Essence, DP, new identities or involuntary consent is created.

GM registration, NPC goals/opportunities, ordinary action transaction and private actor/GM views have been wired. No existing campaign is migrated. Candidate titles, resource values, permission durations and effects are provisional rather than recovered canonical details. Focused local suite: 12/12. Two full-engine scenarios are committed; execution of those scenarios and broad regression/remote CI have not been verified in this development environment.


## Divine Mysticism — middle Consecrations

The opt-in `withMiddleMysticism(candidateMysticismLaw())` builder extends newly registered laws through Consecration VIII, without rewriting early laws or migrating existing campaigns. Sacred Vessel formation requires earned Intercession, independent approval and paid success. Divine Manifestation is a separately authorised finite-duration, limited-use state; expiry and dismissal preserve earned progression. Divine Legate permission names one registered actor-bound contextual mission, consumes authority and manifestation capacity on attempt, and earns the Consecration only on success. Sanctification requires a prior Legate proof, independent approval, paid charge and active manifestation. The resulting site has one shared finite pool for eligible local practitioners, without duplicate reserves or overlapping active sanctifications. A patron can decline an already approved petition or revoke active authority; no DP or identities are created. All numeric parameters and titles are provisional reconstruction. Existing contextual attempts remain single-use; retry after a failed mission requires another registered opportunity and fresh authority.

Local Node 22 focused tests: 23 passed (12 early + 11 middle). Three full-engine scenarios are committed but not executed locally; broad regression and GitHub Actions results remain unverified. No campaign migration.


## Divine Mysticism — advanced Consecrations

New laws may opt in with `withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))`, extending the existing native ladder through Consecration XII while preserving earlier laws and the recovered total of 18. Miracle Working (IX) requires an exact registered patient/mission, patron approval, separate voluntary patient acceptance, local living actors, finite sanctification capacity and paid charge. A successful miracle restores actual shared HP up to the configured cap (default 20), without erasing structural injuries, reviving the dead or creating resources. Sacred Domain (X) transforms an active sanctification into a nonstacking, shared site reserve (default six uses, 480 seconds); local eligible practitioners can draw on that reserve, and a patron may revoke it. Divine Mandate (XI) consumes domain capacity, charge and exact contextual mission permission on attempt; only success earns proof. Sacred Ministry (XII) adds separately approved institutional healing, requires actual treasury authority/credentials, rechecks consent, funds and capability at delivery, and transfers existing funds only on successful HP restoration. Failed delivery spends charge and capacity but does not heal or pay. Recipient offers and treasury requests are visible only to relevant actors. All durations, effects, titles and prices remain candidate design values, not recovered canon. No campaign migration or DP generation.

Focused Node.js 22 suite: 36 passed (12 early, 11 middle, 13 advanced); locally tested files match published blob hashes. Four full-engine scenarios committed, including the advanced trajectory; full-engine execution and broad regression/remote CI remain unverified in this workspace.


## Divine Mysticism — apex Consecrations

The opt-in `withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw())))` builder extends newly registered laws through Consecration XVI. Greater Restoration (XIII) treats one named existing structural injury on a living local patient; exact patron approval and separate patient acceptance are required, and the attempted rite consumes charge, domain capacity and consent even on failure. It does not modify HP, unrelated injuries or death records. Sacred Incarnation (XIV) is a paid, finite personal manifestation bound to the original domain generation, capable of supporting contextual attempts away from the shrine while consuming the same source reserve; it expires or may be dismissed without losing proof. Sacred Sovereignty (XV) adds exact mission authority, consuming both incarnation and domain capacity and charge on attempt. World Sanctum (XVI) links one other registered shrine of the same patron and law to the existing domain following exact mission approval, known destination and paid successful formation. Eligible practitioners physically at the linked shrine consume the original domain reserve; no actor movement, new reserve, or overlapping sacred field is created. A patron can revoke the link without destroying the source domain. Expiration, exhaustion and replacement of the domain disable old links and incarnation. No DP conversion, resurrection, or new identities. The six-use domain remains unchanged; a practitioner may renew it through existing paid rites before linking. All names and candidate values remain provisional.

Node.js 22 focused suite: 49 passed (12 early, 11 middle, 13 advanced, 13 apex); local source and test blob hashes match published GitHub files. Five full-engine scenarios committed, including apex restoration, sovereignty and linked sanctum trajectory; the full-engine suite and remote CI have not been confirmed in this workspace. No campaign migration.


## Divine Mysticism — final Consecrations

The opt-in `withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))))` builder completes the candidate 18-Consecration ladder while retaining all earlier law records. Transcendent Communion (XVII) requires a live source domain and linked sanctum, exact registered contextual mission, independent patron approval and separate acceptance by an eligible same-patron practitioner physically at the linked shrine. The partner prepays six of their own sacred charge; the source spends sixteen charge and one shared domain use on the attempted feat, with a +12 contextual modifier. Divine Theophany (XVIII) additionally requires a separate actual patron action sealing the accepted mission, paid from the patron's existing shared mana (four by default). The source spends eighteen charge and two shared domain uses for a +14 contextual modifier. Consent, seal and mission permission are single-use; refusal, revocation, expiration, exhausted or replaced domain, absent/dead peer or dead patron block delivery. Failed attempts consume committed resources but confer no proof. No DP/DEU conversion, new divine identity, automatic ascension or divine rank promotion occurs. Numeric effects and names remain provisional; prior laws need not migrate.

Node.js 22 focused suite: 59 passed (12 early, 11 middle, 13 advanced, 13 apex, 10 final). All ten focused source/test blob hashes verified against GitHub. Six full-engine scenarios committed, including separately owned partner and patron actions; full-engine and broad regression execution remain unverified locally. The native ladder is implemented, not the entire Mysticism identity/inheritance, combat or world-content package.


## Divine Mysticism — inherited architectures and aptitude

The optional `withMysticismIdentity(completeMysticismLaw)` builder adds six correlated aptitude families (vessel, liturgy, mercy, manifestation, sanctuary, concord) to the 18-stage native law. The authoritative grouped base potential remains intact; one focus rises by a grade and its adjacent family falls by a grade within the F–SS limits. Assessment reveals these privately. `mysticismHeritage()` returns 42 graded constitutions (seven grades across each of six families) and six Supreme identities, with shared catalogue definitions, lineage keys and unique Heavenly Birth Apparitions. The 18 Legendary/Heavenly/Divine identities and six Supreme identities have two earned evolution stages each. Awakening costs mana; evolution requires the named Consecration threshold, prior stage, successful rite, and paid charge and mana. Dormant traits confer no native effects. Vessel heritage increases real paid charge capacity and preparation efficiency; liturgy heritage improves relevant rolls; mercy increases actual healing up to missing HP; manifestation extends finite use capacity; sanctuary expands the existing shared reserve at formation; concord reduces only the originator's charge cost, never the independent partner's or patron's contribution. The six Supreme identities are Heart of the Living Reliquary, Eyes of the Sacred Word, Merciful Origin Bloodline, Seraphic Incarnation Bloodline, Crown of the Boundless Sanctuary, and Throne of Sacred Concord. The Eyes can discover a registered local shrine fact through a paid action without awarding permission. Shared population weights, family transmission and witness-aware Supreme birth law remain authoritative; descendants inherit dormant anatomy, not attained Consecrations or evolution. Existing laws are unchanged; no campaign migration or automatic upgrades. All new names and values are provisional.

Node.js 22 focused suite: 72 passed (59 preceding Mysticism tests, 13 identity tests including shared family, inheritance and birth integration). Seven full-engine Mysticism scenarios committed but not executed in the partial local workspace. Full regression and CI remain unconfirmed.


## Divine Mysticism — persistent temples and religious service

The optional `withMysticismInfrastructure(completeMysticismLaw)` builder connects Mysticism to established shrines, organisations, professions and health. New `mysticismTemples` records bind a shrine to an existing organisation, named credential and bounded sacred reserve; new `mysticismServices` records describe named provider/patient, service fact, treatment and fee. Registration cannot preseed charters, reserves or completed contracts. A qualified Consecration VIII practitioner with treasury authority must earn an exact charter permission and pay 12 charge to commission the temple. Qualified Consecration II practitioners may deposit their own charge into the same persistent reserve, up to the configured cap. A living patron may suspend the temple; reopening requires fresh paid charter approval, preserves the reserve and invalidates earlier service offers. Qualified Consecration IX providers may heal actual missing HP; XIII providers may restore one named injury without changing HP. The patient need not be enrolled in Mysticism. Exact patron approval, independent patient acceptance, separate authorised treasury funding, live local patient/provider and current credential/role checks are mandatory. Delivery spends four personal charge and 12 or 16 contributed charge on attempt. Successful services transfer existing funds and apply real health changes, including inherited healing capacity; failed services neither heal nor pay and consume consent/permission. Contract states distinguish completion and failure, and a participant may cancel an active offer. Known temple status and restricted service/finance views use the existing actor knowledge owner. This is persistent institutional infrastructure, not a fully autonomous religious economy or completed combat system. No DP creation, deity promotion or migration.

Node.js 22 focused regression: 86/86 passed (72 preceding Mysticism cases plus 14 infrastructure cases), including actual apprenticeship, skill acquisition, wages and qualification through shared professions; local changed module and test hashes match published source. GM registry wiring published, full-engine scenarios and broader regression remain unexecuted in the partial local workspace. Values and institution rules provisional.


## Godhood — early Divine Firmament

The recovered A-CON-04 reconstructed design preserves sixteen named Divine Ranks and eleven Firmament groups totalling 1,179 conventional positions: origin 1, spark 1, domain facets 24, authority axes 12, channels 144, nodes 288, interfaces 432, existence anchors 216, legacy chambers 36, essence chambers 24 and sovereignty nucleus 1. The new optional `candidateGodhoodLaw()` and `divineFirmamentEnroll` registry extend actual existing divine identities only, including linked ascended patrons and traditional gods. Enrollment establishes origin, not an earned rank or free DEU. The first four ranks have executable opening and capability prerequisites; eighteen positions including origin/spark are accessible through rank IV, and the remaining 1,161 are reserved, not implemented topology. Finite registered essence sources transfer their actual stock into an actor's DEU reserve through paid-time gathering, bounded by personal capacity and grouped potential. Native attempts spend DEU even when unsuccessful; neither source transfer nor advancement creates DP or converts DP/mana into DEU. The recovered reference capacities are used as candidate reserve caps (10,000 / 50,000 / 250,000 / 1,000,000 for I–IV), not advancement thresholds.

Divine Spark requires a genuine existing divine identity and successful paid ignition; Nascent God requires dependent identity/essence axes, channels, nodes and essence chamber, then paid circulation stabilization. Lesser Divinity requires domain architecture, known registered jurisdiction, an independent custodian's explicit recognition and a successful scoped contextual feat. Rival claims cannot acquire the same domain; recognition can be declined or withdrawn before proof, and failed feats consume the approval. Earned authority belongs to the deity, not borrowed continuing permission. Established Divinity requires anchoring architecture and a paid persistent existence anchor in the established domain. Domain and anchor contextual use spend finite DEU and support registered actor-owned actions. This is not yet general conceptual authority, combat, autonomous divine economy or avatar/afterlife continuity. Existing living/postmortem ascension prerequisites and linked identities remain unchanged; stronger native ascension eligibility, sustainability, divine legacy/patronage investment, opposition and wider Firmament topology remain future development. Numerical costs, early connectivity, custodian recognition and source throughput are provisional engineering choices.

Focused Node.js 22 tests: 14/14 Godhood plus 86/86 Mysticism passed together (100 total); two new source/test blob hashes match published versions. Shared engine, registry, NPC goals and routine wiring syntax checked; one full-engine trajectory appended to divine-identity.test.mjs, unexecuted locally. Broad engine regression and CI remain unverified. No campaign migration.


## Godhood — intermediate Divine Ranks V–VIII

Opt-in `withMiddleGodhood(candidateGodhoodLaw())` adds 32 dependent Firmament openings, eight per transition, for 50 accessible positions through High God. The remaining 1,129 positions are catalogued but reserved. Earlier four-rank laws stay valid and unchanged. Minor God forms a persistent domain reservoir (40,000 DEU formation, 200,000 default capacity), actually deposits and returns operational DEU without duplication or passive generation. True God requires expanded jurisdiction/connection architecture and successful actor-owned registered independent authority feat (25,000 DEU, +7 native modifier above base potential). Greater God forms a finite local manifestation (200,000 DEU, 300 seconds, four uses by default); own contextual applications cost 5,000 DEU and one use on attempt. A deity can offer a named independent recipient one exact contextual grant (1,000 DEU offer), requiring separate acceptance, local knowledge, live local deity, active original manifestation, unspent context and 5,000 DEU from the source on actual attempt. The source pays and one manifestation use is consumed on either outcome. Recipient may decline, deity may revoke only that grant, expiry/dismissal/replacement prevents delivery. No new divine identity or automatic allegiance. High God requires expanded opposition/continuity architecture and successful contest with a live rival deity whose separately recognised domain has the same concept and location and an active manifestation. Contest costs 100,000 DEU and one source use on attempt; rival rank adds to registered DC, separately paid fortification (25,000 DEU) adds six DC and is consumed on attempt. Success suppresses one rival manifestation use, without taking domain, health, DP or identity. No comprehensive opposed combat, avatar or survival simulation. Gather throughput scales from rank IV in the optional law, bounded by talent, finite source stock, target quantity and personal capacity. All costs, topology and functional transition designs are provisional; recovered rank titles and reference capacities retained. No campaign migration.

Focused Node.js 22 regression: 25/25 Godhood (14 early, 11 middle), 86/86 Mysticism, 111 total passed. Changed source/test blobs matched GitHub. Module fixtures use actual state transition functions, simulate time, mana and contextual outcomes; complete engine transaction/replay and NPC decision regressions remain unverified. Next: IX Divine Lord to XII Divine Sovereign, broader jurisdiction/delegation, interconnected divine infrastructure and Divine Kingdom foundations.


## Godhood — advanced Divine Ranks IX–XII

Opt-in `withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))` adds 32 dependent Firmament positions, for 82 accessible through Divine Sovereign; 1,097 positions remain catalogued but reserved. Divine Lord requires completed integration architecture, a compatible same-concept jurisdiction at a distinct location, an independently owned custodian's acknowledgment and a successful registered contextual feat (100,000 DEU petition, 1,000,000 DEU feat). Primary and satellite ownership are mutually exclusive across deities; expired, declined and failed claims cannot confer authority. Divine King requires formation of a satellite network buffer (2,000,000 DEU formation, default capacity 2,000,000), actual deposit and conserved routing into the existing primary reservoir, subject to both capacity limits. Withdrawal returns existing stock and never creates DEU. Divine Emperor founds a persistent kingdom outpost at the recognised satellite (10,000,000 DEU), not an independently created world or a duplicate actor. A named local recipient can voluntarily invoke an exact registered contextual grant (10,000 DEU to offer, default 180 seconds, 50,000 network DEU on attempted delivery, +9 modifier) while the living deity is elsewhere. One grant at a time; expiry, revocation, changed location, missing knowledge, spent context, insufficient reserve and source death prevent use. Divine Sovereign requires full advanced architecture and a successful scoped personal-law feat (30,000,000 personal DEU and 100,000 network DEU per attempt, +14 above potential); the earned law improves later kingdom grants to +12 and reduces their reserve expenditure to 25,000 DEU. No DP conversion, new actor, involuntary recipient action, arbitrary world creation or general conceptual authority. Advanced-law gathering limits rise to 100,000,000 per registered draw, still constrained by actual finite source stock, capacity and potential throughput. Earlier four/eight-rank laws remain compatible; no migration. Numerical costs, topology, bounded kingdom scope and personal-law effects are provisional engineering choices.

Node.js 22 focused regression: 36/36 Godhood (14 early, 11 middle, 11 advanced), 86/86 Mysticism, 122 total passed. All four changed source/test blob hashes matched local tested files. Tests use actual native validation, planning and application, with simulated movement, time and contextual outcomes. Full-engine transactions, NPC decisions, broad regression and CI remain unverified. Next: XIII Ancient God to XVI Supreme Divinity, remaining Firmament topology and distinct continuity, primordial authority and sovereignty capabilities; subsequent native identity and divine economy development.


## Godhood — primordial ranks and conventional Firmament completion

Opt-in `withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw())))` completes the 16 recovered named Divine Ranks and all 1,179 conventional Firmament positions. The 1,097 new positions are generated deterministically from the recovered group counts: four successive structural bands, predecessor and cross-group dependencies, rank-specific paid openings, and a final Sovereignty Nucleus dependent on the terminal positions of all seven remaining groups. Openings can be individual or grouped into an atomic, paid constellation of up to 64 eligible positions in the same band/group. Failure spends the cost and opens none. Later ranks require completed previous structural bands; missing dependencies invalidate saved architecture. This is reconstructed functional topology, not 1,097 distinct recovered abilities or original canonical individual positions.

Ancient God requires a paid continuity lattice (20,000,000 DEU formation, default 1,000,000,000 reserve capacity), actual contributed essence and successful restoration of missing shared HP (up to 40 per 10,000,000 reserve DEU attempt). No age threshold, resurrection, automatic death avoidance or duplicate health owner. Primordial God requires further architecture and successful restoration of a known finite essence source in an owned jurisdiction, transferring personal DEU into existing capacity rather than generating free energy. Primordial Sovereign requires independent consent from a compatible deity in its distinct recognised jurisdiction, exact transfer terms, real available donor essence and recipient capacity, and successful delivery. A paid offer costs 1,000,000 DEU; acceptance/decline belongs to the recipient, and revocation belongs to the source. Failed delivery consumes paid DEU and permission but confers no transfer or proof. Supreme Divinity requires all conventional openings including the Nucleus, actual finite source capacity in both owned domains, and successful simultaneous distribution to both. The source spends twice the distributed amount plus 50,000,000 personal DEU, 100,000 primary reserve and 1,000,000 network reserve on attempt; success alone increases source stock and grants proof. All expenditures and mechanical effects are provisional. No DP conversion, source duplication, new identity, unrestricted conceptual power or automatic world creation. Earlier 4/8/12-rank laws remain valid; no campaign migration.

Node.js 22 focused regression: 46/46 Godhood (14 early, 11 middle, 11 advanced, 10 apex), 86/86 Mysticism, 132 total passed. Five changed source/test blob hashes match GitHub. Focused fixtures exercise native validation, planning and application with simulated time, movement, damage and success/failure outcomes; full engine transaction and NPC regression and remote CI remain unverified. Next: nine grouped Godhood aptitudes and the four recovered Supreme inheritance architectures, shared hereditary laws and birth manifestations; then DP/patronage economy, divine kingdom expansion and other native interfaces. Full Godhood and wider engine development are not complete.


## Godhood — correlated aptitudes and inherited divine architecture

Optional `withGodhoodIdentity(completeGodhoodLaw)` retains the recovered nine aptitude families: origin, essence, affinity, authority, manifestation, legacy, construction, opposition, sovereignty. Each derives from the existing grouped potential with one focus up and adjacent family down within F–SS, privately assessed. `godhoodHeritage()` returns 63 graded Common–Divine identities and four recovered Supreme names with their additional anatomical counts. Origin of First Firmament: 24 additional facets, 24 axes, 288 channels, 48 essence chambers (48/36/432/72 including conventional anatomy). Eyes of Eternal Jurisdiction: 72 additional facets (96 including conventional) and 1,152 separate analysis nodes. Unbroken Divine Origin: 648 additional anchors (864 including conventional), 12 layers. Blood of Celestial Dynasty: 72 additional legacy chambers (108 including conventional), 432 distinct lineage interfaces. Ordinary traits modify scoped native rolls; Legendary/Heavenly/Divine and Supreme traits have two paid evolutions at ranks VI and XII. Supreme expression unlocks one third of its additional anatomy, further earned evolutions unlock two thirds then the full count. Additional structures require paid opening in batches of up to 64, cost 10,000 DEU each; these are separate group counters and do not count as ordinary Firmament openings or replace native advancement prerequisites. At full opened anatomy Origin triples personal essence capacity, reduces structural opening expenditure by up to half, increases draw throughput by up to four times subject to actual stock, target and capacity, and strengthens scoped authority. Eyes discover local registered jurisdiction facts through paid action without permission or ownership, and additional facets/analysis nodes improve scoped rolls. Unbroken triples continuity reserve capacity and increases living recovery by up to 60 HP beyond the default 40; no resurrection. Dynasty triples network reserve capacity and reduces paid kingdom grant expenditure by up to half, with unchanged consent, source and recipient ownership. Shared family, inheritance pool and regional birth apparition rules reused; a descendant inherits dormant identity, not divine status, rank, opened structures or evolution. Recovered names and anatomical counts retained, effects/costs and apparition descriptions provisional; no campaign migration. No expanded divine death continuity, complete combat, DP economy or Sea of Souls yet.

Node.js 22: 58/58 focused Godhood (46 preceding and 12 new identity cases), 86/86 Mysticism, 144 total passed. Six changed code/test blob hashes match GitHub. Tests use native validation/planning/application and actual family/inheritance/birth modules, with simulated native action outcomes, movement and time. Full engine integration, autonomous NPC decisions, broad regression and CI remain unverified. Next: native patronage/DP economy and divine investments using shared existing identities, legitimate recognition, actual institutions and unique achievement events; later kingdom/world expansion, Sea of Souls and other native interfaces.


## Divinity Points — recognised patronage and initial investments

Optional `patronages` accounts attach to the existing divine identity DP balance; registration retains opening balance and starts at the current world day, without creating new money. Independent deity offers and authorised institutional officer recognition establish patronage. The candidate daily formula is N + 10T + F: eligible living/active nondivine descendants of the linked mortal in the registered family, distinct locations of the deity's earned primary/satellite divine domains, and independently professed primary faith (one per actor). Effective territory here is only the existing divine-jurisdiction location proxy, not political territory ownership. Traditional gods need no invented genealogy. Shared action chronology pays each crossed 86,400-second day boundary using the pre-action eligibility snapshot; the change at action completion affects subsequent days. No retroactive accrual, income from switching perspectives, or independent clock. Ending recognition disables income and revokes outstanding warnings. Ledger retains opening + passive + events - spent with safe integer saturation. Named contextual feats or demonstrations may have predefined apportioned achievement awards; only the correct actor's actual successful registered action earns eligible shares, once per target, with no redistribution of ineligible shares or retroactive registration of completed feats. Award totals remain private to GM and the deity's own ledger.

A registered Mysticism shrine can receive a persistent patronage improvement: deity rank III or greater spends 500 DP and 1,000 DEU, then an independent treasury officer at the shrine spends actual organisational construction materials, 2 mana and registered labour time. Investment alone does not build the asset, create materials, compel obedience or generate DEU. A built shrine permits paid divine warnings (50 DP and 100 DEU) conveying an actual fact already known to the deity to a named eligible descendant/adherent who independently receives or declines at the shrine. Offers expire after 300 seconds or may be revoked; no refund or forced knowledge. New action intent `patronage` uses the normal engine, NPC goals, shared time, registration and private views. Other intervention prices, blessing maintenance, fate/aegis/smite, vein/lineage-array investment, pantheons, expanded territory/kingdom economy and Sea of Souls remain future development. Costs except recovered DP shrine/warning prices, eligibility rules, primary faith and delivery limits are provisional. No migration.

Node.js 22 focused regression: 12/12 patronage plus 58/58 Godhood and 86/86 Mysticism (156 total). The two new focused code/test blobs match the local tested files. Engine integration syntax checked and an additional full-engine scenario committed in patronage-engine.test.mjs but not run in the partial workspace; broad regression and CI remain unverified. Next: additional interventions and investments with scoped native authority, paid delivery, voluntary consent where applicable and actual assets.


## Patronage — scoped blessings and infrastructure investments

The existing patronage action intent now supports dream messages (25 DP, 50 DEU), Fate (100 DP, 500 DEU, rank III, +3 on one future contextual attempt), Fortune (300 DP, 2,000 DEU, rank V, +6 on one future contextual attempt), and Aegis (250 DP, 1,500 DEU, rank IV, absorbs at most 12 damage on one named physical contextual attempt). Dreams use the existing built-shrine consensual fact delivery, not a sleep simulation. Blessings require a known built shrine, eligible named recipient, exact registered unused contextual mission at that shrine, independent recipient acceptance, and a live recognised patron. Grants expire after 600 seconds, can be declined or revoked, and cannot stack on one mission. Ending recognition revokes outstanding grants. Prospective modifiers integrate into the original action resolver before its roll; Aegis modifies only the final physical damage plan, without removing injury or fatal metadata. The single grant is spent on the committed attempt regardless of outcome; no retroactive reroll, automatic success, universal damage immunity or separate health/resource owner. Original DP prices retained, additional rank gates, DEU prices, duration and effects provisional.

Optional `patronageInvestments` records support spiritual veins (2,000 DP and 5,000 DEU, rank V) and lineage arrays (5,000 DP and 10,000 DEU, rank VI). Both require an existing built shrine, independent authorised treasury officer, real institutional materials and defined labour time; funding alone does not construct anything. A vein upgrades one existing compatible essence source in a recognised jurisdiction by a configured capacity increment, without adding stock; subsequent replenishment uses native Godhood mechanics. A lineage array at a registered family shrine extends subsequently offered eligible descendant blessings to 1,200 seconds, improves Fate/Fortune by +2 and raises Aegis absorption to 20. Faith alone does not qualify for this enhancement; earned inheritance traits and rank remain unchanged. Only one source upgrade or array per shrine is permitted for the respective asset. Existing grants are not upgraded retroactively. Ledger spending derives from the persistent funded assets and issued offers. No migration or changes to existing campaign data. Divine Smite remains outstanding; opposed actor damage and lifecycle integration should be developed through shared combat rather than an ad hoc attack bypass.

Node.js 22 focused regression: 25 patronage (12 baseline, 13 new), 58 Godhood, 86 Mysticism, 169 total passed. New/updated focused module and test blobs match GitHub. Resolver and registry integration syntax checked; complete engine regression, NPC decisions and CI remain unverified. Next: scoped divine opposition/Smite, deeper kingdom and patronage interfaces, then Sea of Souls and related identity transition mechanics.


## Patronage — opposed divine manifestations and kingdom sanctuaries

A scoped manifestation Smite (500 DP plus the existing 100,000 DEU opposed-manifestation cost, rank VIII minimum) reuses the native Godhood contest, local compatible domains, active manifestations and independent defender fortification. The patronage resolver now honours actual nonzero DC and success/failure for these actions. Smite adds +4 to the native contest modifier and suppresses up to two remaining rival manifestation uses on success; failure consumes the costs and the original attacker manifestation use without suppressing the rival. Each registered ordinary contest can support one Smite attempt, including failure; aliasing the patronage target cannot reset that expenditure. Opportunity-limited contest references are rejected rather than bypassing the world opportunity owner. Smite cannot inflict bodily damage, seize domains or bypass the existing physical protection pipeline; broader opposed-character combat remains future development. The recovered 500 DP price is retained; the restricted target scope and additional modifier are provisional.

Optional `patronageSanctuaries` and `patronageCare` add persistent staffed kingdom sanctuaries at built patronage shrines within earned satellite jurisdictions. Funding requires a recognised Divine Emperor or higher and 1,000 DP plus 100,000 DEU. Construction requires independent institutional treasury authority, applicable credentials, real material stock, two mana and configured labour time. A named professionally qualified provider must offer a registered care contract and the independent patient must accept within 300 seconds. Both must be living, local and knowledgeable; the deity must remain living and recognised but need not be present. The provider pays two mana and attempts a DC 12 treatment spending 50,000 existing network DEU on either outcome; success restores up to 20 missing HP. No faith, divine enrollment, free energy, injury removal, revival or automatic acceptance. Cancellation, expiry, credential loss, depleted reserve and ending patronage prevent delivery; ending recognition cancels pending care without resurrecting consent on re-recognition. Care details are restricted to the named provider and patient; knowledgeable actors can see sanctuary status. Investment and Smite expenditures reconcile with the existing DP ledger. All sanctuary costs and operational effects are provisional. No campaign migration.

Node.js 22 focused regression: 35 patronage (25 preceding, 10 new), 58 Godhood and 86 Mysticism, 179 total passed. Three modified/new focused source/test hashes match GitHub; engine and world registry hooks syntax checked. Fixtures progress real native Godhood ranks and exercise actual planning, application, resource and state validation with simulated outcomes, time and movement. Complete engine transactions, NPC decisions, full regression and CI remain unverified. Next: Sea of Souls and divine identity transitions, retaining the recovered distinction between unformed/nonconscious essence and independently agentic souls, followed by further kingdom, territorial and combat development.


## Sea of Souls — discovery, essence handling and transition candidacy

Optional `seaRegions` and `seaEntries` register finite known search basins and classified observations (unformed, nascent, dormant, departed, preserved, echo and fragmented). A recognised deity of rank III or above can pay the recovered 100 DP single / 1,000 DP ten-search prices, plus candidate equal DEU expenditure, to sample undiscovered available entries in a known local basin through shared deterministic RNG. No guaranteed grade, ownership, duplicate discovery by that patron, new identity or forced recruitment. Results are private to the discovering deity; entries retain shared availability and material state. The ten-search option requires ten available entries. Nascent, dormant, echo and fragmented observations carry no fabricated actor or assumed consciousness; they are not recyclable.

Only explicitly unformed material can be combined with another discovered same-grade unformed deposit or transferred into an existing local soul-essence gathering source. Each committed transfer consumes 100 operational DEU, conserves recorded material and is separately tracked once. It does not generate DEU, combine conscious identities or erase existing souls. Departed and preserved records reference existing mortal actors and lifecycle deaths; preserved soul agency is available only where the native Soul or Covenant continuity already supports it, the original death and anchor remain valid, and the actor has not already ascended. A deity may offer an exact registered eligible postmortem ascension candidacy to a discovered retained actor (100 DEU). The actor independently accepts, declines or withdraws; the patron can revoke and recognition termination cancels outstanding consent. Proposals expire after 300 seconds and do not create a god, revive a body, copy memory or merge resource owners. The existing ascension transaction remains authoritative; an accepted timely matching proposal becomes fulfilled only after that actual ascension succeeds, while other outstanding offers are revoked. Legacy ascension eligibility remains unchanged. This package provides an initial Sea registry and ascension-support foundation, not autonomous soul generation, completed reincarnation, preservation for otherwise unretained departed souls, or conscious identity fusion. Candidate costs, classification implementation and search conditions remain provisional; no migration.

Testing: the final committed Sea suite passed 11/11, existing patronage 12/12 and blessings/investments 13/13 (36 total) in a synchronous V8 harness loading the actual committed modules, with an assertion adapter and JSON cloning for the fixtures. A larger regression hit the connector tool-call limit before completion. Engine/registry changes syntax checked; native Node test runner, full-engine transactions and broader regression/CI not verified in this pass. Next: actual reincarnation and compatibility/continuity transition architecture, then expanded divine-world interfaces and remaining roadmap development.


## Sea of Souls — reincarnation and exclusive mortal continuity

Optional `seaBodies` register unused mortal incarnation destinations with a name, location, health capacity, minimum observed soul grade, minimum integrity and bounded factual memory limit. Reincarnation requires an existing discovered preserved mortal soul, native retained continuity, actual soul integrity (configured minimum 50–100), at least 50 coherence and consciousness and 10 available SU. A recognised patron uses the existing exact transition proposal (100 DEU); the retained actor independently accepts, declines or withdraws. The accepted proposal is not a birth or transfer. The same soul must perform `complete-reincarnation` before expiry, rechecking all compatibility, recognition, availability and consent conditions. Completion spends 10 SU, creates one fresh mortal actor with the original controller, new health, zero mana, baseline attributes and a new age-zero lifecycle, and records a persistent old-to-new identity link. Only exact selected previously known factual memories within the destination limit (0–10) survive; an NPC retains its existing personality and care policy, but not relationships, goals, consents or unsupported episodic memory. No copied cultivation rank, heritage, skills, family affiliation, divine status, inventory or estate. The original corpse, death, historical soul record and assets remain unchanged except for the paid SU. Former incarnation cannot perform actions, use retained Soul/Covenant continuity or ascend. Destination IDs cannot also be used as ascension destinations. Linked new actors can progress independently; previous incarnation remains historical rather than a second playable soul. Both identity directions appear only in the corresponding actor view. No migration, existing campaign modification, occupation of another actor, or automatic birth-family allocation.

Compatibility thresholds, memory limits, SU cost and fresh-body model are provisional engineering choices, not recovered canonical detailed reincarnation laws. Current embodiment requires an already-retained mortal with a native Soul resource record; nascent/dormant candidates, new preservation of otherwise unretained souls, biological family birth integration and advanced reincarnation inheritances remain unfinished. Final committed-source synchronous V8 focused harness: 8/8 reincarnation and 11/11 Sea tests passed (19 total); standard Node runner, full-engine transactions and broader regressions were not executed for this package. Shared resolver/registry changes syntax checked. Next: independent soul candidate development and paid preservation compatible with shared continuity, then remaining divine-world interfaces.


## Sea of Souls — independent candidates and finite preservation

Optional `seaCandidates` links a registered nascent or dormant Sea observation to an already registered independent spirit actor with native Soul enrollment and matching grouped soul potential. No automatic creation or ownership of a person. Awareness requires the spirit's own first native transformation proof, intact coherence/integrity/consciousness (50 minimum), and 5 SU; stability requires awareness, three native proofs and another 10 SU. These are Sea development capabilities, not additional native rank awards. The original actor retains all existing knowledge, personality, action and resource ownership. The existing patronage action dispatch supports independent candidate actions even if the referenced patron ends recognition; the patron reference is a routing account, not permission. A deity can offer a discovered local candidate one known fact for 250 DEU; acceptance or refusal belongs to that actor. Stable candidates can offer the same scoped mentorship to another candidate in their own basin for 5 personal SU, without deity permission or expenditure. Offers expire after 300 seconds; ending recognition revokes outstanding divine offers but not peer offers. No forced instruction, obedience, granted cultivation proof or disclosure of the message before receipt.

A discovered departed mortal who has an actual native Soul record, at least one native transformation, at least 50 coherence/integrity/consciousness and no already active native continuity or prior identity transition may receive a rank V+ recognised deity's preservation offer costing 5,000 DEU. The deceased actor may independently decline or accept within 300 seconds; acceptance costs 5 SU and binds the existing identity at its existing location for 86,400 seconds. The preserved actor can renew active continuity by spending 5 SU, or voluntarily release it, independently of patron recognition after acceptance. Expiry, release, lost integrity, death-identity transition or displaced location removes eligibility; the same departed identity cannot receive a second preservation grant. No resurrection, new corpse, healing, soul resource creation or consumption of a conscious identity. Active sponsored preservation now supports the existing Sea ascension and actual reincarnation proposals, requiring continuity throughout the relevant Sea action. Original departed classification remains historical; effective classification and retention appear in private discovery views. Legacy ascension mechanics otherwise unchanged. Candidate costs, thresholds, one-day duration, eligibility and stage rules are provisional; no campaign migration. This is an initial independent development foundation for already registered spirits, not autonomous generation of nascent souls from unformed essence or full soul ecology.

Testing: 11/11 new development and preservation tests passed on final code commit 012dd8ce; 8/8 reincarnation and 11/11 Sea tests passed at 2958df32 before the final peer-mentorship refinement. Tests executed in synchronous committed-source V8 harness with assertion/clone adapters; the tool-call limit required separate batches. Fixtures exercise native-state interfaces but use simplified pre-existing spirit and soul records. Standard Node runner, full engine/NPC integration and broad regression/CI remain unverified. Next: expand divine-world and kingdom interfaces, including pantheons, legitimate jurisdiction/territorial development and connected institutional services, then wider native system expansion and shared combat development.


## Divine politics — recognised territories, pantheons and allied kingdom aid

An explicitly registered `divineTerritorialPolicies` record (`{mode:'recognised'}`) replaces only that patron's legacy location-proxy T in N+10T+F. Existing accounts without the opt-in keep their prior rules. Registered `divineTerritories` require an actually earned primary/satellite jurisdiction at the same location, a known existing territory entity linked to an existing political organisation, and separate recognition by a living local authorised officer (credential checked where applicable). The deity proposes; an independent officer recognises or rejects; either party may release. Only recognised distinct locations count, with exclusive recognised entity/location across the new records; shared day-boundary accrual is unchanged and no past income is recalculated. Ending patronage releases these claims. Recognition measures local effective authority, not ownership of all land, population or political sovereignty. It does not duplicate or transfer native domain ownership.

Registered `divinePantheons` attach to existing council organisations and require a recognised rank III+ deity's charter proposal plus an independent authorised officer's ratification. Founders invite individual eligible gods; they personally accept or decline within 600 seconds. One divine pantheon membership per deity; departure and dissolution cancel relevant pending offers. Pantheon membership does not confer ordinary institutional office, control of other actors, faith, inherited rank or shared DP. Living recognised members remain separate actors. A rank XI+ donor with its actual kingdom network outlet at the council location can offer a named member up to 1,000,000 existing network DEU. Recipient independently accepts within 300 seconds; both must be living, recognised and locally present, know the council and retain membership. Acceptance transfers actual donor network stock to the recipient's personal DEU, bounded by the latter's native/inherited capacity. Refusal, revocation, expiry, reserve depletion and departure prevent delivery without resource generation. Cross-pantheon aid additionally requires the exact existing active institutional alliance between their councils and co-located councils; offered, ended or non-alliance treaties cannot authorise delivery. This is local kingdom-outlet aid, not a bypass of primordial remote authority transfer. Ending patronage cancels pending offers and disables that deity's active benefits; remaining memberships are independent. Only appropriate participants/officers receive private political views. All new membership, territorial scope and transfer conditions are provisional; no existing campaign migration.

Testing: 11/11 new divine-politics cases and 12/12 existing patronage cases passed at code commit 509b4e3c using the committed-source synchronous V8 harness with assertion/clone adapters and one previously fetched dependency reused per batch to respect the connector call limit. Tests exercise actual patronage registration, validation, planning, application, income and views with simplified native/political state fixtures; the alliance-state cases do not execute the original politics resolver. Registry and patronage wiring syntax checked. Standard Node runner, full engine/NPC transaction regression and remote CI remain unverified. Next: expand Divine Kingdom release and anchored independent world interfaces using existing dimensional/world-scope mechanics, settlements and services, rather than creating a separate resource or actor owner.


## Divine Kingdoms — anchored public worlds and settlement infrastructure

Optional `divineWorlds` extends an earned rank XI+ kingdom network into a distinct, already registered public world-scope region with its existing biosphere, governing organisation, finite compatible divine source and two genuine institutional dimensional gates in opposite directions. The deity proposes the anchor, and the independent rank XII+ dimensional gate architect with institutional treasury authority must accept using actual attuned, live, supplied gates. Release costs 1,000 DP and 1,000,000 personal DEU, reconciled in the existing patronage ledger. The destination's independent authorised officer must then recognise or reject the domain locally. Recognition does not seize territory, create land, generate population, or automatically change the DP territorial policy. Private owner-only dimensional inner worlds remain protected and are not repurposed or entered by these actions. A settlement requires actual institutional material stock, independent treasury authority, two mana and registered labour. Existing living actors may personally petition for residency at that settlement, which an independent officer accepts or declines within 600 seconds. They may withdraw pending or accepted residency from another registered action location; no forced faith, employment, travel, affiliation or ownership. Physical entry and departure use existing ordinary travel and dimensional gate actions, not a teleport bypass. At rank XII+, the patron may consecrate the settled domain into the initial world-stage kingdom for 5,000,000 personal DEU, with an actual present resident, functioning gate pair and nonempty existing biosphere. The existing world-scope/ecology model remains the single source of population and environmental totals.

Consecrated kingdoms permit scoped source supply: the patron at the earned satellite outlet offers an exact amount of existing network reserve (up to 1,000,000 DEU); a distinct local treasury officer receives or declines within 600 seconds. Delivery rechecks the donor's actual reserve, local knowledge, existing finite source capacity and live attuned supplied inbound gate. Acceptance transfers the exact amount from network reserve to existing source stock, consumes one actual gate use and pays the existing gate price from the destination institution to its transit institution (no duplicate balance or minted resources). This institutional supply operation does not grant the native Primordial restoration proof. Offers may be revoked; suspension or ending patronage cancels pending offers and disables the kingdom service without deleting residents, resources, locations or closing independent dimensional routes. Local authorised officers may resume an eligible suspended kingdom. Historical release, construction and residency remain persisted. The new records use additive registration, existing patronage dispatch, existing actor/health/resource ownership and shared time. No campaign migration. Costs, region reservation, one-world-per-region scope and detailed requirements are provisional. This is an anchored public-world extension, not autonomous creation of a new universe, a private inner-world opening, sovereign conquest or fully simulated settlement economy.

Testing: 10/10 focused divine-world cases passed at code commit ffe34f1d using committed-source synchronous V8 harness with assertion/clone adapters. Actual existing dimensional gate preparation/application and world-scope validation/aggregation exercised; native Godhood progression and patronage accounting were simplified fixture interfaces, and the full engine transaction/NPC and standard Node regression were not executed. Registry/patronage wiring syntax checked. Next: transition from the initial native-system foundations into capability and progression refinement across existing systems; retain outstanding independent kingdom creation/realm opposition and broader ecology/settlement simulation for the relevant shared expansion packages. Comprehensive combat remains a major separate package.


## Capability refinement phase — MC-01 correlated potential and practical development

New opt-in `withMartialRefinement(l)` builds a fresh MC-01 law with a versioned refinement profile. Existing laws, actors, campaign data and the 24 realm proofs are unchanged. The eight correlated grades F–SS now scale total existing Vital Force capacity by 100/110/125/145/170/200/250/300 percent without refilling resources. This includes existing anatomical and inherited reserve contributions, making high potential and exceptional architecture complementary. `open-linked-pathways` attempts an explicitly ordered list of 1–16 conventional meridian/gate slots through the native martial resolver. The actual vital-architecture aptitude permits 1/2/3/4/6/8/12/16 slots per attempt; per-slot cost is 100/95/90/85/80/70/60/50 percent of the trusted target's base Vital Force cost rounded up (minimum one), summed across all slots. All anatomical dependencies must be met by previous openings or earlier members of the same chain. Trait-specific and architecture-specific paths still use their existing access gates. Failure consumes the complete planned force but opens nothing; success opens only the named slots, not a realm. F grade retains the same conventional anatomy and eventual progression access. Existing independent realm proofs remain required.

An actor-specific one-use contextual action can now include a `martialFeat` definition with native law, tissue and intensity. The action must have real physical failure consequences and uses the existing context, health, shared clock and single resolution transaction. Successful surviving completion contributes to that tissue's actual conditioning benchmark at intensity times the physical-architecture aptitude's existing learning scale (1/2/3/5/8/12/20/32); failed, exhausted or incapacitating outcomes cannot grant development. No automatic physiological realm proof, free health or separate experience balance. The optional assessed refinement view reflects actual family-specific aptitude, not incompatible independent rolls. All new profile multipliers and limits are provisional balancing decisions. No migration.

Testing: 7/7 committed `martial-refinement-core.test.mjs` cases passed on code checkpoint 9fd6280f via the committed-source V8 harness with assertion/clone adapters. The separate seven-case `martial-refinement.test.mjs` native integration suite is committed but unexecuted because the connector dependency-loading attempt exceeded its tool-call limit. Engine integration syntax checked; standard Node runner, transaction/NPC/whole-engine regression and CI remain unverified. Next: continue Martial depth with practical technique applications and differentiated inherited capability expression, then equivalent discipline-specific refinement in Soul, Arcane and other native systems; retain distinct progression laws and capability proofs, not a uniform ladder.


## Martial refinement — applied technique mastery and inherited Weapon Memory

The optional MC-01 refinement law now supports `martialTrial` on a one-use actor-specific `martialUse` contextual target with real physical failure consequences. Only a previously proven native technique may earn applied mastery. The existing use planner still checks anatomy, sea, embodiment and apex prerequisites, pays actual Vital Force on either outcome and uses the ordinary contextual roll, health consequences and shared chronology. Successful surviving completion records the exact exhausted successful target against the technique and named application. Intensity (1–10) multiplied by the existing motor-coordination aptitude learning rate yields up to 32 points per trial, capped at 60 total. A lower grade can attain the same mastery through more demonstrated capabilities. Proven (0), Practised (10), Refined (30), Mastered (60) are application mastery tiers, not cultivation realms. Their scoped technique modifiers are +0/+2/+4/+8 and their costs are reduced by 0/10/20/30 percent after existing constitutional economy, rounded upward with minimum one Vital Force. No other application, health, native proof or rank is granted. Trial targets cannot also award physical conditioning. Failure, exhausted target and incapacitating completion do not grant mastery. Existing laws without refinement retain previous effects.

An expressed, fully evolved Weapon Memory constitutional architecture can now perform `transfer-weapon-memory` as a separately paid native action at its actual gift cost. Source and destination techniques must already be proven, share an anatomical pathway and the exact application. Source needs at least 30 directly earned applied points, destination must already have its own successful trial. A successful transfer adds once to that destination/application, capped by the constitutional practice gift, 20 points and remaining room to mastery. It does not remove source mastery, duplicate a technique, grant an inherited constitution to another actor or allow inherited points alone to qualify as source expertise. Failure pays the native cost without transfer. Existing anatomical access, rank and independent proof restrictions remain authoritative. Numerical mastery thresholds, effects, and inheritance transfer restrictions are provisional. No existing campaign migration.

Testing: 8/8 committed `martial-mastery.test.mjs` focused cases passed at 727c63a using the synchronous committed-source V8 harness and assertion adapter. The tests exercise actual mastery planning, application, validation and benefits against simplified native state. The native martial/depth/identity/engine hooks were syntax checked; the full dependency-chain integration and standard Node runner were not executed. The seven earlier core refinement tests remain previous-checkpoint results, not a new combined regression. Next: Soul Cultivation capability refinement, applying its own resonance, integrity, consciousness and continuity laws rather than transplanting Martial mastery or anatomy.


## Soul Cultivation refinement — endurance, spiritual wards and applied insight

New opt-in `withSoulRefinement(l)` requires a fresh complete SC-01 law with the existing 18 transformations. It preserves native anatomical prerequisites, advancement proofs, essence sources and distinct identity measures. Existing laws/campaigns retain their previous behavior. Actual native SU capacity, including expressed heritage and architecture contributions, scales by attained transformation band: 1/2/3/4/6/8/12 times at ranks 1–2/3–5/6–8/9–11/12–14/15–17/18. The existing correlated essence-architecture aptitude (or broad grade where the law has no families) scales that result by 100/110/125/145/170/200/250/300 percent across F–SS. No reserve refill is granted by capacity growth. Coherence remains distinct from SU: at rank III onward its existing native and hereditary capacity scales by band 2/3/4/5/6/8 and spiritual-adaptation aptitude 100–200 percent; pre-fortification coherence capacity is unchanged. Integrity and consciousness remain 0–100 identity measures. Native meditation/stabilization recovery scales by the SU rank factor, and ordinary recovery at rank VI+ is capped at one sixth of the corresponding maximum per successful action. Basic unformed (no form) spiritual access costs may receive a 0–20 percent resonance-control discount, rounded upward and never below one; explicit manifestation/origin/apex form costs retain native prices. Essence stock and rank advancement costs are unchanged. Existing Eternal Lotus recovery respects the refined coherence cap.

`raise-soul-ward` and `lower-soul-ward` are native actions. Rank III+ and functioning identity are required. The trusted raise target specifies base SU 10; actual activation costs 4+2 times attained rank, paid even on failure. A successful activation lasts 300 shared seconds; it cannot be refreshed while active. On the selected spiritual-damage outcome of an ordinary physical consequence, after other existing protections but before shared HP and soul consequences, the active ward absorbs up to 20+2 times rank plus the spiritual-adaptation aptitude's 0–20 percentage points (maximum 70 percent), spending two actual SU per point absorbed. It cannot eliminate the entire positive residual hit, erase injury/fatal metadata, operate on kinetic/magical/environmental/backlash damage, protect native Soul training targets, function after expiry or replenish its own reserve. Residual damage follows the existing physical and soul owners. No new health pool or forced survival. Repeated equal-impact tests demonstrate actual depletion; comprehensive peer battle-duration balancing remains a future shared combat task.

An actor-specific one-use existing `soulAccess` contextual target may declare `soulInsight:{study:'resonance'|'refinement',intensity:1..10}` with actual spiritual failure damage. Existing native prerequisites (III/VII respectively), technique access, knowledge, cost, single outcome and health/lifecycle handling remain required. Surviving successful completion with intact functional identity and the consumed successful context contributes intensity times the existing relevant family learning plus expressed heritage/specialty to the existing study benchmark, capped at that benchmark. No separate XP, transformation, new anatomy, health or identity repair; cannot also award Martial conditioning/mastery. Failure does not grant insight. Numerical scaling, ward duration/costs and recovery cap are provisional responses to the user's combat endurance feedback, not final combat balance. No existing campaign migration. The larger SU/coherence reserves alone do not establish suitable HP scaling or actual high-tier fight duration.

Testing: 9/9 committed core cases passed at 72382b54; 4/4 native integration cases passed at 8c69c383 using the committed-source synchronous V8 test harness with assertion/clone adapters. Native integration loaded all actual Soul module dependencies, registered complete laws and progressed through real native prerequisites to ranks III and VI, tested paid ward success/failure, residual spiritual consequences, ordinary access and applied insight. First core run had an incorrect expected error-message regex (corrected). Full engine transaction, standard Node runner, upper-rank regression and combat simulations were not executed. Next: expand Soul-specific inherited continuity/resonance capabilities and higher transformation applications, then Arcane refinement and the other disciplines, retaining coordinated capacity/damage/cost/defence balancing for shared combat.


## Soul refinement — evolved resonance and cycle continuity

The optional SC-01 refinement law now extends two existing Supreme constitutions, without introducing additional transformation proofs. A fully evolved Sovereign Resonance Heart may attune an already active spiritual ward with a native 12 SU action. Each subsequently paid ward absorption stores half the actual absorbed damage, rounded down, up to the gift amount times attained transformation. It does not refund SU or increase absorption. A separate 4 SU discharge action spends stored resonance to restore missing coherence, bounded by twice the existing gift amount per successful discharge. Both actions must complete while the same ward is active; failed actions pay SU without granting the expression effect. Lowering or replacing the ward discards its charge; expired charge cannot be used. The original integrity, consciousness, HP and native rank are unaffected. Evolved Soul Beyond the Cycle gains a separately paid `renew-cycle-anchor` action: only the actual retained deceased actor at its native death anchor, with functioning identity and no ascension or reincarnation link, may spend twice its existing gift essence cost (currently 8 essence). Success restores at most gift amount times attained transformation SU (105 at VII with the current gift) and at most the gift amount of missing coherence (15), within native refined capacities. Failure spends essence without restoring either. No resurrection, new soul, free essence or copying of identity; the legacy cycle-renewal action remains unchanged. All new numerical effects and costs are provisional. Existing campaigns and laws without the opt-in are unaffected.

Testing: at ae50b28a, 6/6 new inherited-expression cases and 13/13 prior Soul refinement cases passed in separate committed-source synchronous V8 harness runs using assertion/clone adapters. Native progression and actual constitution awakening/evolution through transformation VII were exercised; initial Cycle fixture failures were corrected to respect its existing rank V awakening requirement. The shared resolver disembodied-action hook was syntax checked, not executed as a complete engine transaction. Standard Node runner, broader upper-rank and whole-engine regression, and combat balancing remain unverified. Next: Arcane Cultivation capability and endurance refinement; preserve its distinct spell, circle and mana laws, and revisit upper-transformation applications with the wider combat package.


## Arcane Cultivation refinement — shared mana endurance and applied formula development

New opt-in `withArcaneRefinement(l)` requires a fresh complete Arcane law; the 21 native circle stages (Spark 0 through Absolute Magus 20), grammar, control, throughput, learned principles, anatomy and earned spell/manifestation proofs remain authoritative. Existing laws and campaign data are unchanged. Once ignited, actual shared actor mana capacity (including expressed inherited capacity) scales by attained circle bands 0–2/3–5/6–8/9–11/12–14/15–17/18–19/20 with factors 1/2/3/5/8/12/16/20. Existing correlated mana-architecture aptitude scales this by F–SS 100/110/125/145/170/200/250/300 percent; before ignition the legacy capacity remains. No automatic refill. Ordinary circulation scales by the attained band but cannot exceed actual missing mana; at Circle 6+ each successful circulation action is capped at one eighth of total capacity. Existing constitutional circulation effects retain ownership and costs. Ordinary proven spell use receives a magical-control aptitude discount of 0/3/5/8/12/16/20/25 percent after native efficiency, rounded upward with minimum one mana. Sustained, field, manifestation and origin casts retain their existing native price rules. No changes to advancement costs or spell grammar.

Circle 2+ practitioners may form a mana barrier through the native action resolver for 12+4 times circle mana; failure pays the cost but does not create a barrier. The barrier lasts 300 shared seconds, can be dismissed and cannot be replaced while active. Its absorption budget is (40+20 times circle) multiplied by max(1,floor(circle-band factor/2)). Ordinary selected magical damage may be partially absorbed after existing protection hooks and before the existing shared health transaction, at two actual mana per point absorbed, consuming the same finite barrier budget. Mitigation is capped at 25+2 times circle plus 0–20 points from resilience aptitude, maximum 75 percent, and cannot remove the entire positive hit. No free HP, erased injury/fatal metadata or protection against unrelated damage; loss of stability, death, depletion or expiry disables absorption. Existing physical-action eligibility is unchanged: this is a defensive consequence hook, not a new offensive spell combat system. Fully evolved Heaven's Perfect Circuit at Circle 8+ may reweave an active nonempty damaged barrier, restoring at most one quarter of its maximum budget for three shared mana per point restored. Failure pays mana without repairing; success preserves the original expiry. The inherited ability requires the actual expressed constitution and earned native evolution, not merely a high potential grade. 

A one-use actor-specific existing proven ordinary spell context can declare `arcaneExperiment:{principle,intensity:1..10}` for a different, eligible modifier principle not contained in that spell. Successful surviving completion of the native cast and consumed context contributes intensity times actual comprehension learning (including expressed inherited specialties), capped at the native study requirement. No automatic proof, spell, circle or second XP balance; failure still pays actual cast cost and native stability loss. Sustained, field, origin and manifestation experiments are excluded. The trusted scenario defines the particular experiment; no new spell synthesis grammar or combat attacks are implied. Numerical factors, discounts, barrier costs/duration and repair amounts are provisional endurance choices, not a completed cross-discipline combat balance.

Testing: 8/8 committed `arcane-refinement.test.mjs` cases passed at 2ffd7965 in the synchronous committed-source V8 harness with assertion/clone adapters. All actual Arcane module dependencies were loaded; native enrollment and advancement through Circle 8, field/sustained proof, constitution expression/evolution, ordinary spell expenditure, formula study, barrier depletion and repair were exercised. Upper-circle factor calculations were checked directly, not advanced via full campaign progression. Shared engine wiring syntax checked; standard Node runner, full-engine/NPC regression and comparative combat simulation not executed. Next: Runic Artifice refinement, focusing on its own inscriptions, formation reliability, finite charge and material economy, with further Arcane attack/upper-rank application depth deferred to shared combat and native expansion.


## Runic Artifice refinement — material endurance and calibrated inscriptions

The opt-in `withRunicRefinement(l)` builder requires a fresh complete 16-order Runic identity law with its material/core definitions already populated. It retains the 144 root glyphs, 64 modifiers, native grammar, proficiency, material tolerance, core throughput and existing order evidence. Material durability scales by min(5,1+floor(tolerance/20)), capped at 1000; core capacity scales by min(10,1+floor(throughput/5)), capped at 10000. These are intrinsic properties of the new law's actual materials and cores, not additional resource pools, and all existing consumers of these definitions share the same capacity and durability. Inscription still consumes the actual material/core and starts with zero charge; charging still spends shared actor mana. Higher capacity does not imply increased instantaneous throughput. For example, tolerance-40 material with baseline durability 20 becomes durability 60, and a capacity-50 core with throughput 20 becomes capacity 250 while retaining throughput 20. Do not apply the builder to an existing campaign law; no migration.

A creator-owner at Order II+ can use `calibrate-artifact` on a proven, intact fixed artifact at its location, with a mastered pattern and one actual substrate material. Level limit is min(3,1+floor(order/5)); each attempt costs one material and 4 times the next level shared mana even on failure. Success records the existing correlated energy-circulation and inscription-control aptitude's efficiency and wear reductions respectively, plus five percentage points per calibration level, capped at 45%; actual ordinary direct/core activation metrics are rounded upward with minimum one. Calibration never restores integrity, creates charge or grants order evidence. Advanced network, array, construct, realm-relay, authority, autonomous machinery and grand formation-specific activation costs remain native. Their larger intrinsic stores and durability still come from the same registered definitions. Existing inheritance effects remain distinct and are not replaced. Study and practice gains now use at least the applicable correlated aptitude's F–SS learning scale (1/2/3/4/6/8/12/16), capped at the existing benchmarks.

One-use ordinary contextual `runicTrial:{glyph,intensity:1..4}` on a proven creator-owned artifact can contribute to studying a different eligible modifier glyph after actual successful use and context consumption, capped at its existing study requirement. Advanced modes and simultaneous cross-path training rewards are excluded. No extra XP pool, free material, new pattern mastery or automatic advancement. Failure still uses native expenditure and wear. The trusted world defines the trial. All scale factors, discounts and calibration amounts are provisional endurance decisions pending cross-system combat and formation balance.

Testing: 7/7 focused core cases passed at 501ef2ad; 3/3 native integration cases passed at 3acb5309, via synchronous committed-source V8 harness with assertion/clone adapters. Actual Runic dependencies were loaded; enrollment, native Orders I–V, consumed inscriptions, prepaid cores, calibration failure/success, actual use costs and applied glyph study were exercised. Shared engine hooks syntax checked; standard Node runner, complete campaign transactions, higher-order formation/machinery regressions and comparative combat endurance not executed. Next: Dimensional Arts capability and endurance refinement, retaining its own anchors, passage, boundary, realm and spatial-resource laws.


## Dimensional Arts refinement — lattice capability and spatial endurance

Opt-in `withDimensionalRefinement(l)` requires a fresh complete 19-attainment identity law. Actual native Spatial Resonance capacity (including chamber and primordial-world contributions) scales by attained bands I–III/IV–VI/VII–IX/X–XII/XIII–XV/XVI–XVIII/XIX with factors 1/2/3/5/8/12/16. Existing correlated resonance aptitude multiplies the native capacity by 100/110/125/145/170/200/250/300 percent for F–SS. Awakening initializes its native reserve; later attainment increases do not refill it. Recovery scales with the same band and resonance aptitude, limited by missing reserve and, at VII+, one sixth of capacity per ordinary action. Existing evolved Origin Resonance Vessel harmonization now uses this same capacity and recovery rule. Stabilization scales with lattice aptitude and half-band rounded upward, bounded by actual strain and integrity deficits; native strain ceiling, integrity ceiling, anchor count, load and travel gates are unchanged. Already-earned traverse/navigation receives 0–25% anchoring-aptitude SRU discount after native inherited reductions, rounded upward, minimum one; first proof, travel mana, rifts, institutional gates, realm corridors and world creation retain their native rules. No free travel or unearned proof.

Personal anchored boundaries retain native anchor, locality, duration and integrity requirements. Absorption strength (including existing Absolute Boundary Body bonus) scales by max(1,floor(rank-band/2)). Refined ordinary kinetic, environmental or magical residual damage absorption is limited to strength, available SRU and 35+2 times rank+0–20 boundary aptitude percentage points (maximum 80%), never erasing an entire positive hit. Actual SRU expenditure is max(3,2 per absorbed damage), with two strain per use; resource/integrity/expiry/life checks are repeated at resolution. Injury/fatal metadata remains native. Sanctuary and inner-world ward mechanics remain distinct and unchanged. 

At IV+, `open-lattice-batch` lets correlated lattice aptitude B/A/S/SS form up to 2/3/5/8 independent unopened same-group positions in one native paid action; lower aptitude retains individual alignment. All prerequisite positions must already be present, each position must meet attained rank, duration at least two seconds per position, no nucleus or authority position. Attempt pays full native per-position SRU and strain; success opens all, failure none. No attainment granted. Evolved Infinite Lattice Body retains the unique dependent-pair alignment and low strain. These numeric factors are provisional, pending peer combat and sustained travel balance. No migration or alteration of legacy laws.

Testing: 8/8 new refinement tests and 12/12 legacy native Dimensional cases passed at f639b2b7 using committed-source synchronous V8 harness with assertion/clone adapters, all actual native module dependencies loaded. Actual advancement through VII, known local anchors and directed travel, evolved Absolute Boundary Body, bounded paid ward, simultaneous alignment, failure and unchanged legacy progression tested. Rank XIX capacity/recovery and boundary scaling checked directly; upper-rank full progression, evolved Origin Resonance Vessel integration, sanctuary/world/institutional gate regression, standard Node runner and full engine combat simulation not executed. Next: Living Transmutation refinement, emphasizing biological capability, vitality and finite material/biomass costs while preserving the existing native Genesis path and shared living actor ownership.


## Living Transmutation refinement — Genesis capability and biological endurance

Opt-in `withGenesisRefinement` requires a fresh 17-stage identity law; legacy laws and existing campaign states are unchanged. Actual Genesis Charge and metabolic capacity scale with the attained bands I–III/IV–VI/VII–IX/X–XII/XIII–XV/XVI/XVII (1/2/3/5/8/12/16), separately multiplied by the existing correlated regulation and integration aptitudes (F–SS: 100/110/125/145/170/200/250/300 percent). Stage advancement does not refill resources. Nutrients still consume actual inventory, generating charge consumes actual metabolic reserves and mana, regulation consumes metabolic reserves and mana, and VU conversion retains its original exchange rate. Ordinary charge production at VII+ is capped to one sixth of capacity per action. Symbiotic transfers check the actual recipient's capacity. Earned tissue reconstruction scales with regeneration aptitude and half-band rounded upward, but preserves real substrate costs, injury ownership and maximum HP; first tissue proof retains native yield. 

At IV+, ordinary independent same-axis alignment batches allow B/A/S/SS architecture aptitude to open up to 2/3/5/8 positions, paying full native charge and strain per position and requiring at least two seconds per position. No dependency shortcuts, core alignment or stage grants. Origin Genesis Body's distinctive dependent-pair action remains separate. Demonstrated Stage VIII adaptation scales existing absorption by half-band rounded upward and adaptation aptitude; absorption is capped at 80% of residual damage, leaving a positive residual and paying at least two GCU (one per four absorbed rounded up), one metabolic and one strain per eight absorbed rounded up, plus a native adaptation use. First attainment proof retains its original costs. Native passive protection, advanced treatment, metamorphosis, sanctuary and world-scale consequences retain their own laws. Numbers are provisional pending peer combat balance.

Testing at 0f25f02a: five focused refinement cases and three native scenarios passed using the synchronous V8 source harness (actual native dependencies loaded; Node assertion/clone adapters for focused cases, equivalent native scenario assertions). Actual I–V advancement and correlated reserves (44 legacy, 88 refined F, 220 architecture-focused SS at V), batch failure/success, shared HP/biomass and I–VIII paid adaptation were exercised. The initial native test expectation incorrectly treated SS architecture focus as SS regulation and was corrected; the follow-up adaptation test uses its existing active window. Six changed source/test files passed syntax checks. Standard Node test runner, full engine regression, higher-stage and symbiotic-transfer trajectories not executed. Next refinement candidate: Covenant Arts, following the native power-system development order.


## Spirit Covenant Arts refinement — harmonic capability and reciprocal endurance

Opt-in `withCovenantRefinement` requires a fresh complete 15-grade identity law. Actual personal Covenant Resonance capacity scales with attained bands I–III/IV–VI/VII–IX/X–XII/XIII–XIV/XV (1/2/3/5/8/12) and existing correlated conduit aptitude (F–SS: 100/110/125/145/170/200/250/300 percent). No free refill on advancement. Ordinary resonance recovery scales by environmental resonance aptitude and attained band, capped at VII+ to one sixth of actual capacity per action; sovereign silent fields retain their native recovery restriction and use gate, including the existing Worldbound Covenant Soul exception. Regulation scales by structural resilience and half-band rounded upward, bounded by current strain. Shared mana costs, strain ceiling and the native number of active pacts remain unchanged. Actual recipient capacity is now used consistently for both pact contributions and institutional spirit-service transfers; no amount owed, fee, transfer overhead or consent cost is reduced.

At IV+, `open-nexus-batch` permits B/A/S/SS connection architecture aptitude to align 2/3/5/8 independent same-group positions, each paying its full native CRU and strain cost and requiring at least two seconds per position. Core and sovereignty are excluded; every dependency must already be satisfied. Failure opens none. The inherited Eyes of the Primordial Spirit dependent-pair alignment retains its distinct prerequisites and costs. Already demonstrated cooperative, projection and embodiment manifestations receive up to 25% personal CRU discount (coordination aptitude for cooperative, manifestation aptitude otherwise) after native inheritance effects, rounded upward, minimum one. First proof, spirit-owned authorization, target-specific permission, failure consumption, pact terms, network uses and sovereign authority retain existing rules. No compulsion or automatic assent. Numbers are provisional pending peer combat and sustained manifestation balancing.

Testing at 88cc7891: five focused refinement cases and four native scenarios passed using synchronous V8 committed-source execution with actual native dependencies and equivalent assertions. Native I–V progression compared legacy 40, refined F 80, architecture-focused SS 200 CRU; initial expectation of 240 corrected because conduit aptitude is S. Verified independent alignment success/failure, actual reciprocal transfer and independent acceptance, then native VII amendment and coordination with first cooperative proof 10 CRU, later use 8 CRU, separate spirit permission 6 CRU and consumption on failure. Added regression source; syntax checked changed modules/tests. Standard Node test runner, full engine suite, institutional service transfer, sovereign fields and higher-grade native trajectories not run. No existing campaign migration. Next refinement candidate: Mysticism, followed by native Godhood and patronage refinement as appropriate to their separate laws.


## Divine Mysticism refinement — sacred vessel, finite authority and earned mercy

Opt-in `withMysticismRefinement` requires the complete 18-Consecration identity law. Personal sacred charge capacity (including the existing inherited vessel bonus) scales by attained bands II–IV/V–VIII/IX–XII/XIII–XVI/XVII–XVIII (1/2/3/5/8) and correlated Sacred Vessel aptitude F–SS (100/110/125/145/170/200/250/300 percent); Communion alone still has zero charge capacity. Paid preparation scales native preparation efficiency and inherited rite gain by Sacred Liturgy aptitude and half-band rounded upward, capped at IX+ to one sixth of actual capacity per action. Advancement does not refill charge. Personal charge is not patron Divinity Points, temple reserve, or another practitioner's resource.

Manifestation, sanctification, domain and incarnation now have finite-use capacity computed from their native base, existing inherited bonus, relevant Sacred Manifestation or Sanctuary Architecture aptitude (0/0/1/1/2/2/3/4 additional uses F–SS) and one extra use per three Consecrations beyond the grant's first attainable grade (VI/VIII/X/XIV respectively). The same helper governs validation and initial grant. A higher grade does not restore consumed uses; only fresh approved activation grants a new counter. Duration, territorial and mission scope, independent patron approval, revocation, shared field ownership, and consumption on failure remain unchanged. Previously demonstrated manifest/sanctify/incarnate activation receives up to 25% personal charge discount based on the corresponding aptitude (0/3/5/8/12/16/20/25 percent, rounded upward), never the first proof or delegated authority and partner costs.

Earned Miracle Working and Sacred Ministry HP restoration scales existing inherited mercy yield by Divine Mercy aptitude and half-band rounded upward. The first proof retains its native healing; later healing is capped at actual missing shared HP, requires the named approved mission and patient consent, and spends native charge and shared capacity. Temple heal services use the same established mercy yield; temple reserve, payment and structural injury restoration remain distinct. No resurrection, automatic approval or free resource creation. All values are provisional pending cross-system balance.

Testing at 820cd7b1: five focused refinement tests passed; all four new native tests and all twelve early legacy Mysticism tests passed using actual committed source under synchronous V8 module/assertion/clone adapters (cyclic function imports resolved lazily). Native I–IX progression tested, including Grade IV capacity 18 legacy/F and 54 SS mercy focus, first manifestation 8 charge and repeat 7 with six finite uses, shared sanctuary consumption and patron revocation, actual first miracle 20 HP, failed repeat consuming 12 charge and one shared use, and successful repeat restoring 70 missing HP without removing an injury. No standard Node runner, full engine regression, higher consecration integration or temple-service trajectory executed. No campaign migration. Next: Godhood refinement, preserving native Divine Authority, Divinity Points, Faith and distinct god progression; then patronage/legacy refinement as appropriate.


## Godhood refinement — divine essence, firmament capability and earned authority

Opt-in `withGodhoodRefinement` requires a fresh complete sixteen-rank identity law. The recovered reference DEU curve (10,000 at Divine Spark through 7.5 trillion at Supreme Divinity) is preserved rather than multiplied by an additional rank-band curve. After ignition, actual capacity including inherited Origin essence chambers scales with correlated Essence aptitude (F–SS: 100/110/125/145/170/200/250/300 percent). The unawakened 10,000 DEU ceiling is unchanged. Known local finite-source extraction scales existing native throughput and inherited draw factor by Affinity aptitude after ignition; requested amount, registered source limit, actual remaining source and missing personal capacity still bound every transfer. No automatic refill, no DEU/DP exchange, no creation of Faith or Divinity Points.

From Divine Spark, ordinary `open-firmament-batch` allows B/A/S/SS Construction aptitude to open up to 2/3/5/8 independent same-group native non-apex positions, with all prerequisites already opened, two seconds minimum per position and the sum of each native inherited-adjusted DEU cost paid even on failure. Apex sequential constellation opening and inherited anatomy remain separate. Domain reservoir, network and continuity capacity scale by Construction, Legacy and Essence aptitudes respectively, including existing inherited network/continuity bonuses. The same actual owner capacity governs validation, deposits, routing and recipient capacity for accords. Transfer quantities, source restoration and continuity recovery costs remain exact; stored essence is not duplicated.

Manifestation grants gain 0/0/1/1/2/2/3/4 uses from F–SS Manifestation aptitude and one additional use per three attained ranks beyond VII, only on fresh activation. Established domain, anchor, authority, manifestation activation and personal manifestation use receive up to 25% personal DEU discount, rounded upward, only after their native proof (III/IV/VI/VII/VII). Delegation, rival suppression, first proof, grants, transfers, kingdom and personal-law costs, sovereign integration and required independent assent remain unchanged. All new numerical factors are provisional pending cross-system balance.

Testing at 4b2027c7: 5 focused and 7 native refinement tests passed; legacy early/middle/advanced/apex/identity suites passed 14/11/11/10/12 respectively (70 targeted checks total). Executed actual committed modules and test functions in synchronous V8 with module/assertion/clone adapters. Native refined trajectory reached Supreme Divinity with 1,179 positions and 22.5 trillion DEU capacity for SS construction focus; actual reserve routing, paid continuity, exact accord, opposing authority, source restoration and sovereignty expenditure checked. Grade VII native test verified 600,000 DEU reservoir, eight manifestation uses, 200,000 first/150,000 repeated activation, 3,750 personal use, and unchanged 5,000 delegated use cost with separate acceptance. No Node runner or full-engine transaction regression executed; no campaign migration. Legacy inheritance tests executed on existing identity laws, not every new refinement/inheritance combination. Next: Patronage and Divine Legacy refinement, retaining independent DP/Faith, dynastic and organisational authority and real world consequences.


## Patronage and Divine Legacy refinement — productive institutions and reciprocal growth

Opt-in `refinement:true` at new patronage account registration preserves the native N + 10T + F daily DP formula and adds a separate derived investment return. Built shrines with a living local qualified treasury officer knowing the shrine fact add one DP/day per actual living local voluntary believer knowing that shrine. Built lineage arrays at such shrines add two DP/day per actual eligible living local descendant knowing the shrine. A new legacy-hall investment costs 3,000 DP and 8,000 personal DEU at Minor God or above; funded halls require a separately acting qualified institutional treasury officer, registered material inputs, labour and shared mana to build. Each staffed hall provides two DP/day per eligible local living organisation member who knows both the organisation and shrine fact and is a genuine descendant or voluntary believer, capped at eight members per hall. No fabricated members, converts, descent, skills or resources. Each person is counted at most once per investment category across the patron's sites. Existing base income and achievement shares are unchanged; categories represent separate benefits. Unstaffed, unfunded, unknown or inactive assets do not contribute. Returns use the existing pre-action daily boundary accounting; no retroactive return, automatic funding, conversion of DP to DEU, or extra credit ledger. Ending recognition suspends returns without refunding sunk investment costs. Existing accounts remain unchanged.

Pantheon aid now uses actual refined recipient DEU capacity (including existing inherited bonuses), rather than the legacy cap alone. Independent acceptance, exact donor reserve deduction, local council eligibility and unchanged DP remain mandatory. The new investment kind uses the existing registration and action surfaces without a new registry.

At 38cb72e4, seven new patronage investment tests, one refined aid integration test, twelve original patronage tests and thirteen original blessing/investment tests passed (33 targeted checks). Actual source executed under synchronous V8 module/assertion/clone adapters; unused out-of-scope imported functions were lazy and throw if invoked. Tests used patronage subsystem fixtures with registered independent actors and funded/built transitions, not new full Godhood trajectories. Verified 22 base daily DP rising to 27 with one eligible person across all three investment categories, same-location deduplication, capped hall capacity, funding and construction expenditure, chronology and loss of eligibility, and exact 50,000 DEU aid accepted above the original 250,000 capacity but below refined 750,000 capacity. One faulty legacy test fixture (construction before funding) was corrected. Full-engine transaction regression, all political/world/Sea of Souls suites, and standard Node runner remain unexecuted this pass. New return values and hall price/limits provisional balancing decisions. No campaign migration. The ten native refinement packages are now implemented as opt-in candidate laws/account refinements; this is not overall completion. Next: cross-system combat and balance rework, with shared health/resource/action ownership, peer-rank capability scaling, meaningful defenses/counters and actual native technique effects rather than universal rank conversion; follow established roadmap and preserve distinct power-system laws.


## Combat rework I — actor-targeted actions and shared incoming damage

Added `combat.mjs` as an extension of the existing trusted contextual `attempt` and engine transaction, not another combat simulator. Registered strike targets identify one distinct living opponent, local to both actors, with scenario-authored positive kinetic/magical/spiritual damage and optional native injury/function/fatal metadata. Existing context ownership, knowledge requirements, single-use consumption, actor-controlled actions, RNG, chronology, revision and replay remain authoritative. Combat targets may attach one existing martial technique/intent, proven Arcane spell, Runic use or Soul access definition; their normal native feasibility, cost and modifiers still apply. No automatic capability from a rank label, no arbitrary player-provided damage, no combined native adapter stacking. This first foundation does not yet derive offensive damage magnitude from each native discipline or support all nine native offensive systems.

Defence DC is the greater of the authored context DC and 10 + defender attribute modifier + defender proficiency (+4 for an active evade guard), minimum one. Native context capability remains a gate; opponent-imposed impossible defence produces a paid miss rather than a free rejected attempt. The existing hybrid d20/certainty rule remains the sole roll owner. Independently owned guard contexts cost actual mana and time, establish on success, expire after 30 shared seconds, cannot stack, and are consumed by the next eligible strike attempt even if it misses. Brace reduces incoming damage by floor(damage/3) before native defences; evade raises defence DC. Moving clears guard; a guard must remain valid through attack completion. Guard state is private to its owner, cannot be seeded by NPC registration, and is validated against a consumed successful guard context. All guard values are provisional.

Extracted the existing incoming-damage pipeline into a shared engine helper, retaining native martial physique, heritage, Qi shields, supreme protections and reactions, integrity, dimensional ward, biological adaptation, spiritual ward and mana barrier ownership and soul damage. Actor-targeted hits invoke this helper for the defender (not attacker), with defender-side dimensional/biological plans and no reuse of attacker-targeted formation access or patronage grants. Actual defender HP, injury and native resource changes occur once; attacker cost remains separate. Combat result reports observed damage and defeat/injury/fatal flags, not the defender's private reserve or exact HP. Lethal strikes require a registered victim lifecycle, record death and invoke the existing soul/spirit retention functions for the victim. Nonlethal zero HP remains incapacitation. NPC observation records the attack and adjusts trust, resentment and fear through existing agency; NPCs can choose registered attack or guard contexts through normal goal scheduling. No automatically chosen player response, extra defender action, or new combat turn clock.

At b9517c90, eight focused checks passed (six combat/actual mana barrier, two native lifecycle/NPC observation). Actual fetched modules executed under synchronous V8 module/assertion/clone adapters, with unused missing dependencies lazily throwing if invoked. Verified a 30-damage brace strike yields 20 actual HP loss, evade changes DC from 14 to 18, guard use on miss/expiry, injury restrictions and nonlethal defeat; a Circle V SS barrier fixture absorbs 16 of 30 magical damage, spends 32 defender mana, and leaves attacker mana intact. Lifecycle validation rejects forged death attributed to the non-victim; real NPC injury changes survival goal ranking without executing that goal. Six full-engine transaction/guard/replay/NPC/death/earned Arcane barrier regressions are committed and syntax checked but not executed; no GitHub Actions run found for initial implementation, local Node 22 available but GitHub raw source DNS unavailable. No full-engine or standard Node test-runner pass claimed. Existing campaigns unchanged. Next combat package: native offensive magnitude and defence interactions based on demonstrated capabilities, beginning with Martial/Soul/Arcane and extending to the remaining distinct power systems; then combat action economy and tactical NPC behavior, multi-party interactions and cross-system balance. Retain actual shared state, not a separate universal power ladder.


## Civilisations I — livelihoods and local production

Optional NPC agency `livelihood` policies declare a personal coin reserve, desired inventory quantities and a map of established economic target IDs to required knowledge. They derive work, gathering, purchasing, crafting and surplus-sale goals dynamically from the actor's own reserves, known recipes and known opportunities, rather than requiring each action to be a persistent authored goal. Recipe inputs and tools generate additional demand; anticipated purchases can motivate wage earning even when ordinary savings are already met. Sales cannot consume protected stock; purchases preserve the coin reserve; crafting retains protected inputs and uses the actual recipe's tool and material requirements. Finite work, stock, employer funds, physical access, knowledge, qualifications, routine scheduling, travel, costs and outcomes remain governed by the existing resolver. No autonomous price changes, fabricated trade, new currency, hidden remote stock inspection or time advancement occurs during goal generation. Opt-in policy only; existing actors are unaffected.

Three transaction regressions cover a wage/gather/craft/sell sequence, purchase financing and knowledge/reserve boundaries, and independent competing workers exhausting one finite source. Priority coefficients are provisional. No campaign migration. Combat Books XVI–XXXII have independently passed all 1251 tests at 6ff7b5f and been merged into main as 8729067 (PR #17). Living livelihood development is separate and awaits its own regression.


## Civilisations II — the prosperity of nations

Organisations can opt into the same livelihood policy with collective coin and stock reserves, linked to their own explicitly affiliated institutional goods targets. Workshop production consumes existing collective inputs, retains required tools and places output in the organisation inventory. Successful labour receives the authored wage from the actual organisation treasury; failed production retains the existing recipe failure consumption and pays no wage. Trade and gathering require the acting member's treasury permission as well as target affiliation; production requires an eligible role and the recipe's actual credential. The ordinary resolver applies mana, time, finite uses, membership, access, success and replay. Legacy personal goods targets retain their previous ownership.

Known local institutional opportunities generate independent member goals when shared stock or treasury needs require action. Managers can procure materials and sell surplus, while workers can undertake needed production; shared reserves, required recipe inputs and anticipated wages are protected by autonomous planning. An actor's personal and institutional inventory and coins remain distinct. The planner does not create funds, goods, new employees or work opportunities. Actual settlement supply and military/enterprise-specific stocks retain their existing dedicated access boundaries. No campaign migration.

Two added engine transaction regressions cover guild procurement, paid production, collective surplus trade, replay and authority boundaries, alongside the three previous personal livelihood tests. Opened PR #18 to initiate the existing pull-request regression; the new tests are awaiting execution confirmation. Priority and reserve policy choices are provisional. Dynamic prices, independent contract negotiation and institution-wide long-distance logistics are not implemented by this package.


## Civilisations III — the roads of commerce

Books XXXIII–XXXIV passed all 1256 tests at afb01ca. Optional market pricing on buy/sell targets now derives the total lot price from the registered vendor's finite stock relative to a configured target, with authored minimum/maximum percentage bounds. Purchase quotes use stock before removal; sale quotes use stock after delivery so an immediate reversal of an identical market lot cannot profit purely from self-created scarcity. Exact integer arithmetic, existing goods and coin ledgers, finite uses and ownership remain authoritative. Receipts identify the actual quote. Legacy fixed-price targets are unchanged. This is a stock-relative scarcity model, not a global supply/demand clearing market or inflation model.

Personal livelihood policies may opt into matched known commercial routes with distinct origin/destination markets, item and lot size, and a minimum gross margin. The merchant preserves personal stock and coin reserves, finances a lot, obtains it via the existing buy action, carries actual inventory through paid known routes, and sells via the destination's ordinary sell action. Remote estimates use authored conservative price bounds, not hidden vendor stock or funds; commercial travel does not run hypothetical remote trade feasibility. Actual local trade and route planners recheck access, treaty requirements, physical capability, funds and stock. Failure to secure a buyer can leave the merchant with unsold goods. No automatic teleportation, fabricated trade or additional inventory owner.

Four engine transaction regressions cover scarcity pricing, finite multi-location commercial travel, inability to inspect remote buyer funds, and same-market round-trip price conservation. Prices and gross margins are provisional authored choices; freight contracts, organisation-owned cargo carriage, settlement-level demand dynamics and negotiated trade remain unfinished. No campaign migration. PR #18 remains open; latest regression pending.


## Civilisations IV — the lifeblood of kingdoms

Book XXXV regression at 82ec06b passed 1258 of 1260; both failures came from removing an NPC's agency in direct-trader tests while leaving social targets referencing that NPC. Both fixtures now remove those obsolete targets; the corrected run awaits confirmation.

Existing civilian settlement cohorts already produce and consume food at the shared daily boundary, with finite storage, infrastructure, displaced population, shortage days and stability. No second civilian or population ledger has been introduced. Existing relief, reconstruction, resettlement and surplus-release orders may now operate without a military campaign, with the current settlement owner's treasury authority and all previous material, food and population constraints preserved. Repatriation still requires an ended campaign.

Added peacetime civilian convoy orders: an authorised official physically travels along a registered known conventional route between settlements belonging to the same institution, moving actual food from source to destination at action completion, preserving at least three days of gross food demand at source and destination storage limits. The existing time projection ensures daily production/consumption is accounted for before checking supplies. Route treaty access, knowledge, physical capability, mana and time remain authoritative; no actor inventory or duplicate cargo ledger. This is an atomic direct-leg convoy, not a multi-leg freight contract.

Optional NPC civilianStewardship lists administered settlements. Officials independently choose available local relief, reconstruction, resettlement, surplus release and convoys based on the owning institution's administrative stock information and their existing personality/goal scoring. No access to foreign stock, new labour, automatic authority or fabricated goods. Authorised settlement views now report gross food reserve days, protected stock, net daily production and cumulative shortage days. Three new transaction regressions exercise transport and daily consumption, invalid routes/reserves/authority, reconstruction/resettlement and replay. Priority and reserve targets are provisional; existing cohort rates unchanged. No campaign migration. Combined regression remains pending.


## Civilisations V — the fortunes of the realm

Book XXXV's corrected suite passed 1260/1260 at 69a4d38; Book XXXVI's implementation and all three civilian transaction tests passed 1263/1263 at b7e725f.

Opt-in settlement fiscal law defines a protected local coin reserve, surplus levy percentage (1–25%) and daily cap. Treasury-authorised officials may collect one levy per settlement per world day from the actual local public account, limited by the configured surplus and cap, only with at least three days of gross food demand in storage and stability of at least 50. Receipts identify the paying and receiving accounts; a levy never creates coins or debits named inhabitants. Local public accounts must already exist. This is a collective surplus levy, not a comprehensive individual income tax model.

Authorised grants transfer real governing treasury coins to the settlement, respecting the institution's existing savings policy if present. Local procurement and surplus exports reference existing registered buy/sell opportunities, consume their finite uses, respect storage and food reserve limits, and use the shared market quote, stock and coin transfer implementation. No separate money or inventory owner. Autonomous stewards prioritize needed provisions, eligible surplus exports and funding of depleted public accounts, and can collect lawful levies. Fiscal state and collection day are persistent and visible to authorised members. Prices, fiscal caps and priority values are provisional policy parameters, not canonical regional rates.

Three new transaction regressions exercise daily levy/replay and welfare limits, treasury-funded market procurement, and settlement surplus export before subsidy. Latest fiscal regression pending. No campaign migration. Negotiated fiscal laws, household taxes, evolving political trust and public services remain future work.


## Civilisations VI — the burden of the crown

Optional settlement governance tracks bounded confidence in each governing institution independently, general civilian grievances, and the most recent service day per service category. Registration opts in with governance:true (founder confidence 60, grievances 0); existing settlements are unchanged. Confidence in a new territorial authority begins at 35 unless that authority already has a recorded local history. This is collective legitimacy, not individual NPC consent or an automatic transfer of political control. Existing territorial ownership remains authoritative.

Daily civilian advancement now adjusts opt-in confidence and grievances from the existing fed/shortage day calculation, infrastructure and displacement. Fed adequate days improve confidence and ease grievances; fed but damaged/displaced days have the opposite effect; shortage days apply a stronger penalty. Bounded chronological phases preserve equivalence between one long elapsed action and daily actions. Empty civilian cohorts do not develop new attitudes. Combat damage, actual shortage relief, reconstruction, resettlement and lawful levies affect confidence; fiscal collection is disallowed below confidence 40 or at grievances 60 or higher in participating settlements. These coefficients are provisional and do not replace the existing stability measure.

Registered peacetime civic-service orders (sanitation, education, public-health) bind a qualified member of the current governing institution to actual local public materials, wage and action time/mana. No treasury permission is granted to workers. Each category can be delivered at most once per settlement per world day. Successful service consumes local goods, transfers the wage to the actual worker and improves confidence/reduces grievances; no invented named-actor cures, career advancements or direct purchase of loyalty. Treasury-authorised supply procurement references an actual local market opportunity and service order, paying from the same settlement account and consuming the same finite market uses. Independent steward and worker decisions use the existing goal scheduler, knowledge checks and contextual action ownership. A purchase alone does not improve confidence.

Three new transaction regressions test qualified workers, wage and material ownership, service caps and credential/access rejection, daily hardship equivalence and legitimacy-limited taxation, and supply procurement followed by independent service delivery. Full regression pending; no campaign migration. Political confidence is presently a bounded collective indicator, not a comprehensive household, electoral or rebellion simulation. Further institutional and diplomatic reactions should follow demonstrated needs.


## Creation I — the substance of creation

Living-world Books XXXIII–XXXVIII passed the full regression (1269/1269 at 526b9e9) and were merged into main at 7993e57 (PR #18). The approved materials, crafting and professional-depth package takes priority over additional political micro-systems.

The reusable goods registry now supports optional sparse material profiles: grade, rarity, purity, condition, origin, form, inherent trait descriptions and named nonnegative integer properties. Property values can exceed 100; ordinary materials need not define irrelevant properties. Different lots/forms can be registered with distinct identities and actual finite source stock; existing goods still work unchanged. Trait descriptions are not free powers.

Opt-in creation designs extend existing recipes, not a separate inventory or action engine. One output type defines the intended item; its design associates each functional property with the actual input components bearing it. Relevant known professional skills, optional learned design knowledge, material quantities, retained tools, credentials, time/mana and real resolver success govern manufacture. Competency adjusts the existing resolution; actual success margin and competence determine realised workmanship. Effective properties use the selected components' purity/condition, the limiting component on a shared path and workmanship; unrelated components do not drag every property down. Grade is provisionally derived from material grade and realised workmanship, not a guarantee of a material's grade. All coefficients are initial calibration choices.

A successful individual creation produces a distinct item ID in the existing owner's goods stock, with persistent maker, design, components, resolved properties, quality and revision. Legacy ordinary recipes keep their existing outputs and failure byproducts. Failed creation consumes inputs, retains tools, creates no individual object and grants no mastery. The new identity cannot be authored directly through GM registration, reproduced by static recipe outputs, or held by multiple stock owners. Existing sale, acquisition and inheritance stock operations preserve provenance. NPC livelihood production counts actual individual creations toward the output type's requested stock. Individual designs use ordinary personal or institutional craft; legacy automated recipe batches cannot manufacture these individual outputs until a meaningful machinery-quality law exists.

Practical competence is recorded by skill. Successful challenging creation increases only the skills exercised while the design's challenge exceeds demonstrated competency; repeating already mastered work does not award further mastery. Existing professional qualifications and career records retain their behaviour. See [Professions and paid work](#professions-and-paid-work) for the current rules.

Three engine transaction regressions cover actual finite material gathering, component-dependent properties above 100, unique output and provenance, different artisans working identical materials, real skill growth, replay, sale and failed/unauthorised crafting. Latest regression pending (PR #19). Material refinement and transformation, rift resource discovery and ecological replenishment, per-item equipment use and wear, native artifact integration, experimentation and wider professional progression are the next connected work. No campaign migration.


## Creation II — the hidden nature of matter

Creation I passed 1272/1272 tests at 95fbe60. Optional creation processing designs now refine or blend actual measured material quantities through the existing crafting action. All inputs and the output template share a registered unit. Workmanship determines achieved purity and recovery; the output quantity cannot exceed the authored maximum, total input quantity or recovered pure content. A failed attempt consumes inputs and uses existing failure outputs; a successful attempt with no recoverable material produces no lot or mastery. The resulting distinct lot retains the actual weighted intrinsic properties, common traits, source origins, condition, grade and maker history. Missing properties dilute a blend rather than granting a free composite advantage. Template rarity and form describe the intended output; they do not override calculated properties. Quantities may be split across owners through existing stock transfers, but cannot be duplicated through opening stock or static recipes. These are initial conservative processing laws, not a comprehensive chemistry model.

The existing resolved-fact knowledge ledger now supports optional experimental insights attached to creation designs. A successful creation with an actual output reveals the registered insight only once; later designs may require that known fact. No success knowledge is fabricated on failure. Optional workshop capabilities require measured properties of actual retained tools from the stock owner's inventory, including previously created tools. Any suitable tool can satisfy the capability; material purity and condition matter, and consumed inputs cannot double as retained tools. Surplus capability adds a bounded contribution to the existing roll. Legacy named-tool recipes still work; native power substitutes will need integration with existing native support rather than a separate workshop simulation.

Four new engine transaction tests cover refinement and conserved content, use of processed material in later knowledge-gated manufacture, split sale and provenance, compositional blending, failed experiments, and interchangeable workshop tools. Initial recovery, grade, workmanship and capability adjustment formulas remain provisional. Advanced transformative techniques, material appraisal and discovery, professional potential and rank recognition, native support and equipment combat effects remain unfinished. No campaign migration. PR #19 remains open pending the expanded regression.


## Creation III — recognised professional capability

Professional recognition uses the shared evidence checks described in [Professions and paid work](#professions-and-paid-work). A qualifying achievement can unlock work, a design and an earned title in the same field. Evidence from a different speciality matters only when that work requires it.

### Native precision in manufacture

The established Runic professional-precision service can now support an individual creation or material processing action. The service must be local, compatible, prepaid and available for the actual duration; one finite unit is consumed for the attempt using the existing utility resolver. The same bounded +2 precision modifier contributes to the ordinary action roll and realised workmanship margin. It does not satisfy missing materials, workshop tools, credentials, known skills or design knowledge, grant a native technique, duplicate stock, or own professional advancement. Existing non-crafting professional support remains unchanged. Ordinary mass recipes, sales and other mixed native actions cannot use this particular service. Added a connected fixture exercising the real utility and goods preparation/application paths. Full engine regression pending.


## Creation IV — the divergent paths of mastery

Optional profession talent maps connect named professional skills to disciplines in the existing shared actor development potential groups. Related skills can use the same discipline and multiple related disciplines can share one group, including native disciplines, without a parallel talent roll. Unmapped or absent potential retains the legacy growth ceiling of three. Initial F/E/D/C/B/A/S/SS ceilings per successful challenging action are 1/2/3/4/6/9/13/18 mastery points, bounded by the actual challenge. Potential alone grants no skill, credential, knowledge, item, rank or successful action. Both manufacture and professional development use the same rule; private grades are not added to career projections. Existing native enrollment or authored actor development provides the group; independent professional assessment and population generation remain future integration.

Optional profession-specific specialisations require actual named skill mastery and may also require known facts, earned qualifications and an expressed matching constitutional identity in the existing development record. A profession target may require such a specialisation. A creation design can bind a field through its exercised skills. See [specialised work](#specialised-work-across-professions) for generalist foundations and protected methods. Benefits apply to the relevant work or design. Stock, tools, consent and native capabilities remain required. Career projection shows eligible specialisations only. The phase-tempering test is an illustrative authored technique, not a new canonical constitution or power system. Four new transaction tests exercise talent divergence, challenge plateau, group reuse in crafting, inherited specialisation gating and realised quality. Coefficients and specialisation caps remain provisional; no campaign migration.


## Creation V — reusable designs and material choice

Optional flexible material slots allow one registered individual creation design to use actual compatible lots without registering a new recipe for every refinement. A slot retains the exemplar kind and unit, the exact authored quantity and required property paths; optional form, grade, purity and intrinsic property minima further constrain substitution. A player may explicitly send craft inputs `{materials:{exemplarId:actualLotId}}`; absent selection retains the authored exemplar. The same action fingerprint binds selection to replay. Independent workers choose eligible owned lots deterministically, preferring exemplars and reserving fixed inputs and retained tools first. This first greedy selector is not a global optimisation algorithm and does not split a slot across multiple different lots. Multiple slots selecting one lot aggregate quantities before stock checks, and output provenance records actual material identities and slot substitutions. Properties and processing use actual selected materials; selection does not create, purchase, transfer or duplicate stock. Added three engine transaction tests for measured processed-lot reuse, mismatches, replay, aggregate stock and independent NPC selection. Existing designs, native utility support and legacy requests remain compatible. No campaign migration; expanded CI pending.


## Creation VI — material surveys and the art of appraisal

Optional appraisal seals on raw material items map intrinsic fields or individual property keys to resolved world facts. Inventory projection hides only unlearned fields; the authoritative ledger retains true properties. A local registered appraisal action requires an actual possessed sample, optional retained instrument, named professional skill and demonstrated mastery; the shared action owner resolves time, mana, feasibility and one uncertain outcome. Success learns the matching fact and advances the existing mastery skill, with grouped potential and challenge plateau; failure learns nothing. No material is consumed by this non-destructive assay. NPCs can independently pursue known appraisal opportunities with their own sample, and discoveries belong only to the actor. Goods targets can require actual survey knowledge; gathering still transfers finite stock. Optional rift gathering targets require a registered rift endpoint, material item, learned rift fact and that actor's native traversal history. This is a first endpoint resource gate, not procedural rift geography or a new rift traversal mechanic. Appraisal seals currently apply to raw material definitions, not crafted objects; manufacture reports remain observable and compatibility is evaluated on true intrinsic properties. Corrected Runic precision fixture to include the authoritative profession definition. Previous expanded regression 1287/1288, sole failure the fixture. Four new transaction tests for appraisal, failure, survey and NPC knowledge; rift integration still needs native trajectory testing. No migration.

Creation VI follow-through: registered appraisal in the shared NPC opportunity validator as well as actor goals. Added a native Dimensional trajectory test that earns actual rift traversal before collecting a finite endpoint resource, checks knowledge and endpoint restrictions, and exhausts the source without duplication. Native trajectory fixture supplies action outcomes; full engine appraisal transactions are separately covered.


## Creation VII — equipment and material delivery

Optional creation design equipment profiles bind actual derived properties to a weapon or armor slot, matching damage channel, and optional native system for weapons. Divisors convert measured properties into damage/absorption and bounded precision. Equip/unequip are registered local goods actions referencing one actually owned crafted item; no new physical stock or free action is introduced. All successful engine transactions reconcile equipped references against actual ownership, including transfers outside the goods resolver. A registered direct strike can explicitly require a readied weapon; ordinary strikes retain prior behavior. Native strikes still require actual native plan/resources and a compatible weapon system; equipment bonus is limited to the already authorised native output, not a new energy source. Matching armor applies after guard/cover and before native protection on direct combat impacts, including area impacts, with separate reporting. Health, injury, death and replay remain with the original engine. Initial equipment profiles are authored design coefficients, not universal material-to-combat conversion; durability, repair, multiple armor locations, equipment appraisal, and broader artifact abilities remain future work. Three new engine transaction tests cover crafted weapon usage, stock transfer, and matching armor. Native weapon trajectory coverage remains to be added. No campaign migration.

Creation VII follow-through: equipment-bearing crafted records must reproduce the actual property calculation and grade from their components even without flexible substitutions. Added an engine trajectory test for actual Arcane ignition, principle study, spell proof, paid delivery through a compatible manufactured weapon, absent-mana rejection and forged property rejection. Creation VI complete regression confirmed 1293/1293 on 8d62118. Equipment regression pending.


## Creation VIII — endurance and restoration of individual equipment

Optional equipment durability profiles derive maximum integrity from an actual finished property and authored divisor, with positive use wear. Sparse goods wear is keyed by the unique created item and follows it through all ownership changes; no second item is created. Effective capacity and accuracy decline proportionally with remaining integrity. A committed weapon strike wears its weapon whether it hits or misses; matching armor wears only when it actually absorbs output. Zero integrity blocks weapon delivery and armor absorption but does not delete the item. A local registered repair action requires actual ownership, measured replacement material, retained optional instrument and demonstrated professional skill. Both success and failure consume the specified replacement material and action costs; successful repair restores only lost integrity, exercises shared mastery, and cannot alter original provenance or maximum integrity. Existing equipment without an authored durability profile is unchanged. Two new transaction tests cover wear, weakening, broken weapon rejection, repair costs, replay, transfer and invalid wear. Initial proportional wear and fixed per-use wear are provisional; armor-specific wear and failed repair need further testing. No campaign migration.


## Creation IX — authored active equipment techniques

An optional weapon activation definition names a real world fact the wielder must know, shared mana cost, property-derived bounded additional output and an object-bound cooldown. Ordinary weapon attacks remain available independently. Explicit registered weaponPower strikes require compatible equipped weapon, knowledge, available mana and completed cooldown. The engine adds activation mana to the actual action cost after other support adjustments; committed attempts (hit or miss) spend it and record cooldown after the action, while rejected attempts change nothing. Native activation currently supports Arcane-compatible weapons only (or non-native equipment actions); combined native weapon enhancement cannot exceed authorised native base output. Damage is still delivered by the existing combat resolver. Wear reduces the active output as well. Cooldown follows the actual object through transfers. This is not a replacement for Runic inscription and charge mechanics; no separate Runic power is claimed. Added tests for active instruction, mana, cooldown, replay, transfer and failed repairs. Creation VII initial 1296/1296 confirmed at ac1caf3. Expanded regression pending. No campaign migration.


## Creation X — measured materials in native Runic inscriptions

Registered Runic sites may bind substrate and/or core roles to actual measured material lots. Each role declares item, unit, quantity and intrinsic property mapping. Purity- and condition-adjusted substrate tolerance/durability and core capacity/throughput must meet the native law's existing profile; substrate family traits must match its allowed families. Real stock is aggregated before preparation, including a single lot used for both roles; success and failure consume the measured inputs through native inscription. Successful inscription records the exact component quantities. The native artifact registry remains sole owner of inscription integrity, charge, grammar, proof, Order advancement and portability. Existing sites unchanged. This first bridge is a registered site binding, not dynamic player substitution at inscription time; additional quality beyond the native law's profile does not raise native capacity, and ordinary native repair still uses its original substrate type. Two trajectory tests cover processed lots, mastery, payment, component provenance, same-lot aggregate use and core activation. Creation IX full regression confirmed 1301/1301. No campaign migration.

Creation X follow-through: native repair targets can specify a compatible measured replacement substrate independently of the initial inscription, using the same property/family/unit criteria. Existing native restoration cost, restored integrity and proof requirements remain unchanged; measured replacement material is consumed on both success and failure, original component provenance is retained. A third native transaction test covers measured repair, insufficient stock, incorrect properties and replay.

## Creation XI — host-bound native enchantment
A registered portable Runic site may bind to a unique crafted equipment host with a minimum finished intrinsic property. One inscription per host initially; standard native inscription mastery, substrate/core consumption and charge remain required. The host is retained, not consumed or duplicated. The physical stock ledger determines actual access; a host at a vendor is dormant and invisible to the former owner's portable view, then the native owner follows the next living actor who acquires it. Independent rune sale/offer/inheritance is disallowed for bound objects; the goods transfer owns that movement. Host transfers do not grant the independent Runic transfer proof. Native activation requires an intact possessed host; a bound combat activation requires that exact equipped weapon and uses the normal native weapon and Runic charge paths. Native repair remains possible on a possessed host. Equipment and inscription integrity remain distinct structural layers. Inventory projection exposes the attached inscription and native view links to its host. One full trajectory test covers actual manufactured weapon, native Order VI, charge/proof, combat, transfer, and independent buyer activation. Creation X regression confirmed green 1304 tests. Initial binding is registered, single-layer, portable cored inscriptions only; no campaign migration.

Creation XI follow-through: optional manufactured equipment inscription architecture defines a finished property, conversion divisor and maximum layer count (1–8). Total registered native pattern glyph load must fit the derived capacity across all bound sites. Unconfigured equipment still permits only one site. Each inscription layer has separate earned proof, material expenditure, native charge and integrity; one activation does not spend or duplicate another layer's energy. Multiple layers do not yet combine into one activation. Added a full multi-layer trajectory test, including registration limits and independent charge. Expected suite 1306, CI pending.

## Creation XIII — convergence of independent disciplines
Creation designs optionally require native capability evidence: a proven Arcane spell at a minimum Circle with functional stability, or mastered Runic pattern at a minimum Order with the actor's own proven inscription. The gates check the existing native states, never grant new native advancement or simulate a cast. Designs can additionally require a measured input produced by a named processing design at a minimum quality by a different actor. Selected input must actually match the independent maker and physical stock; the contributor remains the original maker in the finished provenance. NPC substitution filters compatible independent components, and the final craft never spends another character's resources or advances their mastery. This is staged supply-chain cooperation, not simultaneous assisted action or an automatic consent system. Added two trajectory tests for independent refining, trade, native spell proof, and Runic proof gating. Corrected previous enchantment test's prohibited zero-price merchant sale/purchase and funded its fixture accounts. Prior 1304/1305, sole observed failure was invalid trade target. Latest tests pending. No migration.

Creation XIII follow-through: Dimensional manufacturing gates use a named actually traversed Rift, earned native Attainment, retained fact knowledge and functioning lattice integrity. Arcane minimum Circle validation is scoped to the actual law's circle limit. Added a native trajectory capability test (native action fixture, not a full manufacturing transaction). Multi-layer inscription regression 1305/1306; the one failed merchant fixture is corrected in 2e56a1e. Expanded suite expected 1309. No migration.

## Creation XIV — institutional workshop commissions

See also [direct orders and professional recognition](#recognition-employment-and-commissions).

A registered local commission links to one existing institutional individual craft target, a fixed customer-authorised price and optional cancellation target. Placement records actual customer consent, but does not withdraw funds or hold escrow. An independent authorised worker must possess actual professional/native capability, use the organisation's real materials/tools, have a funded treasury for the wage, and find the customer present and still able to pay. On success the unique manufactured item enters the customer's existing stock, customer price enters the treasury, worker receives existing wage, and affiliation progress applies once through the shared engine. Failure consumes the workshop inputs and paid action resources, not customer funds or wage, leaving the order open. Customer can cancel before completion. Completion is idempotent, permanently records maker/item/revision and cannot be reused. Initial commissions are local, single finished items, fixed price, not escrow or remote contracts. Added two transaction tests including actual independent NPC work, funds/locality, failure, cancellation and replay. Fixed previous Runic proof test's missing worker account (prior 1307/1308; other tests passed). No migration.

Creation XIV follow-through: commissions optionally promise a minimum finished quality. A successful but substandard creation remains in institutional stock; the worker receives the ordinary earned wage but the customer is not charged, the order stays open and can be retried or cancelled. Affiliation progress follows existing successful manufacturing semantics. Actual institutional manufacture now records the institution alongside the individual maker in item provenance. Commission completion validates this provenance and the contracted minimum quality. Added one transaction test for the quality guarantee. Previous expanded suite 1308/1309 (single missing-account fixture fixed); expected 1312. No migration.

## Creation XV — independent recognition of masterworks
Optional non-processing creation distinctions name a title, minimum actual finished quality and grade, and reputation reward. A registered certification action requires the actual item in a different qualified examiner's stock, skill/mastery, paid action costs and one resolved outcome. On successful examination the original maker's existing professional reputation increases and a persistent object-bound distinction records the examiner and revision. One distinction per maker/design prevents repeat manufacture of the same design from farming recognition; the original object retains its distinction through trade. The assessor gains shared challenge-sensitive mastery, not the maker's reputation. Existing profession titles can require distinct design awards and reputation alongside mastery and credentials, without another rank ladder. Failure awards neither reputation nor mastery. Owner views expose the object certificate and maker career views show earned distinctions, not universal NPC knowledge. Added two engine transaction tests for independent examination, title advancement, replay and failure. No campaign migration.

Creation XV follow-through: a shared recognition predicate now governs professional titles, optional work requirements and creation design eligibility. Distinctions, reputation, mastery and qualifications combine without granting artificial CP or new ranks. A third transaction test exercises blocked specialist work/designs followed by earned independent certification and successful access. Fixed the previous Runic negative case to use valid Order V and then earn Order VI via the native trajectory, instead of removing required evidence from an advanced actor. First commission suite passed 1310/1311, with only that invalid fixture failing. Expected expanded suite 1315; latest tests pending.

## World Foundation I — the populated starting world (parallel development)
The materials and creation lifecycle was merged after full 1315-test CI. Worldbuilding now progresses alongside engine mechanics. The five Campaign Bible kingdoms (Valedorn, Asteria, Dravaryn, Lythria, Elaris), its eight named guilds and Noble Limitation Doctrine are the canon anchors. New authored capital, dynasty, estate, academy, professor, guild-leader, student and historical-publication names are held in starting-world-data.mjs. The fresh-campaign constructor createStartingWorld({campaignId,playerName,region,playerAge,seed}) in starting-world.mjs creates a separate campaign by normal bounded GM registration batches, linking shared actor, kinship, organisation, profession, lifecycle, calendar, goods, knowledge and route owners. No existing campaign migration. Opening coins are explicit genesis assets in this constructor only. The seed has 53 NPCs, five royal dynasties, ten noble families, five academies, eight guilds, regional estates, ancient sites, inter-capital roads and public court issues. NPCs have actual careers, relationships, individual traits and independent daily work goals; the student assessments are historical authored scholastic scores, not combat outcomes. Three knowledge-gated historical registers (youth, academies, noble houses) preserve the published order; youth eligibility uses the live lifecycle. World combat rankings await native capability records and actual assessment rules. No fabricated native advancement, no invented hereditary abilities, no active campaign created. The calendar date and new lore are authorial initial choices. Open admissions are provisional; deeper academy admissions, educational teaching, family inheritance, patronage, settlement economics, and current-affairs scheduling remain subsequent work. Three integration tests cover world construction, travel/admission/knowledge/age, and independently resolved NPC employment. CI pending.

## World Foundation II — native hereditary houses
Fixed duplicate location/institution links in academy biographies (all 3 first foundation tests failed at the same strict registry check; existing 1315 engine tests passed). The first five hereditary houses now reuse actual native Arcane and Runic inheritance catalogues, with parent-specific correlated aptitude, explicit transmission rules, dormant ancestry, private ancestral archive facts and independent lawful non-offensive cultivation goals. Aurevane and Ardent transmit certainly; Veyr, Solmere and Moonveil use authored probabilities through the shared seeded family resolver. Descendants receive no hand-authored duplicate trait and no free native progression. Family access restricts local training; public titles and ranking do not reveal private inheritance or grant combat permission. Initial candidates are selected existing native traits rather than a separate bloodline system. Two added integration tests cover deterministic ancestry and actual paid awakening. No existing save changed. Expanded CI expected 1320 tests.

World Foundation II follow-through: regional road definitions are registered separately so additional native training targets stay below the shared 100-entry transaction bound. Professors have actual social request-knowledge targets for each historical public register; social disposition and existing knowledge-sharing law determine success. No automatic disclosure or ranking entitlement.

## World Foundation III — the generation of prodigies
Added five individually named faculty and ten commoner students with differing personalities, aspirations, academic aptitudes and rival relationships (68 NPCs total). Scholarship uses the shared correlated academic talent in actual mastery gain. All five founding academies now offer member-only paid research apprenticeships and a common time-limited youth research examination. The exam is a normal profession qualification action, requiring real enrolment, local access, known rules, minimum actual mastery and age eligibility. One attempt across the whole edition is recorded even on failure. Successful marks measure pre-exam demonstrated research mastery, not power; the local bulletin is knowledge- and location-gated and distinct from the static historical register. Independent student goals allow NPC candidates to study and attempt the exam. Two integration tests cover learning, fees, qualification, board and replay. Existing campaigns unchanged. Expanded CI expected 1322.

Foundation II regression at c2f1983: 1319/1320; world construction, travel, historical registers, independent NPC duty and transmission passed. The sole failure was a direct NPC command correctly refused by the engine. Fixed awakening, apprenticeship and examination tests to execute NPC turns, selecting only the relevant goal in focused test fixtures without changing runtime autonomy. Expanded suite pending.

## Academy direction correction — cultivation institutions, not research-only schools
See academy-development.md for the revised design priorities. The full 1322-test Foundation III suite passed on 3612476. All five academies now have authored distinct institutional identities, native Arcane and Runic student enrolments (ten students total), optional member-only native cultivation practice, actual spell-study/weave/practice/proof goals and native glyph-study goals. Talent is separate from scholarship and no starting spell proof or rank is fabricated. Arcane Flame Lance provides the native preparation path for future supervised combat; no duel or consent is implied by enrolment. This is the first implementation step, not a finished tournament or sponsor engine. Existing research is retained as one optional route. Expanded CI pending (1323 tests). No save migration.

## World Foundation IV — accreditation and selective admissions
Foundation III native cultivation expansion passed all 1323 tests at 27e096d. Added five institution-specific public accreditation profiles, weighted rankings independent of hidden student talent, finite tracked places, tuition paid into the existing institutional treasury, demonstrated native or professional eligibility and one academy student membership at a time. Public preparation enables non-members to demonstrate professional competence; leaving enables later transfer. Lower-ranked Lythria retains open entry and now has an SS Arcane student. Public academy register projects the institutional audit and policies only when the fact is known. Audits are authored historical assessments (not yet dynamic metrics of full simulated faculties), seats are the initial tracked cohort capacity, not entire historical population. Two new integration tests plus updated travel admission trajectory. Expected 1325 tests, CI pending. No existing campaign changes.

Foundation IV follow-through: professional admission routes support distinct professions and skill requirements rather than requiring research for every applicant. Leading Asteria requires two proven Arcane spells or two fully studied Runic glyphs; other schools can prepare the same evidence with additional spell training targets. A third integration test exercises actual autonomous Runic study at lower-ranked Tidehaven and leaving through the shared organisation action before assessing selective eligibility. Expected 1326 tests; pending.

## World Foundation V — supervised student arena competition
Foundation IV passed all 1326 tests at 0f0bf8c. New reusable arena match definitions, explicit acceptance/withdrawal and actual two independent combat exchanges via shared combat/health/time/agency. Completed matches publish local points and rankings, with history-backed receipt validation, finite season, faculty supervision and bounded damage. Five founding bouts, ten participant NPCs, two integration tests (expected 1328). Faculty and ordinary training activities remain independent. Initial format is unarmed, not a complete tournament or all-native combat league. No campaign migration. CI pending.

Foundation V follow-through: finished bouts grant actual membership standing and season-separated boards. Shared affiliation supports optional minimum standing; five academies have honours native training access at standing 5, with an increased Arcane practice effort. Standing can also be earned by institutional service. Added honours access test (expected 1329 tests). CI pending.

## World Foundation VI — competing noble sponsorships and independent scholarships
Added ten prospective grants across five academies, independent treasury-authorised offer issuance, explicit recipient choice, real upfront and milestone payments, finite terms, exclusive active grants, private views and receipt-backed validation. NPCs pursue feasible offers using existing agency scheduling; a cautious student can decline a house offer. Existing career, standing, family, organisation and economy owners remain authoritative. Grants are non-recourse; no automatic allegiance or debt. Added two integration tests for competing offers, travel, acceptance, earned milestones, decline, withdrawal, funds and replay. Expected expanded suite 1331; CI pending. No existing save migration.

Foundation V regression at 49b86e9: 1315/1328 passed; thirteen starting-world integration cases stopped at the same missing GM registration whitelist entry for arenaMatches. Added both arenaMatches and academySponsorships to the explicit allowlist (count, map registration and validation were already present), strengthened sponsorship receipt identity, and separated a policy assertion from autonomous goal selection. Combined regression pending; no claim of passing the arena or sponsorship integrations yet.

## World Foundation VII — student societies and sponsorship-linked cultivation
Added ten student circles (five house-backed, five independent), ten named upper-year convenors, shared membership/collective project/treasury mechanics and private sponsor-restricted advanced Arcane training targets. Independent membership requires academy enrolment and known circle information; active circle membership prevents conflicting academy departure or role changes. No automatic family allegiance or faction joining. Added two integration tests; expected suite 1333. CI pending. Existing campaign saves untouched.

## World Foundation VIII — collective student competitions
Foundation VI (15a06c1) passed all 1331 tests, confirming arena and sponsorship integration. Added five seasonal circle project races with first-completion receipts, actual organisation progress, treasury-funded prizes, knowledge-gated campus boards and independent recruitment/participation goals. Added one integration test for both contenders' actual work, award, replay and invalid winner. Expected 1334 tests; circle foundation and expanded CI pending. No existing save migration.

Foundation VIII follow-through: returning students know their local public societies and seasonal competition; new arrivals still discover these through local knowledge actions. Seasonal circle boards derive victories, completed projects and contribution totals from actual objective/competition records. New competitions require fresh objectives. Added autonomous recruitment and contribution integration test, expected 1335 tests; CI pending.


## World Foundation IX — powers beyond the academy

Ten regional institutions across all five kingdoms now have twenty independent adult members, public charters, links to established houses/guilds, distinct professional pathways, finite paid assignments and institutional treasuries. Opening members possess authored occupational backgrounds but no new native powers or earned examination credentials. Local members can apprentice, qualify at demonstrated mastery six, and perform charter assignments through the existing profession, affiliation, treasury, time and replay owners. Independent members pursue assignments, qualification and training in that order when feasible. Charter completion is bounded at six successful contributions; a failed assignment does not advance the objective or pay a wage. Local public charter facts are not automatically known to the player. The new named institutions and numerical job conditions are authored opening-world content, not previously established canon; partner links describe public institutional connections, not automatic treaty obligations or payments. These initial assignments produce professional records, not actual patrol encounters, physical cargo, cures, spell proofs or automatic military authority. Three new transaction tests cover registration, membership and earned qualification, funded work, replay and independent NPC trajectory. No active campaign migration; full CI pending.

World Foundation VIII regression at f7eb7f9: 1329/1335. Five older targeted tests assumed no other NPC option was available, despite new autonomous recruitment; their local test actors now lack the circle-competition fact, preserving production behaviour and separate recruitment coverage. Fixed the sixth failure in the shared engine: a certain prize claim must return Boolean success, not the truthy prize plan object. Updated regression pending.


## World Foundation X — circulation of regional goods

Five local exchanges open with independent accounts and finite stocks. Three published commerce routes connect Valedorn grain to Dravaryn, Asterian glass to Elaris, and Lythrian salt to Valedorn. Each source starts with 24 units and 12 two-unit orders; destination stocks begin empty. Three named independent merchants know their own route quotes and use existing livelihood policies to acquire stock, travel on registered roads, and sell to the destination using actual goods and coins. Opening market treasuries are 100 coins each; prices are fixed published starter values, not economic equilibrium or guaranteed profit. No remote inventory knowledge, free transport, stock replenishment, simulated cargo loss, or automatic production is introduced. Two engine transaction tests exercise real player and NPC trade, stock conservation, actual elapsed travel and replay. The world edition is foundation-11; no existing campaign migration. CI pending.


## World Foundation XI — faith, independent orders and concealed affiliations

Five regional religious traditions now have clergy, ordinary ritual professions, local institutional duties and separately registered doctrines as beliefs. Two independent Arcane and Runic study organisations offer native training outside academy membership; their opening initiates possess potential but no native proofs or ranks. The Elaris Living Root tradition also includes a registered independent spirit, Syll of the Rootwater, and a native Covenant initiate. Its perception, resonance, anatomical study and prospective communion follow native actions and distinct actor ownership. No spirit contract, miracle or godhood is granted by ordinary membership. Spirit uses the existing manifested living actor representation. Two concealed affiliations have public-facing clerk biographies without public membership links; optional organisation entry facts enforce knowledge at join even if a caller guesses the target. The existing NPC social resolver controls disclosure; knowledge alone does not confer office, credentials or criminal notoriety. The new names, beliefs, charters and NPCs are authored world additions, not a claim of recovered historical canon. Underworld jobs remain record work, not a comprehensive crime, wanted-status or enforcement simulation. Five previous new-region tests could not start because mastery six was outside the professional validation range (the failure affected all starting-world tests); corrected the regional examination and assignment to mastery twenty in e20dd1a. Four new tests cover doctrine, knowledge-bound membership and outside-academy native trajectories. No active campaign migration. CI pending.


## World Foundation XII — the living wilderness

Five authored wilderness districts, ten local species and five independent guides populate the same regional biosphere ledger used by native Biological Transmutation. Each district links its capital, wilderness trail and existing ancient ruin. Optional ordinary goods harvest removes actual specimens from a registered regional species population only on success and credits the bounded item yield through the existing inventory owner; it is knowledge-bound and cannot use an independent vendor stock, duplicate crafted items, or collect extinct species. Failed attempts pay normal action costs, do not remove specimens and produce nothing. Optional natural reproduction adds bounded daily growth to surviving populations only, using world time once per ordinary action and shared capacity. Legacy biospheres without the opt-in field remain unchanged. The first renewal model is deliberately simple, not a food web, predator-prey simulation or encounter combat. Guides use actual movement, harvesting and market sales; no free stock or money. Four new transaction tests cover aggregation, scarcity, replay, daily capacity and independent livelihoods. Prior Book X correction e20dd1a passed 1340/1340. Book XI and XII regression pending. No campaign migration.


## World Foundation XIII — embodied wilderness and hunting contracts

Five individually embodied native wildlife actors now reserve one member of their existing regional species population, with species-specific anatomy labels, HP, attack damage and independent agency. Two additional prey species and simple daily diet consumption constrain reproduction; anonymous harvesting and predation cannot consume reserved individuals. Lethal shared combat decrements the population once, with the existing lifecycle journal, and a local one-use trophy recovery requires the actual lethal striker before a finite guild contract pays from the existing treasury. Passive animals only retaliate against remembered attackers, while predators can independently attack local registered encounter participants. Natural ecology now advances after the action's effects so prepared native population effects are not invalidated by a preceding growth tick. Native species reconstruction remaps embodied species identity; biosphere unmaking reconciles embodied deaths without another population deduction. Anatomy-specific wounds, species transformation of anatomy, arbitrary actor encounter generation and richer predator/territory dynamics remain future work. New world definitions only; no campaign migration. Book XI CI passed; XII and XIII pending when committed. Three new tests exercise real combat, contract payout, diet and autonomous creature actions.

The completed Book XII CI (run 46177804857) passed 1315 and failed 33 tests, all at the oversized wilderness constructor registration. The constructor now registers the two parent scopes followed by each independent region, preserving the existing 100-definition limit. Book XIII regression including this correction is pending.


## World Foundation XIV — archaeological expeditions

Five existing ruins now have concealed chambers, resolved-only entrance and historical knowledge, distinct survey risks, a safer survey alternative, one finite relic per cache, academy acquisition payments and an autonomous archaeologist per kingdom. All use shared travel, contextual attempts, injuries, knowledge and goods; the finite cache is contested by player and NPC. Authored interpretation distinguishes evidence from speculative historical claims. Relics are ordinary archaeological objects, not automatically native inheritances. Four tests added; CI pending. No campaign migration.


## World Foundation XV — Divine Heavens

Three authored traditional deity patrons and three independent divine custodians inhabit a shared divine realm. Each tradition has finite divine essence, unawakened native Firmament enrollment, a proposed domain, sacred site, voluntary recognition and faith, an explicitly enrolled mortal Mysticism initiate, and a proposed unratified council. Native capability, separate custodian decisions, daily DP and DEU ownership remain independent. No ascended ancestral identity is fabricated. Optional postmortem ascension legacy declarations bind a proven ascension to a real existing family, institutional charter and known fact; successful ascension registers an unrecognised zero-DP account and retains only that explicit legacy fact, not private mortal memories. Four tests added; CI pending. No save migration.

Book XIV CI passed 1354/1355. The sole failure was an older paid-duty test that incorrectly constrained the first globally scheduled NPC to academy actions or paid work. It now validates the actual global scheduler result and separately tests the ruler's paid duty. The fourth Book XV test now exercises actual proof, death, postmortem transition, retained family fact, and account creation rather than attempting direct control of an autonomous NPC. Updated CI pending.


## World Foundation XVI — ancestral legacies

Two distinct ancestral patrons use genuine resolved pre-opening demonstration, death and postmortem ascension, with actual parent links to living house heads and heirs. The short constructor prelude is not a simulation of centuries of history. Native divine source, domain and cult investment definitions are registered after ascension. Each legacy has a finite essence source, independent custodian, voluntary recognition and faith, a shrine and legacy hall requiring real DP/DEU, labour and ten opening material units, and one descendant achievement eligible for 500 DP. No opening rank or divinity is fabricated. Existing campaigns unchanged. Two focused tests added; CI pending. Also correct legacy tests that advanced clock without the mandatory patronage ledger tick.

Book XV corrected CI passed 1355/1359; all four failures came from older test-only time mutations bypassing mandatory patronage day accounting. The Book XVI tests now use the actual patronage clock owner and the ancestral legacy integration test extends through paid native rank III progression, independent domain acknowledgment, funded shrine construction, material consumption and staffed faith-based return. These new assertions are not yet confirmed by CI.


## World Foundation XVII — order and the underworld

Tidehaven's existing Quiet Ledger gains a finite illicit cargo sale using actual inventory and treasury. A separate Customs Court registers a public regional restriction, independent inspector and magistrate. Successful prohibited trade creates an internal case once; investigation and judgment require distinct authorised actors, and an assessed fine is not transferred until the actual seller settles with available funds. Private case visibility is limited to the suspect and authorised officers after investigation. Ordinary trade is unaffected. This first justice law handles one-use authored trade violations, not general crime detection, prisons or universal criminal liability. Two tests added; full regression pending. No existing campaign migration.

Justice follow-through: cases retain the exact successful offense journal receipt, and the registration API rejects completed trade/action targets rather than retroactively creating an offense. Two isolated ordinary unit tests cover missing/tampered receipt, independent judgment and insufficient funds without erasing the assessed fine. Existing integration tests cover the full autonomous trade and court flow. CI pending.


## World Foundation XVIII — condition-driven events

A finite world-event law opens a timed response when actual shared stock meets a threshold. A delivery uses the ordinary goods owner, knowledge, inventory, available funds and elapsed action; completion records the exact successful receipt and expiry cannot be reopened for the same definition. NPCs who know the notice and possess goods may autonomously choose the delivery. First authored event: Highmere grain shortage, eight units or fewer, two-unit delivery at eight coins within three days. One full constructor test and two focused unit tests added. Prior XVI constructor failed oversized political batch; split royal and each noble-house registration without changing the limit. CI pending. No campaign migration. This is a reusable finite event substrate, not procedural generation of all conflicts.

Event knowledge boundary: global event state still advances on every committed action, but notices in individual action results are filtered by the acting character's actual knowledge. Added an integration test for an autonomous merchant obtaining and delivering a real lot ahead of an unaware player. CI pending.


## World Foundation XIX — persistent population introductions

GM-only gm-populate accepts a real settlement, one to five residents, optional native Arcane/Runic enrollment and existing inheritance pools, or an explicitly established single newborn with one or two adult living local parents and a real family. The engine's RNG generates names, traits and aptitude, its existing registration owns actors, accounts, lifecycle and genealogy, and native registration owns correlated aptitude and actual dormant hereditary transmission. Opening residents have no fabricated career, proof, rank or money. Births do not transfer authority or imply simulated conception; generated children cannot execute ordinary NPC actions until adult. Origin records stay GM-visible and exact transaction replay cannot duplicate people. Two integration tests added. No campaign migration. Automatic demographic rates, consent-driven family formation and childhood development remain future work. CI pending.


## World Foundation XX — expandable settlements

GM-only gm-expand creates a persistent settlement, a local exchange, two to five generated residents, known travel routes, finite supply and retail opportunities, paid accounting apprenticeship and work. Opening 20 coins and four goods units come from the existing regional exchange, not new money or stock. A resident may use the existing livelihood planner to transport goods between hub and local exchange. Generation is one atomic replayable GM transaction; missing supplies reject without mutation. Four settlement themes with provisional names and cultural descriptions. Two integrated tests added. Also correct the Quiet Ledger worker's fine-settlement goal motive so it competes on equal terms with growth-motivated routine work rather than being indefinitely deprioritised. No campaign migration. Procedural kingdoms, geography generation beyond established regions and richer cultural institutions remain unfinished. CI pending.

Book XX follow-through: added a full NPC-only supply-chain test, from paid apprenticeship and earning purchase funds through actual hub travel, purchase, return and local sale; coins and goods are asserted conserved. Latest CI pending.


## World Foundation XXI — dialogue through the actual social owner

Optional interact inputs carry an exact freeform utterance plus an explicit purpose (converse, ask, thank, apologise). Existing greetings are entry points; the NPC's private disposition, sociability, caution, profession and remembered interactions determine a bounded response. Requests disclose only an actual shareable known world fact through existing relationship thresholds. Thanks and accepted apologies update existing relationships at most once for their qualifying memory/incident; text alone never executes a mechanic. The action journal stores both sides of the exchange, with participant-only recent dialogue and local greeting targets. Two regression tests added. This is deterministic dialogue scaffolding for a narrative renderer, not unrestricted language understanding. No existing campaign migration. CI pending.

Book XX CI: 1,373/1,374 passed, including the corrected justice flow and actual settlement supply chain through delivery and conservation. Its last test incorrectly expected net trade profit alone as the resident's balance, omitting the three earned wages. The corrected assertion includes actual completed paid actions. Added a full foundation dialogue test of authorised fact sharing and non-repeatable gratitude. CI pending.


## World Foundation XXII — fresh campaign character origins

Optional creation settings select ordinary resident, prospective scholar or recognised younger child of a regional noble house. The constructor registers an actual biographical fact, optional player-authored persona and native Arcane or Runic enrollment. Noble origins start at their parent's estate, resolve inheritance through the same parent-first family transmission code used for new descendants, and grant no office, qualification or advancement. Random native potential uses the engine RNG. All origins retain the established opening balance; the prospective scholar uses real public preparation. Default constructor unchanged. Two tests added; CI pending. Existing saves are not modified. Initial backgrounds are deliberately narrow, not a complete character creation interface.


## World Foundation XXIII — read-only system windows

The bridge exposes inspectWindows(snapshot,campaignId,principal,actorId) for authorised current status and reconcileWindows(snapshot,request,principal) for exact confirmed action receipts. Structured window models contain compact rows and meters, native rank-specific labels, health and inventory, assessed potential only, expressed inheritances, professions, known events and judicial updates, and meaningful action deltas/dialogue. No extra simulation, reroll, private raw registry or claim of success from an unconfirmed receipt. Empty ordinary action notifications are omitted. Current status and historical action windows are separately revision-labelled. Two tests added; CI pending. The structured output is intended for the chat renderer; it is not itself a live chat UI or a new save format. No campaign migration.

Book XXI CI confirmed 1377/1377 passing. Book XXIII additionally displays actual signed inventory changes and exercises the complete snapshot/prepare/confirmed-receipt/read-only presentation flow with a fresh foundation purchase. CI pending.


## World Foundation XXIV — integrated campaign turns

Trusted gameplay.mjs combines a player-owned engine request and zero to five due autonomous NPC turns in one existing provider CAS replacement (default one). All turns use resolve and nextNpcTurn, with the same revision journal, RNG, resources and chronology. A rejected player request writes nothing; a committed request replay never schedules new NPC turns; failed/uncertain writes reconcile the exact receipt and never reroll automatically. Only authorised current character windows, known facts and participant dialogue are projected after commit; individual NPC receipts stay private. Current status and original action receipt have distinct revision labels. Two adapter tests and one full foundation transaction test added. No new persistence system or save migration. The provider must implement atomic revision-checked replacement; chat host connection and broader balancing remain outstanding. CI pending.


## World Foundation XXV — mortal racial physiology

Campaign Bible §152 names humans, elves, dwarves, beastfolk, halflings, orcs, goblins, dragonkin and spirits; it explicitly separates race from personality. Eight provisional mortal profiles now provide base HP, maturation age, typical lifespan, starting-age bounds and bounded ordinary kinetic/environmental resistance. Explicit race selection integrates fresh character creation and resident generation, and same-race recorded births inherit racial identity using actual parents; mixed ancestry and nonhuman descendants of the currently human noble families require a later defined law. Resistance is applied once through shared incoming damage and preserves positive damage and wounds, without modifying magical/spiritual/backlash harm. No personality, aptitude, inherited constitution or rank is granted. Existing untagged mortals remain compatible; spirits use their existing native identities. Typical lifespan is descriptive, not an automatic death threshold. Three tests added. Book XXIV CI confirmed 1385/1385 passing; new regression pending. No save migration. Further work: racial subtypes, natural abilities, species-specific anatomy and progression, environmental effects, mixed lineage and lifespan simulation. Preserve the previously approved dynamic-panel visual design; the system-window projection is a data interface only.

Book XXV follow-through: low-light vision and compact-frame access are explicit provisional natural functions, not learned skills. Travel may require one or both; the shared travel planner and actual movement both enforce them, and matching injuries block them. Two optional surveyed archaeological passages offer anatomically accessible shortcuts while ordinary routes remain. No uniform beastfolk sensory gift or dragonkin flight is assumed. One additional focused test added. CI pending.


## World Foundation XXVI — biological subtypes and earned wildlife morphs

Four optional anatomical subtypes (river/cliff beastfolk, cave/ridge dragonkin) carry explicit natural swimming/climbing/vision capabilities rather than uniform racial gifts. Fresh creation and generated residents use these definitions; same-subtype parents transmit the subtype, differing subtypes retain the racial baseline pending a fuller ancestry law. Prismatic Glasswing and Rimefang Wolf are distinct within-species morphs with two local paid capability demonstrations and a separate risky transformation, minimum health, real mana and time. NPCs own the goals. Transformation preserves the existing actor, native advancement, identity and ecological species reservation; shared max HP increases without erasing injuries or missing health, and unscaled ordinary kinetic wildlife strikes gain the form's bounded bonus. Exact transformation receipt and earned proof validated. No common evolution ladder, auto-rank or arbitrary cross-species evolution. Two tests added. Provisional mechanics; CI pending. No existing campaign migration. Original dynamic panel visual direction retained.

Book XXVI follow-through: two additional optional archaeological shortcuts exercise swimming and climbing subtype anatomy; a complete fresh-campaign river-subtype test performs an actual survey and traversal while another subtype is blocked. GM registry includes earned biological form records; ordinary player views remain authorised and do not expose hidden wildlife form ledgers. Natural attack output is bounded within safe integer limits. Three new tests total across the package; CI pending.


## World Foundation XXVII — intelligent creature territories

A separate highland ecology, Auroral Reach, contains one embodied auroral dragon Veyrath and cloud ibex prey, with actual finite populations and diet. Creature territory laws provide a 300-second grace period after actual visitor arrival, local readable warnings, independent social safe conduct for a recognised non-hostile visitor, and personal receipt-bound permissions expiring after one day or any assault. A dragon's ordinary claw attack and magical breath use shared combat; breath pays 12 mana, has a 60-second recovery and requires a functional breath organ. Territorial aggression checks actual presence, memory and permission rather than player importance. One integrated test added. Opening counts now 149 actors, 147 lifecycle records, 6 biospheres and 14 species. Book XXV CI passed 1389/1389; later regressions pending. These authored mechanics are provisional, not canon claims. Further species, branching forms, multi-creature territories, negotiation beyond safe conduct and deeper creature civilisation remain unfinished. No existing campaign migration.

Book XXVII follow-through: territorial attack targets must remain within the registered territory. A further integration test exercises the warning window, knowledge versus actual permission, expiry, paid magical breath and independent claw availability during breath recovery, and validates the breath receipt. CI pending.


## World Foundation XXVIII — branching biological forms and earned natural abilities

Glasswing and Frostmaw now have two mutually exclusive native biological paths: Prismatic versus Basalt Glasswing, Rimefang versus Shadowfang. Each has distinct proof requirements and outcomes; Basalt grants additional bounded ordinary kinetic mitigation, Shadowfang prioritises attack. Species-specific coherent aptitude profiles determine eligible branches; the two authored opening creatures are versatile, while specialist profiles can be registered without granting a form. Each earned form unlocks an explicit natural strike with its own anatomical requirement, damage channel, actual mana cost and receipt-bound recovery. Ordinary attacks retain their separate evolved bonus; special moves do not double-count it. Actual NPC goals are eligible only when the form and resource requirements hold. Two integrated tests added; Book XXVI CI succeeded. Branching values and names are provisional; current branches are irreversible within-species choices, not a complete multi-generation ecology or arbitrary procedural evolution. No campaign migration. CI pending.

Book XXVIII follow-through: an independent Frostmaw-to-Shadowfang test exercises different evidence, maximum health, ordinary attack bonus and a separately paid pounce. Authorised window data now includes actual natural ability and recovery; combat reports expose applied evolved protection. All 1393 tests in the first Book XXVII commit passed. The second dragon commit and expanded evolution suite await CI.


## World Foundation XXIX — The lineages of living nature

The five regional wildlife species now possess ten first-form paths in total: Reedhart, Glasswing, Frostmaw, Tideclaw and Thornstag each have two species-specific profiles and distinct trials, costs, effects and active anatomical abilities. The three new species have versatile and two specialist aptitude profiles. Reedhart, Tideclaw and Thornstag are still non-aggressive unless provoked; autonomous growth is not hostility. Environmental adaptations reduce only ordinary environmental damage, while armour morphs mitigate ordinary kinetic damage, never completely erasing positive damage.

The existing four Glasswing/Frostmaw forms can each reach one more specialised morph, requiring its actual earned parent, additional capability proofs, sufficient health and paid transformation. The earlier form's receipt remains part of the same individual's persistent lineage. A new form replaces its predecessor's natural attack bonus and ability rather than stacking them; health growth is incremental and preserves existing wounds. An active natural-ability recovery must expire before a further transformation. Existing first-form receipts remain valid without migration. This is a bounded two-stage native biology graph, not a universal creature rank or a separate taming system. The population reservation and actor identity remain unchanged.

New integrated regressions cover specialist Tideclaw aptitude and environmental protection, advanced Glasswing lineage, rejected cross-branch training and replaced natural attacks. The earlier passive-creature fixture now allows independent non-hostile growth. Names and numerical parameters are provisional; advanced paths for the other three species and broader species ecology remain future work. CI pending.

## World Foundation XXX — The great diversity of life

Campaign Bible §§69–71's F–SSS monster classification now has a knowledge-gated typical-species field guide. Five independently assessed hazard dimensions (force, mobility, special capability, temperament and reach) produce a bounded classification; a severe singular hazard cannot disappear into an average. Profiles are optional, validated and distinct from individual combat stats, secret potential or cultivation rank. No exact population or individual location is exposed by learning a species entry. The values, formula and authored profiles are provisional.

The Crownwind Ridge habitat introduces a griffin, sunhorn ibex, goldgrass and bronze beetles with distinct reproduction and diets in the existing regional ecology. An embodied territorial griffin occupies one real population slot and has a paid anatomical dive and claw strike; Liora Windmere provides learnable field-guide facts, and goldgrass is a genuine finite harvest and market commodity. Trophy recovery uses existing carcass settlement. This is a fresh-world extension, no save migration. Six additional advanced forms complete the two-path, two-stage structure for the five opening wildlife species. New tests cover multidimensional classification, knowledge boundaries, real population and market transactions, and lineage definitions. CI pending.

Book XXX follow-through: adjust fresh-world actor, lifecycle and background counts for the new griffin and surveyor; start the Crownwind resource regression in the actual regional capital. CI pending.

Book XXIX CI reported 1398/1399 passing: the specialist Tideclaw fixture reached the transformation but its ordinary resolution roll could fail, making an unconditional evolution assertion invalid. The lineage-specific fixture now uses sufficient attribute (24) for DC 8 without changing the production rules; it also exercises the earned Pearltide successor, receipt lineage and environmental mitigation. Fresh regression pending.

## World Foundation XXXI — Instinct, territory and survival

An opt-in wildlife survival policy now uses the shared NPC scheduler, actor health, actual regional populations, paid context actions and existing travel and recovery. Crownwind Griffin retreats into its own eyrie when sufficiently wounded or hungry. Feeding consumes two available untracked prey from the same biosphere, pays mana/time and records a validated meal receipt; it does not restore HP or recreate prey. Returning to the range requires sufficient HP and no hunger. Rest uses ordinary finite self-care orders. Policy actions are actor-owned, so players cannot use an animal's refuge route or its private rest order. The territorial warning period starts at the visitor's actual arrival, and provocation removes the warning protection. Autonomous selection rejects remote instinct goals instead of assuming the animal has already moved. Private survival projections and confirmed feeding receipts integrate with existing system windows. Four new transaction regressions cover retreat, feeding/replay, rest, warning, ownership and scarcity. No migration of existing campaigns. Cross-region migration, population pressure feedback and wider species-specific behaviour are not yet implemented. Numerical values and warning/retreat thresholds are provisional. CI pending.

## World Foundation XXXII — The struggle for existence

Book XXX's final corrected regression passed all 1402 tests. Opt-in cohort ecology now scales food demand by unembodied consumer count, records bounded consecutive shortage days, inhibits unfed reproduction, and applies starvation losses only to untracked populations. Registered corridors permit limited one-day migration to a destination with room and sufficient remaining food; migrations preserve population count and cannot relocate named wildlife or chain across corridors in a single day. The Crownwind Foothills are an actual connected regional habitat sharing Sunhorn ibex, goldgrass and bronze beetles. The ridge and foothills use daily pressure steps, with exact deterministic repeated-state skipping for long elapsed intervals. Legacy biospheres retain their existing rules. Shared survival authoring extends the griffin policy to Reedhart, Frostmaw and Tideclaw with distinct feeding schedules, costs, refuge and rest thresholds. Wildlife movement cannot leave its registered region by a generic travel route, and failed biological transformations no longer permanently exhaust their attempt target. Five new tests cover migration, starvation, protected actors, chronological partition equivalence, invalid corridor and species-specific survival. Cohort migration is not individual travel; individual starvation, pack coordination and further ecological calibration remain incomplete. No existing campaign migration. CI pending.

## Wildlife scope correction — encounter-first development

User direction: beast abilities, power, ranks and distinct advancement stages matter more than detailed ecosystem simulation. Normal fresh campaigns now use abstract habitat availability; no daily births, food demand, starvation, migration calculations, individual meal schedules or refuge routines. Ordinary hunting and gathering still resolve once through finite opportunities, time, costs, knowledge and inventory, but do not decrement abstract demographic counts. Regional life scope and coarse authored population baselines remain internally available for exceptional world-scale transmutation, named creature death and genuine extinction; they are not a routine population simulator. Existing campaign records are untouched. The previous detailed ecosystem is retained only as explicit legacy-compatible authoring/test functionality, not a development priority. Species profiles, F–SSS danger assessments, independent combat, natural abilities, evolution, aptitude, intelligent dragon consent and persistent consequences remain. Prior ecology regressions used direct time changes without advancing patronage, and a test removed the diet required by an installed instinct. Correct those fixtures without changing actual production rules. New default-mode regression checks no demographic tick or feeding goals and real paid harvest without population bookkeeping. Future focus: native beast abilities, distinctive species-specific growth, stronger rankings and meaningful creature encounters; no new demographic features. CI pending.

## Approved development scope — selective background abstraction

The user approved the six specifically proposed review areas following the wildlife simplification. This is not blanket permission to reduce meaningful RPG mechanics. Preserve distinct power laws, capability-based progression, combat and tactical choice, potential and inheritances, autonomous relevant characters, divinity and patronage, politics, organisations, professions, and beast powers/stages/threat ranks. No unapproved campaign migration or destructive change.

- Background residents: use aggregate settlement demographics for incidental inhabitants; materialise independent actors where their identity, actions, relationships, or role actually matter. Preserve existing residents, birth and arrival records. Existing civilian economy already uses aggregate counts and explicit actor generation; no extra demographic framework needed.
- Economy: retain real inventories, funds, pricing, relevant trades and market consequences. Review background processing before changing outcomes. Existing civilian food production already advances by elapsed phases, not one transaction per person.
- NPC routines: preserve personality, goals, knowledge, independent decisions and consequential receipts. Avoid gratuitous repetitive simulation; the current gameplay host already uses a bounded autonomous-turn budget rather than processing all residents after each action. Review actual bottlenecks before changing scheduling.
- Military logistics: retain supplies, readiness, command, strategic movement, attrition, battles and meaningful logistics decisions. Existing fed-day calculation already batches ordinary consumption, and shortage processing is bounded by the changing roster. Do not add extra logistical bookkeeping without gameplay purpose.
- Chronology: keep one authoritative clock and persistent event order/consequences. Batch only equivalent routine calculations; do not skip consequential decisions or outcomes. Existing civilian and military phase processing illustrate the approach.
- Development infrastructure: ordinary implementation, relevant tests, broader regression for connected changes and GitHub commits. Dedicated backup, recovery and separate verification exercises remain user-directed, not routine.

Review of current gameplay host, population generation, civilian economy, military logistics, routine planner and CI found existing abstractions in these areas. No additional mechanical removal is justified by this initial inspection alone. Future changes should be based on actual gameplay value or observed bottlenecks, not complexity for its own sake. Resume the established development roadmap with beast power diversity, native abilities, capability-earned stages, individual potential and encounter threat assessments, not more ecology. Keep detailed ecology non-default and legacy-compatible. Other significant simplifications outside these six reviewed areas should be proposed to the user before implementation.

## World Foundation XXXIII — Born powers and creature lineages

Return to beast power development after user-approved wildlife abstraction. Six native base-stage abilities are real paid combat targets using shared natural recovery receipts; a morph replaces its base-stage ability, with no recovery reset exploit. Crownwind Griffin now has two distinct capability-earned branches (Stormcrest → Tempest Sovereign; Sunmane → Dawnward), coherent individual branch aptitudes, and four new native powers. Shared authoring replaces duplicate form-target construction. Authored threat dimensions distinguish actual attained form from typical species danger, rather than equating evolution depth with rank; self-view shows stage, assessed threat, ability, cost and recovery. Known species field guide remains a typical assessment, not an omniscient individual reading. No demographic features, no campaign migration. Numeric powers and threat assessments are provisional. Four new regressions exercise base power, recovery, wrong-species rejection and a full Griffin lineage. CI pending.

## World Foundation XXXIV — Ancestral blood and exceptional beasts

Six species-specific exceptional heritage packages associate a bloodline, constitution, correlated branch aptitude, capability-trial talent, passive resistance, individual threat assessment and a paid inherited power. Inherited powers remain available alongside the attained form's ordinary power and share its natural recovery slot; evolution cannot bypass recovery. Resistance combines with a morph using the strongest applicable resistance, not additive stacking. Talent applies only to biological capability checks and does not remove prerequisites. A Moonroot Thornstag is the one deliberately exceptional default opening specimen; other packages are available through trusted starting-world authoring (beastHeritages). No individual birth simulation or ecological detail added; no existing campaign migration. The inherited powers and talent values are provisional and transmission to future offspring is not yet implemented. Three new tests cover rarity, coherent validation, constitution and earned progression with shared inherited power recovery. CI pending.

## World Foundation XXXV — The manifestation of beast powers

Seven non-damaging native power actions across six species: Reedveil Renewal and Moonleaf Renewal use paid self-care; Prism Barrier and Shell Fortification use the actual 30-second brace guard; Whitefang Scent reveals a specific resolved local fact to its owner; Skyward Flight and Windward Descent use real wing-dependent, owner-only travel inside Crownwind Ridge, with encounter retreat/return conditions. All share the existing natural ability recovery slot, action receipts, health, mana, time and knowledge. Utility authoring is enabled only in normal simplified fresh campaigns; legacy detailed wildlife scenarios are unchanged. Private wildlife routes are excluded from other actors' route planning. Four new transaction tests cover paid capped healing, real guard mitigation, private sense knowledge, injury-blocked flight and ownership. No new ecology or campaign migration. Numerical values are provisional; broader elemental terrain alteration, stealth and more sophisticated senses are not yet implemented. CI pending.

## World Foundation XXXVI — The Great Bestiary

Book XXXIV regression confirmed 1419/1419. Four native encounters across Dravaryn, Valedorn, Elaris and Lythria: Ashglass Basilisk, Redspire Manticore, Ithral the Elderwood Treant, and Nhalor the Tidevault Leviathan. Each has independent actor identity, anatomy, authored power, utility, species-specific potential, distinct field danger, a real route and notice. The two predators' gaze/sting use existing persistent injury blocks, not a second debuff system. Treant is intelligent and non-aggressive until provoked; ordinary social interaction and private grove knowledge are real. Leviathan is a knowledge-gated SSS threat with actual paid power, not a fabricated evolved stage. Nine new forms include a linear basilisk mineral path, branched manticore venom or aerial path, treant heartwood path, and leviathan pressure/tide path. Existing recovery, health, combat, advancement evidence, harvest and guild reward laws are reused. Four utility powers reuse the existing guard and rest owners. New habitats stay abstract even in legacy authoring; no food or migration simulation added. Five tests cover actual encounters, anatomy and injury, advancement, non-aggression, and legendary access. Balance and names provisional. CI pending; no existing campaign migration.

The Ashglass cavern also has a slow, costly grip-dependent withdrawal route for survivors whose walking ability is blocked. Withdrawal preserves the injury and does not heal it.

## World Foundation XXXVII — Beyond the Mortal Wilds

Book XXXV confirmed 1423/1423. Book XXXVI's 96 failures traced to a single rejected registration batch exceeding the existing 100-entry limit; fixed by registering each encounter in its own bounded batch, without raising the limit. Four new supernatural species (Cinderwake Elemental, Veilshade Spirit Beast, Oathgrave Revenant, Gilded Vault Mimic), eight capability-earned forms, four native attacks and four utility powers. Their species-specific manifested natures have actual damage-channel resistances and vulnerabilities through shared incoming damage; same-channel protections do not add together. The mimic's public notice withholds species identification until a real inspection; the intelligent spirit-beast is non-aggressive until provoked. All remain embodied actors with shared health, lifecycle, location, resources, actions and abstract habitats; they do not implement free disembodied existence, resurrect mortal souls or bypass spirit-realm laws. Player access to dedicated supernatural counter-techniques remains incomplete; existing combat channels apply the same nature effects. Five new regressions cover manifestation, damage, mimic discovery, earned refinement and spirit agency. Numeric values provisional. No ecological expansion or existing campaign migration. CI pending.

## World Foundation XXXVIII — The Age of Adventurers

Connect the expanded bestiary to the existing guild, profession, goods and combat systems. Adventuring has fieldcraft, monster lore, earned field and hazard licences, independent professional recognition and paid survey work. Six hostile bestiary bounty targets require actual guild membership, the appropriate qualification, verified fatal encounter and recovered trophy; payment transfers existing guild funds and stock exactly once. A separate one-use report requires the committed bounty receipt and develops monster lore and awards reputation. Three finite-stock specialist consumables (Hardened Bolt, Resonance Flare, Spirit Seal) enable appropriate paid kinetic, magical or spiritual counters only with the corresponding licence and actual stock, consumed on the attempted strike. They are consumable field equipment, not durable crafted armour/weapons; no free native cultivation powers. Intelligent non-hostile creatures have no kill contracts. Existing knowledge gates and nature damage responses apply. Three new tests cover earned career, one-time bounty/report and counter ownership. Balance provisional; no ecology expansion or campaign migration. CI pending.

## World Foundation XXXIX — The Relics of the Hunt

Books XXXVII and XXXVIII confirmed 1433/1433 and 1436/1436. Six verified bestiary trophies and seven ordinary beast/plant materials now have measured grade, purity, condition, provenance and properties. Four individual equipment designs (Tideclaw Shell Plate, Tidevault Aegis, Embercore Blade, Oathbreaker Rod) use existing quality-derived properties, durable equipment and paid weapon activation; crafting creates real fitting actions for the unique item in the same transaction. Smithing and alchemy careers use the existing guilds, skill mastery and earned credentials. Two alchemical recipes consume herbs and solvent; medicines use existing paid inventory-backed treatment, not a new healing system. Guild-owned recovered trophies can be bought only from real stock, and hunters can retain them instead of claiming the bounty. New supernatural counter actions use equipped magical/spiritual weapons; activation requires learned technique, mana and shared weapon cooldown. No new demographic features, no migration. Equipment fitting and medicine treatment currently at authored workshops; no arbitrary field use yet. Names, grades, recipes and balance provisional. Four new tests cover material presence, real gathering/crafting/fitting, brewing/treatment and unavailable equipment rejection. CI pending.

## World Foundation XL — The Living Arts of Creation

Book XXXIX confirmed 1440/1440 in a completed workflow. Narrowly validated portable equipment fitting/removal/repair and self-administered medicine use share existing item, location, health, wear and career owners. Workshop craft, trading and other care remain location-bound. Player-owned inventory view exposes portable action targets. Field repair consumes backing metal and requires retained smithing tools and earned forging mastery. Two advanced alchemical recipes produce Stonebreak Elixir and Venomclearing Tonic with an earned remedy qualification: each removes only one matching existing petrification or venom injury, not unrelated injuries. Three new equipment designs: Mirrorweave Ward for magical damage; Heartwood Vestment for spiritual damage; Glasswing Flame Focus requires the actually proven Academy Flame Lance to manufacture, and uses arcane native combat scaling and material-derived delivery/paid activation rather than granting cultivation. Four tests cover field medicine, targeted injury removal, portable crafting/equipment/repair and native prerequisite rejection. Native-focus successful manufacture and release still require a positive-path test. Existing campaigns are unchanged; old authored actions remain local unless explicitly upgraded by approved migration. No ecological additions. Numerical values and designs provisional. CI pending.

Added a fifth field-item test exercising actual Academy proof, unique native-focus manufacture, equipped combat delivery and cooldown; ingredient stock and prior professional mastery are fixture inputs. Added a carried-item action panel to status windows. CI pending; no claim of positive-path verification until the run completes.

## Rework roadmap completion — integration I: native law activation and accessible training

Verified source modules on main and the development branch, and completed Book XL CI 1445/1445 (zero failures/skips). The prior ten refinement packages and combat and creation phases are implemented; do not restart them. Remaining roadmap: actual fresh-campaign native law and progression integration, coherent grouped potential/heritage availability across world actors, native combat actions and comparative scale/balance, professional and institutional integration, playable end-to-end trajectories. First functional pass enables Arcane and Runic refinement in fresh-world laws, adds first two Circle progression opportunities and barrier/assessment/stabilization actions, introduces real finite-stock Runic inscription instruction through Order II and calibration, and exposes full refined Soul law plus its 47 identities/13 Supreme definitions, selectable fresh player enrollment, public training through Transformation IV and one independently scheduled existing student. No rank or resource grant, no existing campaign migration. Soul advanced identity definitions do not automatically distribute bloodlines. Remaining native systems still need integration, Martial production topology and benchmark choices are not frozen in recovered MC-01 record; do not copy illustrative small test laws. Three transaction regressions authored, CI pending. Training location, costs and introductory material stock are provisional authoring decisions.

Integration I follow-through: corrected the authored stabilization action to pay one SU as the existing Soul validator requires. Added a complete normal Academy Circle II trajectory (including paid barrier); four new tests total. CI pending.

## Rework completion — integration II: spatial, living and Covenant arts

The original Integration I run failed 116 tests from one invalid Soul stabilization cost at fresh-world registration. The already committed correction requires one SU; confirmation of the corrected suite remains pending. Integration II registers full refined Dimensional (19 attainments), Living Transmutation (17 stages) and Spirit Covenant (15 grades) laws and fresh character enrollment at unearned rank zero. Asteria has genuine spatial opening, orientation and surveyed anchor actions; Elaris has a finite nutrient and substrate supply, Genesis perception, charge, anatomy, cellular and reconstruction opportunities. Existing Rootwater spirit retains independent consent: a Covenant player may perceive it and pursue the authored advancement requirements, while spirit-to-player communion requires an actual eligible autonomous offer. No automatic pact, attunement or rank. Three new transaction regressions cover enrollment, paid native actions and consent gating; positive advanced trajectories remain incomplete. Training actions and market quantities are provisional authoring decisions. No migration, ecology extension or separate mechanics. CI pending. Martial production law and divine refinements remain the next native-law packages; full lineage distribution and combat integration follow.

## Rework completion — integration III: production MC-01 Martial law

Corrected Integration I reached 1447/1449: Runic direct demonstration exceeded the native two-second duration, and Circle II test exhausted mana. Fixed the authored Runic action and added actual Arcane circulation to the trajectory, not free resources. Integration II confirmation pending. Production MC-01 law registers 24 existing ordered realms, all 216 meridians and 360 dependent gates, three distinct chambers, Vital Sea, condensation and core, five embodiment and six apex transitions. All conventional opening/refinement actions, technique training and native proofs are accessible in Dravaryn; Stillstone is a bounded trial realm with Sovereignty-gated access for existing Worldborne adaptation. Uses existing correlated five-family aptitudes, functional anatomy, refined capacity and linked openings. All ten recovered Supreme names receive configured existing gift/architecture mechanics, 48 existing lower-grade traits are reused, but neither traits nor rank are automatically granted. Original topology and early numerical table were not recovered; this is a provisional reconstructed production law, not recovered canon. The 12/48/4, 48/120/20, 108/192/48 network milestones and costs, reserves, gains, and apparition descriptions are new authoring decisions. Registered in bounded batches; no new ecology or migration. Three tests check production law, early genuine player progression and coverage of all conventional/advanced targets. Full 24-realm end-to-end trajectory and combat calibration remain unverified. CI pending.

Integration III follow-through: corrected quoted functional anatomy identifiers, and extended the fresh player test through a genuine 12-meridian, 48-gate, four-refinement paid Meridian Opening proof, including rejection one gate short. No seeded anatomical progress. CI pending.


## Rework completion — integration IV: Divine Firmament, Mysticism and patronage

Fresh worlds now activate the existing full 16-rank refined Godhood and 18-Consecration refined Mysticism laws, including identity architectures and sacred infrastructure, without seeding rank, essence, charge, DP or consent. Traditional divine and ancestral actors use authored correlated aptitude focuses; traditional patronage opts into the existing productive investment accounting, while ancestral patronage retains its existing actual shrine and hall mechanics. Traditional and ancestral deities gain registered assessment and native Rank IV anchoring actions. Fresh mortal characters may select Mysticism; local sacred sites offer assessment, petition, communion, consecration, preparation and benediction, and each patron has an independent goal to answer that specific player's real petition. No mandatory faith, automatic approval or Godhood enrollment for a mortal. Two new transaction tests cover full-law activation and a genuinely earned early sacred trajectory; NPC answer goal isolated in the second fixture, not a test of all ordinary goal priorities. Existing campaigns remain unchanged. Full divine progression, advanced source availability, institution-specific sacred infrastructure and lineage distribution still require world authoring and trajectories. Authored focuses and starting opportunities are provisional. CI pending.

Integration IV follow-through: registered all five dependent Rank III anatomy positions needed for genuine Rank IV anchoring, and extended the existing ancestral transaction trajectory through paid openings and anchoring. The sacred transaction test now includes a second independent petition and actual charge-funded Benediction (Consecration III), including replay. Existing opening resources and actor counts are unchanged. CI pending.


Integration III regression repair: workflow 46191211849 completed with 1333/1455 passing and 122 failures, caused by the Stillstone trial realm registration linking to Dravaryn's capital before it existed. Kept the existing world entity validator and moved Martial training registration after the regional political and academy definitions. This addresses the observed dependency-order rejection; a new regression must confirm the remaining trajectories. No migration or relaxed validation.


## Rework completion — integration V: Bloodlines of the Extraordinary

Fresh-world native catalogues now register the complete existing identity definitions for all nine inheritance-bearing systems, in bounded batches that keep Supreme classification atomic. Nine continental pools reuse the established population rarity weights; all five inhabited heartlands have actual birth visibility regions covering capitals, academies and family estates. Selected adult player disciplines now receive one shared initial inheritance draw after family transmission; no birth phenomenon is manufactured for an adult start. Materialised mortal residents may enroll in any of the eight mortal disciplines, using their native enrollment laws and default matching pool (explicit GM pools remain supported). Godhood remains divine-only. No new rank, expressed trait, or public potential is granted. Existing runtime registration refuses redraw of existing actors; the fresh constructor uses the extracted shared initial draw helper, not a new request. Four integration tests cover catalogue completeness, privacy, deterministic genesis, family priority, and native resident generation. No migration. CI pending. Remaining work: broaden authored family lines and active inherited training opportunities; advanced native trajectories and comparative calibration remain outstanding.

Integration V follow-through: House Kestrel has a dormant Titan Skeleton constitution and correlated physical aptitude; House Velmar has a dormant Star Reservoir soul constitution and correlated essence aptitude. Certain transmission is specific to those authored houses. Existing family laws, descent, succession, and licensing remain independent. Both houses now offer local native training and awakening actions and their existing independent NPCs have appropriate developmental goals. The shared family regression now covers the two additional native systems. Two more tests exercise native prerequisite-gated awakening and an actual deterministic Supreme birth in the continental heartland with a public apparition but private child identity and no granted capability. The Supreme seed is a test fixture only. CI pending; names, aptitude profiles and transmission choices are provisional world authoring.

Regression repair: completed workflow 46192100161 passed 1333 of 1457 tests. The Stillstone ordering rejection is gone; 124 fresh-world tests now fail at the enlarged divine tradition registration because it exceeds the existing 100-entry bound. Split public actions from the institution/actor/goal-target batch so both remain bounded, with no relaxed world validation. Also updated the Martial fresh-creation fixture to assert dormant inheritance rather than a guaranteed absence of natural inheritance. New combined regression pending.


Book V native opportunity integration: generated inherited constitutions now receive registered awakening targets at existing continental training sites, with trait-specific evolution targets wherever the native law has generic proof-based evolution. Existing native validators and resource owners remain authoritative. Runic evolution is intentionally artifact-specific and still requires appropriate proven-site authoring. The shared registration path supplies opportunities for newly introduced actors; the fresh-world constructor covers the initial player and any founding lineages. Only locally feasible own options appear in the player view, with no dormant trait name. No automatic awakening or new progress granted. Existing saves are untouched. CI pending.


## Rework completion — integration VI: native field convergence

Fifty-five authored field actions across five existing wilderness encounters: Arcane Flame Lance/Focused Flame Lance, Martial external projection, Soul Projection, native typed counters, higher investment and recovery. All attacks use existing creature actors and species knowledge gates. Native laws still own proof, manifestation, resource, aptitude and investment prerequisites, and shared combat owns actual damage and recovery. Arcane trajectory regression extends earned Circle II to field application and recovery; separate tests cover the target definitions and rejection without proof. Soul/Martial advanced progression trajectories and the remaining six systems' field opportunities are not yet fully connected. No cross-system rank ladder, fabricated capabilities or migration. Authored base damage and intensity options are provisional. CI pending.


### Book VI — field apparatus and divine defences

Five field locations gain genuine surveyed spatial anchors, native spatial proofs, Runic ignition emplacements (initially empty, material-backed, owned and proven by the existing Runic resolver), self-directed Genesis metamorphic strikes, counters and recovery actions. Three wayside shrines have real knowledge facts, finite blessing windows and existing independently controlled patrons; a Mysticism starting character may petition those patrons at the field shrine rather than relying on a blessing surviving the road journey. Native Godhood anchor counters are registered only for existing domain claimants inside their actual domain, not as mortal powers or forced attacks on custodians. The spatial curriculum now includes fabric/folding study and actual weave/fold proof targets. This package adds field opportunities, not fully authored advancement to all required ranks. No migration or new damage resolver. CI pending.

Book VI follow-through: a fresh Covenant character can learn actual reciprocal Rootwater pact terms, offer a pact to the existing independent spirit, obtain separate acceptance/contribution, and channel a fulfilled pact into a native spiritual counter. Cooperative counter permissions require the existing bilateral amendment and exact-target approval mechanics. Additional native nexus and principle study targets provide the required early/middle anatomy without granting proof. This is a local defensive application, not a remote field strike. Combat comparison now reports owned pre-defence output or counter capacity, duration, resource costs, and separate renewal requirements; the current one-use sacred blessing is counted in owned funding and pact harmony is explicitly shown as expenditure. No conversion of unrelated resource units or prediction of hit outcomes; scaling coefficients unchanged pending actual trajectory calibration. Added ordinary unit/integration tests. CI pending.


Regression 46192917590 (commit 5e43af6): 1462/1463 passed. The earlier fresh-world registration rejection is resolved in this completed run. Sole failure: Ashglass gaze injury fixture received a legitimate failed roll (1, total 11 against DC 14), while asserting a hit. Make only that success-path fixture's attacker attribute sufficient, using the same fixture convention as other capability tests. Do not alter production attack stats, RNG, damage, injury or cooldown. New combined regression pending.


### Book VI — earned Soul Dominion and spatial passage curriculum

Existing fresh-world Soul curricula now expose finite essence gathering, native nodes, anchors, first veil, refinement, and real manifestation/advancement actions through Transformation XII at all five regional capitals. No free rank, reserve, duration extension or new power owner. Wilderness targets renew the local projection/incarnation/split/domain through actual paid manifestation, then provide form-specific spiritual attacks and counters, and a gated double-investment projection. A full transaction test earns all twelve transformations, verifies local re-manifestation, compares prepared output and SU at equal base expenditure, tests double investment and resolves a real paid counter and strike. Spatial instruction now exposes the anatomical dependencies and principles through Attainment VII, actual two-way continental passage using existing registered roads and known attuned endpoints, and native boundary activation. Spatial advanced trajectory test still outstanding. Existing damage/defence coefficients unchanged pending verified comparison receipts. No campaign migration. CI pending.

Spatial comparative trajectory regression now exercises seven native attainments, known surveyed and attuned endpoints, actual thirty-second passage, boundary formation and subsequent local field attunement. Added an explicitly paid double-investment field fold (native gate rejects until Attainment V and a prior proof), and assertions comparing weave, fold and amplified fold output and SRU expenditure through the actual player view and transaction. Test fixture supplies 500 shared mana to isolate the longer native trajectory; ordinary opening mana is not asserted sufficient and general non-Arcane mana replenishment remains an integration issue. No production starting reserve was increased. No coefficients changed without measured regression results. CI pending.


### Book VI — renewable settlement recovery and advanced native curricula

Ordinary self-only mana rest at ten existing capital/academy locations restores at most 25 shared mana per 1,800 seconds up to a baseline ceiling of 100. No native reserves, HP, injuries, new mana capacity or automatic resource regeneration; ordinary care remains unchanged. Rest is rejected if fully funded, nonlocal, dead/incapacitated or recovering from combat. Repeatable rest uses the existing care transaction and request replay. Spatial trajectory removes its test-only 500-mana grant and uses ordinary rest. Arcane Circle III–V curriculum adds three proven higher-complexity formulae, all five structural groups, principle studies and real combat deliveries. Runic Order III–V instruction adds two-root inscriptions, actual purchased cores, prepaid charges, two modifier proof and material-backed repair. Martial advanced technique field targets reuse existing native technique proof, plus real field circulation; no new realm grant. Genesis anatomy and study targets extend through intermediate organ modification, integration, adaptation and refinement; actual Organ Restoration injury-specific registration and later metamorphosis proof remain unfinished. Added recovery and Circle V full transaction comparisons; numerical balance unchanged pending results. Source prices and ordinary rest limit provisional. CI pending.

Follow-up: corrected extended-lance combat timing to the existing five-second committed minimum; added separately crafted, core-fed ignition emplacements in the five wilderness encounters with actual core purchase, charge, proof, calibration, material repair, and regular/amplified attacks. Added Order I–V transaction trajectory with real purchases (test-only money for repeated materials), charged proof, distinct field construction and comparative charge/wear/output assertions. No starting currency grant. CI pending.


Book VI follow-up: self Organ Restoration now supports public organ-specific actions which select the first actual matching injury in the actor's existing health ledger. Explicit named-injury targets retain exact matching. Failed attempts still consume paid native resources and substrate; successful treatment only removes that selected injury; no forced wounds, fabricated trial proof, automatic treatment or other patient access. Elaris has six organ restoration targets, hereditary and form preparation actions plus the hereditary/endocrine structural requirements for Stage X. The later bilateral symbiosis proof remains open. Existing player view and system windows expose own restoration and ordinary settlement recovery options, including readiness from the shared planAction, without teaching the NPC combat planner to take half-hour rests. Existing Soul, Spatial, Arcane and Runic trajectory tests now emit actual numeric comparison diagnostics when they pass their assertions, for calibration without inventing or altering coefficients. Added a native restoration regression; CI pending. No migration.

Genesis continuation: Elaris curriculum now includes actual Stage VIII matching-channel optional nonfatal stress trials (finite uses, real harm, actual adaptation proof and expenditure), Stage X hereditary inscription, a separate independent existing custodian Eira Fern's biological-perception study and voluntary bilateral symbiosis proposal/acceptance/withdrawal/transfer actions for the Genesis player, the Stage XII anatomical and form proof curriculum and an empty actor-owned Stage XIII living architecture plot. Both partners remain unawakened at enrollment; no bond or consent is seeded. Site output requires actual growth and paid cultivation; ordinary garden stock is expanded to finite 800 fruit and 100 substrate, not automatically replenished. Existing purchase prices unchanged. Provisional partner aptitude and trial harm are world authoring decisions. Tests establish registration and early capability rejection; full fresh-world trajectory and stages XIV–XVII still pending. No migration or new proof resolver.


Book VI — Soul apex world curriculum: all 268 conventional structures now have public dependency-gated training (full anatomy in Elaris), including both deeper veils; six apex trial and transformation actions through XVIII; two distinct authored bounded realms with knowledge-gated real roads and paid Sovereign/World Soul threshold discoveries; actual world binding and remote noncombat astral trace, realm-local recovery, finite Essence and identity mending, bound World Soul counter and Primordial field attacks/counters. Existing small-state Primordial trajectory now earns each formerly seeded structure using normal resolve, not an anatomy grant. Fresh-world registration/gate test added; full continental apex trajectory still unverified. Two realms and threshold durations are provisional world authoring, not universal new soul laws. No numerical coefficient change, migration or consent grant. Prior 138 invalid-tempo failures confirmed resolved by 1,475/1,475 passing fa195af regression. Latest Genesis and apex CI pending.


### Development test workflow

The Engine tests workflow checks the exact PR head with explicitly named relevant test files and small core smoke coverage. By user direction of 15 December 2026, full regression is retired for all events, including merges and milestones; old markers and missing metadata never enable a full run. All tests remain available individually. Use `Focused-tests:` for actual affected files and the existing protected native marker only for an affected long native trajectory. Focused evidence supports functional closure; disclose coverage accurately and obtain explicit integration approval.

## G01 trusted local conversational host

Use `node gateway.mjs <existing-save-directory> <principal>` and pass one JSON command on stdin. The gateway is trusted, not a public endpoint. For a prepared and filled world, use `gameplay-world-finalize` with principal `gm`, `campaignId`, the draft's `expectedRevision` and the player's submitted `creationOptions`. The compatibility command `gameplay-create` follows the same checks. Neither command replaces an existing campaign. It returns the player-scoped opening projection. `gameplay-view` with campaignId and actorId returns rulesVersion, revision, location, known facts, participant dialogue and status; `gameplay-options` and specialised inspection commands are read-only. `gameplay-say` takes campaignId, actorId, requestId, expectedRevision, rulesVersion, disclosed greeting targetId, utterance, optional purpose (default converse), optional terms (the existing dialogue fields) and worldTurns. It preserves the exact utterance and returns the actual independent response from the existing action owner. The trusted narrator interprets purpose/terms; arbitrary prose is not executable input. `gameplay-turn` accepts the original full action envelope; `gameplay-reconcile` takes the same original action, never resolves an absent receipt, and returns only confirmed action and current scoped projection. Retain the same request ID, revision and payload on an uncertain acknowledgement. `gameplay-continuity` and `gameplay-perspective` expose existing authorised continuation inspection without transferring control. No external hosting or ChatGPT runtime connection is configured by these commands.

G02 live selection: gameplay-view returns the compact character record (no everyday resource HUD) and an available-record index. gameplay-record takes a records array of selected kind IDs and optional scene (ordinary/combat/aftermath); an empty array hides all windows. Ordinary resolved turns return actual action delta windows without repeating the status record; combat returns relevant personal resources and ready native combat options. Noble-house lineage is determined from the authorized family view and suppresses personal cultivation records. This is the host's presentation selection, not a change to any engine law or the complete legacy statusWindows projection. Approved stage artwork and external chat renderer remain outstanding.

G02 specialised record kinds include skills, reputation, academy, academic-register, arena, commerce, commissions, artifacts, research, realm-atlas, rift-atlas, exploration, politics, domain, treasury, military, agreements and religion. They appear only where the existing actor-scoped view supplies relevant data; gameplay-record selects them without advancing the campaign. Listed research/exploration opportunities are not promises of success or readiness: resolve through the existing action owner. Fiscal records use the existing membership-scoped settlement view; no additional account access is granted. Missing rift endpoints stay uncharted. This is data selection for the live narrator, not the completed visual artwork or deployed service.

Arcane gameplay inspection: gameplay-spell-applications lists only ready ordinary local applications with known contextual prerequisites and a personally proven compatible spell. gameplay-spell-application accepts targetId and spell; gameplay-formula accepts the existing formula design object. All inspections are read-only and the returned targetId/intent/inputs use gameplay-turn for actual costs, resolution and persistence. The arcane-spells record distinguishes woven from proven spells; successful and unsuccessful confirmed practical applications have a receipt window. This does not grant combat permission, secret knowledge or native progression.

G03 local exploration: gameplay-options now includes feasible plain actor-owned contextual observations (description only, no success-fact contents), flags a registered physical failure hazard, and includes knowledge-gated ordinary gathering opportunities when the same goods planner permits them. Concealed passages still require the original survey knowledge; finite recovery deposits, costs and receipts remain owned by the engine. Native applications, secrets, and other specialised contexts are excluded from this ordinary inspection. Re-reading a completed observation is not offered. No roll is made by inspection.

A05 native practice: `gameplay-native-applications` lists feasible personally proven local applications, with discipline-specific costs and actual action inputs. `gameplay-native-design` accepts `discipline` and `design` (Arcane formula, Martial technique, Runic pattern, Soul, Dimensional, Living Transmutation, Mysticism or Godhood method); `gameplay-native-study` accepts `discipline` and `study` for Soul, Dimensional, Living Transmutation and Mysticism; `gameplay-native-application` accepts `discipline`, `targetId`, and `methodId` (actual spell, technique, inscription or method identity). Inspection is read-only, and does not award power, knowledge, spirit consent or approval. Execute returned request through gameplay-turn. Covenant uses its existing voluntary agreements and native progression rather than a generic method substitute.

Academic native study: after personally earning research mastery of 20 and academy standing of 3, an ordinary adult academy member may explicitly begin an available foundation Arcane ignition or introductory Runic glyph lesson without previously being enrolled in that discipline. The local known academy, membership and original target requirements remain binding. The existing native registration owner retains previously generated potential or assigns a missing group and its correlated aptitudes only once during committed execution; an unsuccessful first lesson does not erase the enrollment or permit a reroll. No free attained Circle, Order or technique is granted. Inspecting progression is read-only; institution-bound training is not portable. This candidate academic entry law applies only to these two disciplines; other native entry routes remain distinct.

### H conversational creation and transmission

The same trusted local gateway exposes read-only `gameplay-physical-design` and `gameplay-manuscript-design` with `design` and optional `materials`. Use the returned targetId, intent and inputs in the ordinary gameplay-turn envelope; a preview never consumes stock, advances time, grants a proof or publishes a design. `gameplay-formula-share` accepts `share`, and `gameplay-formula-offers` lists the actor's available reading actions. Covenant is supported in `gameplay-native-design` and `gameplay-native-application` with `discipline: "covenant"` and a `design` object; the application is a preparation request, not spirit assent or the final use. Existing native and material laws remain authoritative. This exposes existing capabilities to the local host, not a deployed ChatGPT connection.

### Free Creation in play

Leave ordinary meals in the narration unless a real cost, supply, recovery or other consequence matters. Use existing food actions for those consequences. There is no daily nutrition ledger. A prepared serving can also be a specific ingredient in cultivation. Ask which use the player intends if both are plausible.

Use the existing creation route that owns the result.

| Work | Inputs and limits | What survives |
| --- | --- | --- |
| Manuscripts, field notes, research reports, maps in prose, rules of a game or training manuals | Select known passages. Use an owned writing bundle for a personal copy or an established scribal workshop for professional work. | A physical edition, author, workmanship and exactly the selected content. Understanding a technique still takes its own practice. |
| Meals, pills and other preparations | Use a verified recipe, tools and actual ingredient lots. The selected properties, purity, condition and workmanship determine potency. | Each successful craft produces one portion. Eating or using it in compatible practice spends that portion once. |
| Weapons, armour, tools, clothing, accessories, containers, components and facilities | Adapt a demonstrated design with an actual material, qualified slot, component or eligible native process. | The resulting item uses the existing fitting, storage, wear, property, title or production rules where applicable. |
| Spells, patterns, techniques and other native inventions | Use the corresponding discipline’s existing design, practice and proof rules. | A written account can convey knowledge. It cannot confer attainment, a qualification or an extra modifier. |

The trusted `gameplay-workshop` inspection identifies local methods and whether this maker has produced the base design. A method still needs a successful design preview. When the actor has stationery or previous personal works, `writing.supplies` lists usable bundles and `writing.works` contains their own completed designs for reprinting or revision. These records belong to the author even if they sell the last copy. Keep the index and private passages out of other actors’ views.

#### Free Creation for architecture

For estimates apply [Local prices and availability](NARRATIVE_STANDARD.md#local-prices-and-availability) to the site and every phase, including property terms and delivery. A hypothetical design needs no actual land grant. The title rules below apply when registering the project.

The contextual GM translates a described place into a surveyed plot and one or more named works. Keep freeform appearance, layout, local history and occupants in the story. Use the smallest set of rooms and material properties needed for the requested effects. The same plan can describe one family room, an entire compound or a civic block. Free Creation owns every finished structure. See [Building a place](NARRATIVE_STANDARD.md#building-a-place).

**Land and plans.** Use a separate trusted `gm-register` with `inputs` like the example below. Substitute actual local IDs. The owner or treasury officer must be present with a known, distinct fact documenting the agreement at this location. Establish it through the ordinary fact and knowledge routes once the fiction warrants it. A GM may recognise existing rights, a negotiated grant or a sale by a real organisation. A paid sale supplies both `seller` and a positive `price` in copper. The first successful shift transfers the fee once. Plans grant neither a building nor a change of sovereignty.

```json
{
  "architecture": {
    "site": "old-quay",
    "title": {
      "name": "The Old Quay",
      "owner": "a",
      "location": "yard",
      "fact": "fact-lease",
      "units": 12,
      "seller": "guild",
      "price": 6
    },
    "rooms": {
      "loft": {
        "name": "Upper Loft",
        "service": "quarters",
        "units": 2,
        "profession": "builder",
        "skill": "joinery",
        "challenge": 30,
        "inputs": {"beam": 2},
        "tools": {"saw": 1},
        "structure": "strength"
      },
      "kiln": {
        "name": "The Mirror Kiln",
        "service": "custom",
        "purpose": "Fire blanks for navigators’ lenses.",
        "units": 1,
        "requires": ["loft"],
        "profession": "builder",
        "skill": "joinery",
        "challenge": 40,
        "inputs": {"beam": 2, "firebrick": 4},
        "tools": {"saw": 1},
        "structure": "strength",
        "properties": ["heat"]
      }
    }
  }
}
```

Use the same `site` and new `rooms` without `title` to expand in the remaining area. One unit is 10 m² of usable floor or works area. Each plan reserves 1–1,000 units. A registration accepts up to 64 additions. List dependencies before dependants. Required rooms must be usable and still held by the site owner when each shift starts. For an organisation include `officer` alongside `site` and put the eligible `roles` and optional copper `wage` per successful shift in each plan. Stock comes from the existing local institutional store. Staff must know the necessary facts, have the skill, be able to work and meet any recipe `credential` and retained tool or workshop `capabilities`.

**Cost and execution.** Inputs are actual material quantities per unit. Reusable tools stay on the job. An optional `batch` of 1–8 units must divide the area exactly. For challenge 10–100 a shift takes `batch × (1800 + 60 × challenge)` seconds. Its DC is `6 + ceil(challenge / 6)` before the normal maker and equipment adjustments. The example loft normally takes two hours and four beams. A failed shift consumes that shift’s time and materials and may wear tools. It leaves progress unchanged. Recheck the cost before retrying. Contractor wages come from the institution. Project progress, skill practice and payments are recorded once.

Read `gm-context`, `gameplay-workshop` and the `architecture` record in the workshop, exploration or administration scene. A ready room supplies a `craft` target such as `build-old-quay-loft`. Use the ordinary controller or an eligible NPC action for each approved shift. Each shift uses current capability. Final workmanship averages successful shifts and the building retains total material provenance. A finished structure cannot be carried or produced twice. Wear and disaster damage affect the same object. A generated `mend-<item>` target uses the existing repair rules, current title, material and tool. A chartered site can also issue office controls.

| Service | Live use |
| --- | --- |
| `quarters` | The best accessible room can add up to 25% to ordinary stamina recovery within the existing cap. No extra HP or mana. |
| `hall` | A qualifying organisation may designate the completed hall as its headquarters or branch through `establish-office`. |
| `workshop` | Measured material properties satisfy actual crafting capability requirements, with existing wear. |
| `training` | Supply a real cultivation or apparatus property. Use the normal compatible discipline exercise and its thresholds, costs and permissions. |
| `production` | Supply `production` with a real `property` and positive `divisor`. Accessible works support existing civilian production and cannot feed an empty district. |
| `custom` | Give a `purpose` and a material capability. Attach one or more contextual jobs to the completed item. |
| `housing` | Each sound unit adds a place for growth, resettlement or migration. Lost places can constrain new arrivals without erasing residents. |
| `market` | Five sound units can support a local market with a supplied public outlet, access and sufficient prosperity and stability. |
| `works` | A public work or housing block with at least four sound units counts once toward city improvements. |
| `road` | Five or more units and `route` with `to` and positive `seconds` open a two-way local route in the same region and province. A ruined crossing closes until repaired. |
| `rampart` | Four or more units can strengthen the holder’s defended formation. Only the strongest contribution counts, up to three DC points based on area and effective structural strength. |

**Unusual effects.** Choose any meaningful name and optional purpose. Every functional property must already exist on an input. A completed room can enable a contextual task with `requirements: {"tools":{},"supplies":{},"facility":{"item":"crafted-42","property":"heat","minimum":40}}`. Use the real item ID. The existing task decides the check, additional supplies, elapsed time, reward and discovery. Each attempt checks current access and effective property value, then wears the facility. A described portal still needs the native transit system. A blueprint alone never grants knowledge or power.

**Expanding into a city.** Use [settlement development](#settlement-development) and the normal `gm-expand` charter route to establish new territory and transfer a willing population and real supplies. For the five public services beginning with housing in the table, supply the existing civilian `district` and its founding organisation as owner. Public works require a local mandate. Other services default to private and may opt into `access: "public"`. Use existing projects for irrigation, storage and other civic work. The normal population, infrastructure, stability, road, trade and prosperity tests decide what the settlement can sustain. Loss of a building can change services and prices. Existing campaigns need no conversion.

#### Grading a creation

Give two independent judgements for any player or NPC creation worth examining. Identify the subject first. A game, the instructions for teaching it and a handwritten copy can each merit a different assessment.

**Quality (1–5)** describes how well this version is made for its intended purpose. Consider clarity, execution, coherence, finish and reliability where relevant. A simple design can be a masterwork. The GM judges designs and intangible works. For a finished lot the engine reads the workmanship already resolved by crafting.

| Quality | Example judgement for a game | Finished workmanship |
|---|---|---|
| 1 · Flawed | Basic rules contradict each other | 1–49% |
| 2 · Rough | Playable, with significant gaps or exploits | 50–64% |
| 3 · Sound | Clear, functional rules in ordinary play | 65–79% |
| 4 · Excellent | Refined, consistent even under pressure | 80–94% |
| 5 · Masterwork | Precise, elegant and exceptionally robust | 95–100% |

**Effect rank** describes what the creation actually makes possible. Start with what someone can now do, learn, express or change. Consider potency, reach, duration, costs, prerequisites and counters. Judge a single decisive application on its merits. A discovery can be profound before it becomes famous. For a native invention use that discipline's real capabilities and limits. There is no universal conversion from its maker's level, price, audience or material rarity.

| Effect rank | Guide to the capability |
|---|---|
| Common | Performs a familiar everyday task. |
| Uncommon | Gives a useful advantage or teaches a distinct skill in a narrow situation. |
| Rare | Solves a difficult specialist problem or enables a distinctive new tactic. |
| Exceptional | Overcomes a serious limit of established professional practice. |
| Heroic | Makes an extraordinary feat possible under demanding conditions. |
| Epic | Changes the outcome of a campaign or transforms a field of practice. |
| Legendary | Redefines what a tradition, nation or discipline can achieve. |
| Mythic | Opens a possibility long beyond the reach of ordinary civilisations. |
| Ascendant | Overcomes a fundamental mortal limit in a specific application. |
| Transcendent | Surpasses a natural constraint across a sustained or far-reaching application. |
| Sovereign | Establishes lasting control over a domain or its governing conditions. |
| Divine | Shapes a world or exercises authority comparable to a divine miracle. |
| Primordial | Creates or rewrites a foundational law of a world or realm. |
| Supreme | Changes the foundations shared by multiple independent realms. |

These are examples of scale. The GM can recognise an equivalent effect in any field. A perfectly balanced kitchen knife might be **5/5 · Common**. A temperamental instrument that reliably opens one previously impossible route might be **2/5 · Mythic**. If a defect actually prevents the crossing, judge the remaining effect. Quality alone never caps or raises the rank. Ranking a creation grants no ability or extra multiplier.

Use private `gm-context` with `selection` set to `{"creation":{}}` to see both scales or `{"creation":{"qualityGrade":2,"effectRank":"Uncommon"}}` to preview a judgement. Include a real subject for its specific limits. Neither inspection spends time or writes a fact. To preserve an important judgement, use an ordinary `gm-register` narrative fact. Give a concrete reason and reveal it through normal knowledge routes.

```json
{
  "entityId": "river-school",
  "kind": "fact",
  "discovery": "narrative",
  "text": "The drill exposes missed recoveries, though a pair can still exploit the scoring on a draw.",
  "creationAppraisal": {"work":"fact-crossing-rules","qualityGrade":2,"effectRank":"Uncommon"}
}
```

Choose one subject per saved appraisal.

- `work` references an established fact about a game, method, native invention, oral work or other creation. An optional `title` identifies a work under a broader entity. The observer must know both the work and the appraisal. Include the GM's quality grade and effect rank.
- `design` identifies the exact recipe or edition. Supply both ratings for the design. Each copy inherits its effect rank and receives its own workmanship result. A new edition, derivative or residue gets its own assessment.
- `item` identifies a particular finished lot, copy, residue or facility. Supply only `effectRank` alongside the item ID. This judgement takes precedence over the design. The latest known assessment of the same subject wins, even when discovered out of order. Earlier receipts retain their original readings.

Read `qualityGrade` and `gradeName` in the result. A trusted design's `gradeCeiling` can only lower a proposed rank. Unassessed designs show `grading.pending`. A copy with no usable measured output cannot inherit the design's promised effect. The GM can still recognise another use by appraising that specific copy.

For an unassessed physical piece the engine gives a **provisional** estimate of the strongest effect the finished piece can deliver. Each comparison uses its own units after divisors and limits. A second modest benefit never stacks into a great one. Ordinary provisions restore 2–8 stamina, a field draught restores 20 HP and a fine steel sword has 12 capacity and 3 precision. These give the following reference points.

| Realised output | Uncommon from | Rare from |
|---|---|---|
| Healing | 20 HP | 40 HP |
| Food | 10 stamina | 20 stamina |
| Equipment capacity or activation | 12 | 24 |
| Weapon precision | 3 | 6 |
| Compatible cultivation aid | 40 | 120 |

The native rules still determine which aids can be used. Specialised effects requiring 120 receive no credit below that threshold. Finished mechanisms and facilities with a working function can provisionally reach Uncommon. Generic, unmeasured and weaker results start at provisional Common. The grade of an ingredient, the weight of an apparatus and a manuscript's evidence score carry no automatic effect rank.

**GM judgement takes priority.** The table estimates routine uses. Recognise exceptional capability at any rank by appraising the actual work. A one-use antidote to an otherwise incurable disease can matter far more than a large number of HP. Consider a game’s tactical depth and what players can learn through play. Claims about future versions, the length of a manuscript and the fame of the creator do not establish those effects.

Materials, certification, trade, teaching and powers still use their own rules. The stored numeric `grade` and the frozen manuscript evidence review retain their existing meanings. A review alone grants no rank, advancement or discovery.

#### Preparing a manuscript

Pass this example as `design` to `gameplay-manuscript-design`. Substitute actual known entries and exact words from the actor’s notes.

```json
{
  "name": "Crossing studies, volume I",
  "sections": [
    {"kind": "observation", "title": "First trial", "facts": [
      {"source": "fact-private-field-notes", "excerpt": "The final gate was closed."}
    ]},
    {"kind": "hypothesis", "title": "What might change the return", "facts": ["fact-working-idea"]}
  ]
}
```

1. With only the name and sections, inspection returns an outline with leaves and time estimates. It creates no item, knowledge or executable action. Choose up to 32 distinct passages in order. Section kinds are `observation`, `experiment`, `hypothesis`, `question`, `instruction` and `record`.
2. A plain reference transfers the **entire entry**. For a private notebook use an exact excerpt. The reader gets the quoted text with its original fact, belief or rumour classification. The source reference and its proof or permission metadata stay private. A heading has no power to establish truth.
3. Add `"stationery": "writing-folio"` or an actual compatible supply key to quote a personal copy. The proposed balance allows 800 characters per leaf, rounded up for each passage, five minutes to write and one minute to read per leaf. One opening-market bundle has eight leaves and costs one copper. Personal copies begin at introductory subject grade. Documented findings and demonstrated methods can raise the subject grade. Copying uses the writer’s Intelligence and applicable writing training. They award no professional mastery. For professional work use `workshop` instead, with its own preparation, grade, language, prerequisites and tools. Earlier flat workshop designs still work.
4. Submit the ready preview through the normal gameplay turn exactly once. Reprinting pays for another physical copy. For a new edition include the earlier `designId` as `parent`, keep at least one passage and change the selection. Only the author can revise a completed edition. Earlier copies and readers remain unchanged.
5. Inspect the held book with `{"item":"crafted-123"}` using its actual inventory key. If study is required, run the returned `read` action once and inspect again. Reading spends time, retains the book and teaches only missing passages.

#### Evaluating and using a work

The GM interprets the prose, how convincing the reasoning is and whether evidence actually addresses a claim. The engine reviews what was demonstrated in play. It cannot infer truth or global novelty from a title. Use the same sectioned manuscript inspection for an outline or a paid copy.

- **Evidence.** A successful, rolled, timed discovery of a resolved fact supports that entry. A later resolved fact can carry `"finding":{"claim":"fact-earlier-claim","verdict":"supports"}` or `"refutes"` as its verdict. Include the claim and the earned findings in the edition. Opposing findings mark the claim disputed. Beliefs remain beliefs. Exact quotes carry text without the private source's evidence.
- **Original contributions.** Credit the writer’s own timed, rolled check discoveries and authored procedures they have actually tested in a completed run. For older observations lacking an actor ID, credit only an unambiguous completed source attributable to the writer. The edition keeps that attribution privately. Reading another author’s work confers no authorship.
- **Depth and teaching.** A section may cite distinct earlier sections using one-based `"buildsOn":[1,2]`. Depth follows the longest chain of evidenced sections. The review counts supported instructions linked to earlier evidence and identifies usable methods. A reader must still perform the exercises.
- **Edition.** Freeze the assessment when registering the design. Later trials may inform a new edition. Existing copies and reprints retain their assessment. Unread inventory shows bibliographic details. The author and a reader who knows the passages can inspect the review.

The manuscript evidence score (legacy review field `assessment.subjectGrade`) starts at 1. Supported evidence, personal contributions, linked depth of at least two and supported instruction each add one, up to 5. Refuted or disputed claims cap this evidence-based contribution at 2. An established professional subject retained in full keeps its existing technical floor. Assess quality and effect rank separately through the [creation appraisal](#grading-a-creation). Show the evidence itself when relevant and keep the internal evidence score out of the two ratings.

#### Games, formations and training methods

A manuscript section can contain an original procedure as one of its `facts`. This example teaches a two-step drill.

```json
{
  "kind": "instruction",
  "title": "Recovering balance",
  "facts": [{
    "method": {
      "name": "Brace and recover",
      "kind": "drill",
      "limit": 2,
      "starts": ["brace"],
      "moves": [
        {"id":"brace","name":"Brace","role":"pupil","skill":"balance","seconds":15,"win":["return"],"loss":[]},
        {"id":"return","name":"Recover","role":"pupil","skill":"footwork","seconds":12,"win":[],"loss":[]}
      ]
    }
  }]
}
```

The writer is assigned by the engine. For an already established oral method, the GM can instead register the same `method` with its actual `author` on a world fact, then reveal the rules to those who learned them. Only a full reference teaches the procedure. A revision may reference the earlier known method fact in its `parent`. Change the mechanics of the method to create a revision. A manuscript edition's separate `parent` is a design ID.

1. Inspect `gameplay-manuscript-design` with `{"method":"fact-known-rules"}` to see the actor’s available openings and personal trial record. Multiple starts or follow-ups are choices for the participant.
2. The GM uses the ordinary compact attempt. Include that fact in `attempt.requiresKnowledge`, pass the returned `method` object in `attempt.method` and supply the actual check, time, cost and circumstances. Each step uses its own actor’s authorised turn. An opposed game move declares an `opposition` skill and `tie` branches. Both players must know the game. Establish participation through ordinary dialogue and individual decisions before scheduling a check.
3. For a continuation, pass the previous **target ID** as `after` alongside the method fact in inspection. The prior outcome determines legal next moves. A previous step can fund only one continuation. A role stays with the same actor. Separate roles require distinct participants at the same site. The GM can offer a new role by registering a check for its intended participant. A formation needs at least two participants to complete.
4. Empty branches end a run. Reaching the bound while more steps remain ends it without demonstrating completion. Individual successes, setbacks and time remain on their original skill receipts. This supports ordinary tactical coordination, games and drills. Native proofs, military orders and combat effects still require their own actions.

#### Machines with interacting components

For a demonstrated tool or component, an original physical design can specify `"mechanism":{"property":"press-force","stages":[["left","right"],["yoke"]]}`. Each slot requires a different real component with this measured workshop capability and `service-life`. Select actual component IDs through `materials` or let workshop inspection allocate qualifying stock. Components in a stage add their outputs. The lowest stage total limits the machine. Inspection shows input ratings and the limiting stage before assembly. Workmanship discounts the realised output and the weakest service life. A new arrangement of the same slots can be prototyped from a proven design using fresh parts.

In a fresh world the Asteria millwright supplies spring steel and forged beams. Train forging, obtain smithing tools, make two `make-press-ram` components and one `make-press-yoke`, then inspect and craft `make-bench-press-frame`. The press can power `make-resistance-bow`, producing a resistance trainer. Use spends one unit of integrity per distinct retained machine per workshop attempt, including failed attempts. Worn machines deliver less output. Use the ordinary repair action with backing metal and tools to restore service.

#### Preparing a serving

A recipe with output kind `food` or `medicine` may specify `creation.serving` with just a positive `seconds` duration. Choose supported properties from the actual input lots through `creation.properties`. Use `food-stamina` for ordinary stamina recovery, or a compatible cultivation, focused training or native support property for a selected session. Existing healing formulae retain their own `creation.medicine` law. A cultivation pill has no implicit HP benefit. The session must cover the preparation time and meet the existing strength, stock, native eligibility and risk rules.

In fresh high-difficulty foundations, the Silvergrove workshop offers `prepare-root-broth` and `press-verdan-pill`. The broth offers a choice of eating or compatible training. The pill is for training. Use `gameplay-physical-design` to adapt a demonstrated preparation. Each added function needs a qualifying ingredient and cannot change the dose or invent healing. The player can choose an individual usable portion and reserve others for later.

Fresh regional markets sell blank folios. Older worlds keep their inventories. Where appropriate, introduce a real supplier through ordinary world authoring with a finite material item whose `functionalProperties` includes `writing-capacity`, or use an existing rated supply. Never grant stock or convert private notes on load.

### Organisation and Dynasty Development I — player-founded institutions

A known local registrar charter (`organisation.kind: "found"`) defines permitted organisation type, minimum capital, fee, local knowledge, and institution-specific roles, including a leader and nonprivileged entry role. `gameplay-institutions` exposes known charters and role-scoped management records. `gameplay-organisation` previews `targetId`, `operation` and `inputs` (founding: `{founding:{name,capital,open}}`; transfer: `{amount}`; appointment: `{subject,role}`). Submit the returned action via gameplay-turn. Founding debits the founder, pays the registrar and establishes an independent treasury, empty stock, known registration fact and founder role atomically. Members join voluntarily using existing membership mechanics. Generated local management actions use actual existing authority and variable amounts, not new role or economy systems. Charter fees, capital and roles are authored, not universal values. This initial package excludes automatic noble recognition, closed recruitment, property acquisition, branch expansion and autonomous management policy creation. No migration.

### Organisation and Dynasty II — voluntary recruitment and paid employment

Ordinary guilds, companies, sects and clans can expose local variable `invite-member` controls. Founding now creates one alongside the existing controls. An authorised officer proposes a subordinate role to a living co-located candidate with `{subject,role,bonus,work?}`: bonus is a one-time real treasury transfer, and optional work identifies an existing paid, affiliated professional task for that role. A candidate independently accepts or declines; the inviter or an authorised manager can revoke a pending offer. Acceptance rechecks eligibility, current authority, location and funds; it never guarantees loyalty, ongoing wages or competence. NPCs evaluate offers using existing personality and relationships and consider accepted work as ordinary autonomous goals. Actual work uses the existing profession, wage, progress and affordability resolver. Recruitment records are visible only to participants and authorised managers. No separate payroll ledger or noble recognition; closed application-based recruitment, employment termination, role creation and property management remain subsequent work.

### Organisation and Dynasty III — offices, operating policies and delegated work

Chartered organisations expose local controls for subordinate role creation, recruitment openness, stock and treasury-reserve policy, local briefing of existing members on registered work, and ending accepted employment. A new role must have strictly lower rank and only permissions held by its creator. Operating policies reuse the existing institutional livelihood planner and require both appointment and treasury authority, known registered opportunities, and actual stock identities. Briefing conveys only the known work fact to an eligible co-located member; it does not force a goal or give competence. Existing autonomous planners perform feasible production using guild stock, paid wages and reserve objectives. Employment may end without automatic expulsion, and departure or incompatible reassignment ends its associated work commitment. Reserve targets guide autonomous operations, not an escrow or a hard prohibition on manual spending. These controls do not create new professions, facilities or unsupported jobs. Existing guilds need authored local controls; no save migration. Recruitment and employment sources now participate in the existing NPC journal and routine validation.

### Organisation and Dynasty IV — institutional premises and branches

An authorised manager can designate a real, usable, local institution-owned constructed building, facility or structure as headquarters or branch using `establish-office` with `{facility,name,office}` (`office` is headquarters or branch). The first office must be headquarters. Each additional office occupies a distinct existing location. The action creates site-bound membership and administration controls, not another property, inventory or treasury. Office condition is derived from the original facility record; destroyed or unusable premises do not permit office-bound administration. Managers see owned local candidate premises and their established offices. Branch establishment requires a local registered designation opportunity and actual travel/building work. It does not confer territorial sovereignty or allow arbitrary purchase or sale of real estate. Current centralised institutional inventory and treasury are shared; branch-specific stock transport and land transfer remain future work. No migration.

### Organisation and Dynasty V — earned noble recognition

A trusted local `found` charter of kind `noble-house` specifies a recognition prerequisite (`{source,objective,minimumStanding,legitimacy}`), not a universal nobility rank or prestige currency. The documented mortal founder must have the required current institutional standing, a completed objective in that institution, known genealogy, acceptable legitimacy, the disclosed charter, and the actual capital and registration fee. The issuer is an existing institution whose authorised charter was explicitly authored in the world. The grant creates a closed noble household institution and linked family record with a configured descent and seniority rule, preserving existing genealogy and personal possessions. It adds no constitution, territory or inherited power. A known eligible descendant may voluntarily join the closed house through its ordinary local membership action, adding lawful house affiliation to the recorded genealogy; ordinary staff recruitment remains separate and never grants hereditary rights. Existing family succession and political owners continue to govern actual transfer of leadership. This is an explicit recognition opportunity, not a universal royal consent, peerage ladder or territorial ownership system. No migration.

### Organisation and Dynasty VI — generational succession

A committed death of a top-ranking manager of a chartered noble house publishes local ordinary accept/reject succession actions at its headquarters (or charter site). The existing hereditary vacancy planner checks recorded ancestry, legitimacy, membership, adulthood, credentials, known house fact, actual vacancy, refusal history and rival claims. An NPC heir can independently consider these actions through the existing scheduler; a player chooses the response explicitly. Accepting transfers the existing role, not personal estates, building ownership or house funds. Subsequent generations use the same rule. This does not create a new succession ledger, automatic heirs, or campaign migration. The earlier local gateway invention test fixture now registers its artisan's required economy account.

### Organisation and Dynasty VII — fresh-world access

Each existing kingdom now publishes its own local guild charter terms through its public fact. Lythria additionally offers a merchant-company charter. Each kingdom's designated local guild has a paid public-service review objective and ongoing administrative work, with wages and standing resolved by the existing career and affiliation mechanics. Noble recognition requires the documented objective, personal standing, known genealogy and charter capital; it remains distinct from inherited titles, territory and offensive licences. These locally authored provisional costs and service conditions apply to newly constructed worlds only. No existing campaign data or migration is changed. Sect and clan charters remain available for local GM-authored opportunities rather than being imposed universally.

### Organisation and Dynasty VIII — premises acquisition

Ordinary institutions may advertise an existing locally owned unused building with `premises-sale {facility,price}` (zero withdraws an offer). An authorised buyer with appointment and treasury permissions can use `acquire-premises {facility,price}` at the same site. The current offer must match the agreed price, the actual seller must own the building, and the buyer must have real treasury funds. Transfer preserves immutable maker, original institutional provenance, location and condition; current legal title is validated against committed institutional receipts. The listing is consumed on sale. Offices already in operation cannot be sold in this package. Private facility access, repairs, construction demand and office designation now use current title. Local administrative inspection exposes available listings. Fresh charters and newly designated offices generate sale/purchase controls; existing institutions may obtain local controls through normal additive GM registration. No campaign migration or land sovereignty transfer. Branch-specific storage and freight remain future work.

### Organisation and Dynasty IX — branch storage and actual freight

An authorised manager may dispatch actual portable goods from one established office to another with `dispatch-freight {from,to,item,quantity}`. The sender is the carrier; the cargo moves out of the sending goods stock into a sealed existing-ledger custody account. The actual carrier must travel using normal routes and execute the generated `deliver-freight` at the receiving location. NPC carriers with existing dispatches can consider delivery through normal scheduling and route planning. Branch storage has its own existing-ledger account, headquarters uses the main organisation stock, and authorised managers can locally issue/store goods to/from their own inventory. Stock is conserved across transport, delivery, local issue and return; committed shipments and delivery are replay-safe. Ordinary trade cannot draw from protected freight/depot accounts. The package does not yet localise every institutional workshop or commercial supply, add hired courier offers, model weight or risk/loss, or support recovery of cargo from dead carriers. Existing campaigns are not migrated; established sites can receive additive local logistics controls. New charters and new offices provide the controls.

### Organisation and Dynasty X — site-local production

At established branches, institutional goods actions use local stock for inputs, tools, outputs, repairs and trade. The organisation owns creations and fixed works. Its central treasury pays wages and market prices. Autonomous livelihood planning uses the same local stock. A first freight delivery, local store action or qualifying [dispensary purchase or gathering action](#supplying-a-dispensary) can open the depot.

### Organisation and Dynasty XI — independent freight contracts

An authorised manager can offer a local named courier a paid shipment using `offer-freight {from,to,item,quantity,courier,wage}`. The offer does not move stock or command acceptance. The courier can independently accept or decline; acceptance rechecks authority, local offices, actual stock and available treasury funds, then moves cargo to the protected shipment stock account. Delivery at the destination pays the agreed wage from the institution's real treasury; the wage is not escrowed, so delivery remains blocked if funds are spent elsewhere. NPC couriers evaluate disclosed terms and their disposition through normal agency. `recover-freight {shipment}` withdraws a pending local offer or returns cargo to a usable office when the carrier is the acting manager or is incapacitated/deceased and present there. It does not recover cargo remotely, teleport it or award the unpaid delivery wage. Existing direct dispatches remain valid. No migration or general transport-risk simulation.

### Organisation and Dynasty XII — standing branch supply routes

Authorised managers can configure or remove local outgoing replenishment policies with `configure-supply {from,to,item,desired,reserve,batch,courier,wage}`. Desired zero removes the route. Other policies are finite item-specific instructions: protect the source reserve, cap each shipment, subtract outstanding inbound cargo and pending outbound commitments, and never duplicate an active carrier's dispatch. A null courier selects direct managerial carriage; a named courier and wage use the existing independently accepted employment offer. NPC managers generate normal planned actions only at the source office, subject to real stock, local courier presence, management authority and wage funds above existing commitments and the treasury's protected reserve. A declined standing offer is not automatically repeated until policy revision. Managers inspect these explicitly shared internal administrative records; other actors do not acquire remote inventory knowledge. No automatic transport or treasury debit is performed by the policy itself. Existing institutions can add a local control through ordinary registration, while new offices and charters include it. No save migration. Wage commitments remain advisory rather than escrowed, and policy scope is restricted to registered office routes rather than dynamic inter-organisational trade.

### Organisation and Dynasty XIII — institutional recognition

A locally authored `petition-recognition` political opportunity specifies the applicant institution, issuing institution, completed objective, representative's earned standing, known rules and a distinctive recognition title. The applicant's authorised representative petitions an independent local authority; a petition alone grants no prestige or privilege. Separate grant/refusal decisions are created at that site, and the issuer may revoke a granted recognition. Opt-in political NPCs judge the evidence, rivalry and personal disposition through their ordinary agency. A successful grant produces a historical world fact without broadcasting knowledge to remote outsiders. Political inspection exposes only party records or personally known facts. A subsequent treaty proposal may specify `requiresRecognition` to require an active recognition from the counterparty; recognition never automatically ratifies an agreement or grants land, combat capability or hereditary status. Recognitions are specific relationships rather than one universal power/standing ladder. This package uses existing additive political opportunities; generic runtime applications and updated public ranking registers remain future work. Existing campaigns are unchanged.

### Organisation and Dynasty XIV — published prestige editions

An authorised issuer with a known local publication opportunity can execute `publish-prestige` for an institutional category. Each edition ranks institutions by distinct objectives recognised by that issuer; repeated titles for one objective do not inflate rank, and equal scores share rank. A dated snapshot becomes a durable fact and reusable local notice. Characters see the latest personally learned edition, not live private decisions. Revocations become public through later editions. A historic award fact does not disclose subsequent private decisions. Historical foundation registers remain separate. No global cross-issuer ranking or campaign migration.

### Organisation and Dynasty XV — institutional competitions and commissions

An independent issuer can open a local `open-institutional-contract` political opportunity for one named commission recipient or a competition among multiple institutions, with a funded prize, opening/closing times, known terms, fresh registered objectives and optional recognition eligibility. Each entrant must independently execute its entry action. The first enrolled institution to complete its actual shared objective through ordinary resolved work during the window wins; no prize is paid on entry or merely for having a high rank. Authorised winner representatives claim the real treasury reward once, with insufficient issuer funds blocking payment. Political NPCs can choose entry and claim; eligible local work uses ordinary affiliation/profession planning. The competition is evidence-based and not a new progression system. The current prize is not escrowed, and contract offers/entries are authored rather than an unrestricted dynamic bidding market. No save migration.

The shared affiliation action now enforces the full contracted work interval for enrolled, unfinished entrants; early work and work crossing the deadline cannot count, while ordinary objective work resumes after expiry or a rival victory. Public local contract records show terms and entry/result status, but live project progress is visible only to the relevant institution's members. Political intent catalogues resolve lazily to avoid the module-initialisation cycle. Existing treasury settlement and voluntary entry remain unchanged; no additional persistent state or migration.

### W05 — Generalised local justice: protected sites and finite resources

The existing local court owner accepts actual finite `gather` transactions and ordinary actor-bound one-use contextual offenses in addition to prohibited commerce. Successful extraction must transfer the registered quantity from existing stock; a contextual offense must be an actual resolved action with its contextual receipt. Rejected or unsuccessful actions create no case. Both new offense forms require a registered local investigative lead; shared or private investigation must have learned it before discovering the case. Independent adjudication, voluntary payment, statutory relief and overdue collection continue to use the existing roles, knowledge, funds and chronology. GM-authored opportunities can express different local prohibitions without a new crime engine or a special procedure per offense. This is a finite authored-offense model, not a general detection or incarceration simulation; fines remain the existing sanction. No new state schema or migration.

### W06 — Condition-driven settlement provisioning

A local event may now open when a governed settlement's actual food stock falls to a configured threshold. An optional existing rift disruption condition can further constrain civic calls. The provisioning call reuses an ordinary local relief or purchase order for NPC initiative, but a real alternative relief, purchase or arriving civilian convoy by a knowledgeable participant can satisfy it without a separate quest action or reward. Natural food recovery (or an unannounced delivery that restores supply above the threshold) withdraws the call before expiration without claiming a contributor. Local notice views do not disclose exact protected food reserves; the existing authorised civic records retain that information. An event marks one contribution, not a guaranteed end to hunger. Existing finite calls and records are preserved; recurrence remains GM-authored, not an autonomous world scheduler. No migration or new owner.

### F01/F03 — Functional anatomy in physical exploration

Existing racial and mixed-ancestry anatomical functions can now constrain ordinary actor-bound contextual physical tasks, not only traversal. The shared physical planner checks required natural functions against the actual living body and existing injury restrictions before the ordinary action spends time, resources or resolves a discovery. General sight, movement, grip and exertion impairments also restrict relevant specialised functions; no automatic success, rank or racial profession. This permits GM-authored exploration and work opportunities using the same contextual and physical owners. The four existing anatomical functions remain the supported vocabulary; no creature taming, separate ability pool or migration. The W06 regression fixture now earns its treasury role through an actual independent appointment, preserving the privileged entry-role prohibition.

### F01 — Attained and inherited natural utilities

The existing natural utility owner now accepts species-bound abilities whose prerequisite is a genuinely attained biological form or an actual exceptional heritage. Prospective potential and sibling branches cannot unlock them. An attained prerequisite remains valid through the existing recorded descendant lineage; receipt checks use the action revision. Views expose only lineage/heritage-qualified options, with the shared natural recovery time. Representative Glasswing morph renewal, Starblood refraction, Moonroot ward and Heartwood renewal definitions reuse ordinary recovery/guard actions, anatomy, mana, encounter relevance and health. These are provisional authored balance definitions, not new approved canon or a universal creature advancement ladder. Fresh ordinary encounter definitions install the applicable targets; existing campaigns are not migrated. Detailed-wildlife scope remains unchanged. No new module or recovery owner.

### F02 — Documented aperture survey contracts

Existing professional survey reports may now reference a shared rift survey instead of a sampled site. An aperture report requires the worker's actual successful survey receipt and learned survey facts, rather than a physical trophy or mere knowledge. A joint report retains the independently accepted agreement, contribution after acceptance, co-location, withdrawal, real wages and existing settlement rules. No travel, crossing permission or native power is granted by a contract. Existing sample-bearing site reports remain compatible. This makes finite locally funded aperture commissions available through GM registration; no separate quest, experience, or party owner. Canonical starting-world notice integration remains outstanding.

### F02 — Cooperative hunt evidence and settlement

An actual landed, damaging strike against aggressive wildlife records the actor and co-located active reward-sharing agreement in the existing action journal. A party leader who contributed before a consenting companion's actual fatal strike may recover the finite carcass and submit the licensed guild bounty; the same agreement, matching recovery receipt and both parties' presence at settlement are required. The ordinary party proceeds owner divides the existing payment, and the professional report follows the existing verified sale. No reward for a miss, invitation alone, a departed agreement or fabricated trophy. Solo carcass and bounty behavior is retained. This package does not grant general shared inventory, automatic travel or combat control, and does not attempt to reconstruct earlier unrecorded contributions.

### F02/F03/W06 — Shared local information and settlement provisioning

Public encounter notices now use the existing reusable local notice law, so a companion independently reads the same approach warning and known species information as another visitor. Disguised identities remain excluded; the local approach warning is public narrative information, not a secret discovery. Cooperative hunting still requires actual contribution, and the named companion's payment must fit their account before claim. Existing mixed neighbourhoods offer ordinary local public accounts of customs and institutions to visitors of any ancestry; resident-held passage lore remains separate. Fresh Ironwatch foundations now include the existing provisioning condition, using real district food stock at or below five units, the ordinary authorised grain purchase, and a public local relief notice. No changes to existing campaigns. The threshold and three-day notice duration are provisional local authoring choices. The failed cooperative test is repaired by having the companion actually read the notice before travelling. Canonical tests cover the notice and scarcity state, without altering authority or mechanics.

### F02/F03 — Effective support and culturally informed community work

Cooperative hunt eligibility now also recognises a real consumed cover that absorbs a creature's attack on the companion, or an opening that contributes to the companion's landed damaging strike. The same active reward-sharing agreement and actual fatal-strike receipt remain required; unused stances, misses and zero absorption do not qualify. Existing professional targets may require known facts, validated by the existing world registry. The seven canonical mixed neighbourhoods now offer finite ordinary community duties under their actual institutions: personal knowledge, skills and membership determine eligibility, with finite wages, career growth and standing, never racial identity or automatic credentials. Residents retain independent goals. Values are provisional implementation choices. No new ledger, resource, or campaign migration.

### Pre-G Creation — conserved secondary processing lots

Material processing can optionally recover a measured residue using a registered material template with the same unit and a finite maximum. Its purity is derived from the remaining input pure content and residual mass, never from the template. Primary and secondary quantities together cannot exceed input mass, or their pure content exceed the original input. A residue has a deterministic identity tied to the same manufacturing revision, component provenance and primary record, uses the existing goods ledger, and may be traded or selected as a compatible input. It cannot masquerade as primary design supply or an independently manufactured primary contributor. No new materials registry, random rerolls or additional manufacturing action. A zero-yield process still follows the existing no-output behavior; uncollected or unrepresentable residue is lost. Existing processing designs remain unchanged. CI coverage adds actual refinement, finite stock, provenance rejection and resale.

### Pre-G resources — renewable frontier materials

An optional `ecology.fibre` definition on a natural frontier creates a persistent botanical crafting material using the existing stable frontier digest and environment, with independent grade and rarity, measured purity, condition, tensile performance, resonance, origin and producing species. The material is harvested from the SAME producer population as provisions; both harvesting targets preserve a local reserve, and existing ecology governs reproduction, grazing pressure and extinction. No stock is generated by the clock. Optional appraisal names an existing profession and skill, checked before latent registration; intrinsic grade, purity and properties remain sealed until ordinary sample-based appraisal. The ordinary inventory, property-only design, manufacturing and trade owners accept the resulting material without recipe-specific source changes. The optional package leaves existing frontiers unchanged; technical action limits and provisional reserve/yield values remain. Focused integration covers stable generation, scarcity, actual harvest, appraisal, crafting and durable provenance.

### Pre-G resources — distinct generated mineral strata

Optional `secondaryVein` on a generated frontier adds a separately surveyed finite mineral seam. Its stable measured profile uses the existing frontier digest and fabric, with independent purity, grade, rarity and material properties, a distinct source and actual stock. The same property-only design can use material from either seam if compatible; the chosen lot is consumed and recorded by the existing creation owner. The additional profile is validated against its deterministic origin and never replenished when the rift reopens. This complements the independently committed renewable fibre/appraisal package rather than introducing a second ecology or material registry. Existing frontiers are unchanged. Values are provisional authoring choices.

## Pre-G: local ancestry distributions

Random resident generation now derives both race and subtype from living local residents and explicitly established community weights. Existing built-in subtypes are represented where their residents live; registered subtypes may declare optional settlement weights, including for existing races. These weights represent additional community presence, not individual population counts, and contribute once to the parent race's distribution. Unspecified ancestry remains the base profile. Unsettled registered variants are available through deliberate GM authoring but are not randomly assigned worldwide. The existing population RNG, species, anatomy, registration and lifecycle owners remain authoritative; no cultural personality or talent assignment, no new simulation, and no migration. Focused species and outstanding adventurer regression requested; numerical community weights remain authored and provisional.

## Pre-G: professional appraisal of generated mineral strata

Natural frontier definitions optionally name a real existing profession/skill for mineral appraisal. Both primary and secondary mineral lots get separate resolved analysis facts, with intrinsic grade, purity and properties hidden until the corresponding local sample is professionally appraised or the fact is legitimately learned. The existing goods action owns samples, time, cost, mastery and knowledge; the ordinary property-only creation law consumes the actual appraised lot. Botanical appraisal uses the same authoring helper with unchanged existing definitions. Primary appraisal provenance is checked alongside secondary mineral provenance. Older frontiers without this option are unchanged; no new registry or migration. Authored default appraisal thresholds reuse existing fibre values and remain provisional. Focused rift, goods and outstanding adventurer/species checks requested.

## Pre-G: measured material market valuation

Existing market offers may optionally value a material property against a locally authored reference. Effective property (intrinsic value adjusted by purity and condition) scales the existing scarcity percentage, bounded by the existing published market minimum and maximum. Fixed material offers require any sealed facts used by the quote; processed design supplies value the actual selected lot, not the output template. NPC livelihood and commerce planning respect the same disclosed goods knowledge, with remote estimates retaining conservative bounds. Existing prices, ownership, finite stock, trade transactions and currencies remain unchanged unless the offer opts in. No universal price table or new economy owner. Market benchmarks and bounds remain contextual authoring decisions. Focused goods, livelihood, and outstanding frontier/adventurer/species checks requested.

## Pre-G: mixed-unit measured processing

Material profiles can optionally declare positive integer grams per stock unit (`unitMass`). A measured processing design opts in with `process.measured: true`; all actual inputs, primary output and optional residue must then carry a physical measure. The existing flexible selection, measured processing and provenance owners conserve actual mass and recoverable pure content across different stock units (pieces, grams, ingots), derive weighted properties by actual pure mass and round down to whole output units. Legacy common-unit recipes remain unchanged and cannot silently ignore an explicit mass measure. Native contributions continue to use existing paid Creation actions and the same result law. No new owner, currency or migration; individual material measurements are authored physical properties, not a universal piece-to-gram conversion. Focused goods and outstanding frontier/adventurer/species checks requested.

## Pre-G: native material treatment

A processing design may specify one property treatment tied to an existing paid native application (system, subject, application). The affected property must already be expressed by a material input or its authored property slot. On successful manufacture, the actual primary processed property approaches an authored absolute target by realised quality; it cannot increase past that target by repeated treatment, and the residue remains untreated. The existing native capability, payment, action receipt, material conservation, and creation provenance laws apply unchanged. No universal transformation catalogue, arbitrary new property or free native activation. Treatment targets and compatibility of the physical effect with the native application are GM-authored law, not player-supplied outcomes. Corrected the opening-world provisioning regression fixture: outbound travel opens a finite notice and return at the deadline expires it while ordinary civic service remains available. Focused goods, opening world, and outstanding related regression checks requested.

## Pre-G: measured frontier materials in ordinary Creation

Natural frontier generation optionally establishes measured mineral pieces with deterministic, persistent grams-per-piece (`measuredMinerals: true`); each stratum has its own mass profile, existing discovery and appraisal, and actual finite stock. These lots are usable in measured flexible processing, without changing legacy unmeasured frontiers. Corrected secondary seam survey authoring to include its required regional discovery fact. Extended the existing native treatment trajectory through ordinary material sale, design-based repurchase, and property-constrained weapon manufacturing, without another native activation. Provisional generated mass ranges are not universal canon. Focused existing goods and rift tests cover the connected path; no new owner or migration.

### G01: trusted local HTTP gameplay transport

The existing gateway is also callable through a loopback-only HTTP host (Node.js 22+, Linux). With an existing save directory and campaign, set `ELYNDRA_HOST_TOKEN` to a private random token of at least 32 characters; optionally configure a separate `ELYNDRA_GM_TOKEN` for explicit world authoring. Run `node gameplay-host.mjs <save-directory> <campaign-id> <actor-id> <player-principal> 8787`. The server binds 127.0.0.1 only. No default credentials, automatic save creation, or alternate persistence.

Use `GET /scene` with `Authorization: Bearer <player-token>` for one coherent actor-scoped revision, location, known facts, dialogue, status and feasible local actions. Use `POST /command` with JSON and the same authorization for existing `gameplay-*` inspection, turn, say and reconcile envelopes (nested actions must carry the original campaign and actor IDs). The host fills the configured top-level campaign and actor when omitted. The GM credential supports the existing gm-register/reveal/populate/expand commands, world-first creation and the same `gameplay-native-applications` inspection as the CLI. Never pass the GM credential to the player. The trusted narrator interprets freeform input, asks only for material ambiguity, performs no write for purely narrative exchanges, and sends a mechanical action only when warranted. Retain exact request IDs/envelopes on uncertain acknowledgement; inspect/reconcile before any retry. No automatic retry or speculative result. For external access use a separately configured authenticated TLS transport/connector; this loopback service is not a deployed or connected ChatGPT app and must not be exposed directly to the internet.


#### Interactive GM pages on the local host

Open `/origin` on the loopback host after world filling, using the username `gm` and the existing GM token as password. Only the GM should operate this browser. These pages also accept the existing GM bearer header. Browser credentials for these pages have no access to `/command`. Keep the ordinary player view on `/scene`.

**The Thread of Origin** keeps five sections in the browser until **Seal my origin**. The form uses the actual settlement, household, career and training choices available in the draft. Aspirations and contextual requests enter the personal history as requests. They confer no mechanical benefits. The GM can use the same submission through the CLI or `POST /command`. Supply a name, age, location or region, and a background or family. Use `"random"` for individually delegated choices. Use `{"creation":{"randomize":true}}` as the entire `creationOptions` only for explicit full delegation. An incompatible submission leaves the draft intact.

Review all five sections before sealing. If a choice conflicts with an earlier selection, the form keeps it visible for correction. A selected lesson constrains a delegated hometown and discipline. An employer’s lesson still requires compatible work and membership.

The review links back to each section. Choosing an ancestral branch displays its age range and physical traits even when primary ancestry is delegated. The browser keeps earlier selections when editing.

After publication the GM browser opens `/origin/record`. It reads the saved character’s personal record, local clock and known aspiration without advancing time or exposing private GM requests. If a submission is unconfirmed, check that record before submitting again. Known appearance, natural abilities and disclosed family relationships belong to this record. The Estate tab draws on the character’s existing treasury permissions. Public settlement reports remain available through `domain`. The GM provides the narrative opening under NC-01.

**Archive of Attainment** is available at `/archive`. The preview follows the nine native rank catalogues and has no campaign connection. Character records only draw the insignia of a disclosed attainment. The ordinary HTML scene remains script-free.

To inspect the three layouts locally with Google Chrome installed, run `ELYNDRA_PAGE_PREVIEW=/tmp/elyndra-preview node --test --test-name-pattern="origin, personal record and archive" gameplay-host.test.mjs`. This renders fictional fixtures at 360 and 880 CSS pixels in `chronicle.png` without a GM token, server or campaign. For a pull request, include `[page preview]` with the focused host test to make the layout available for one day in the existing test run.

#### Timing, disclosure and house custom

- `worldTurns: 0` suppresses optional background turns. Earlier combat reactions still resolve. A wait, including a repeated or mixed routine, stops before it crosses a pending assault. A short interactive pause can hand control to a due opponent. A rejected interval spends no time.
- Contextual and authored greetings, interpreter choices, invitations and companion records follow the viewer's disclosed identity. A public opportunity alone never teaches a true name.
- Local charters distinguish titled members, untitled relatives and people who have relinquished a title. The house record shows disclosed custom. `relinquish-title` is an explicit action at the relevant house or court. An incumbent must first resolve any conflicting office. Family descent and existing personal capabilities survive the change.
- Direct `arcaneCast` accepts `field: true`. Direct `runicCast` accepts `network: true` or the supported `array` and `authority` selections. Existing native rules still decide eligibility, exact charges and expiry. Use `gameplay-native-applications` for practical uses and `gameplay-composition` for a specific combat preview.

### G02: contextual field records

The existing scene/record requests accept optional `records`, `hidden` and `scene` (ordinary, dialogue, aftermath, combat, exploration, workshop, administration). These are read-only presentation choices made by the trusted GM from the player's natural request; they never advance the clock or change campaign state. Records remain available even when hidden, and the engine's existing knowledge and noble-role gates apply. Newly exposed records include Martial applied mastery, Arcane principles and Runic practice; confirmed native learning and professional skill degree changes appear in action windows. The HTML renderer is an optional local visual fallback, not a substitute for native chat controls or an approved stage-art gallery. Send `Accept: text/html` on a player scene, record, action or reconciliation request to render the same authorised projection as an escaped, responsive LC-01 field record; JSON remains the default. The optional `X-Elyndra-After-Receipt` header suppresses already presented action receipts (the client tracks the last presented receipt revision, not a new campaign ledger). Rendering never resolves actions itself. No external deployment or ChatGPT connection is implied.


### G03: ordinary commercial development

Actual personal buy/sell offers may optionally define `tradeStudy: {profession,skill,challenge}`. A completed transaction practices an already learned skill through the existing experience-and-capability owner; an untrained trader can still buy or sell without automatic skill acquisition. A blocked or replayed transaction cannot grant additional learning. No additional wages, CP, reputation, qualifications, rolls or currency are created by commercial practice. The canonical regional exchanges use provisional accounting challenges of 30 for purchase and 40 for sale. New worlds receive the authored offers; existing campaigns are not migrated. The ordinary livelihood trajectory exercises public knowledge, membership, apprenticeship, examination, paid work, genuine trade, independent conversation and persistent receipts with opening resources.


G03 ordinary alchemy: the existing field-alchemy apprenticeship and credential unlock the new `brew-measured-moonleaf` component-derived formulation. The supply exchange offers finite Moonleaf, solvent and reusable tools. The `medicineSupply` selector supports a personal sale as well as purchase of a real qualifying dose, not a template. A GM may author a credentialed non-portable patient treatment with `healthCare.study:{skill,challenge}` and a real medicinal stock requirement. Successful consented treatment of another patient develops that learned skill through the existing mastery law; no extra action or automatic credentials. Existing medicine and consent rules remain in force.


G03 administration: the existing institutions inspector now includes `militaryOptions` for executable personal command orders and `judicialOptions` for executable known court procedures. Options are derived from the same action planner, not grants of authority or a list of foreign plans. The administration scene includes politics and judicial records; treasury records include only institutional balances for which the actor holds treasury permission. Military dispatch and judicial procedure windows display confirmed receipt fields. Use the original selected target, intent and inputs through the gameplay transaction.

### World-first campaign opening (GM)
A new campaign can now be prepared and filled before character selection. Use `gameplay-world-prepare` with the campaign ID and optional `worldOptions` (seed, worldRegion, detailedWildlife, beastHeritages, physicalEndurance). This establishes the existing generated geography, ecology, institutions, regional societies and NPCs, with the fixture player slot reserved only for existing neutral target references. The draft is not a playable campaign. `gameplay-world-view` exposes the GM context, using the ordinary selection interface. Submit ordinary revision-scoped `gm-register` envelopes in `gameplay-world-fill.registration`; these can include campaign-specific historical cultivators, families, political organisations, treasury endowments, sites, historical biographies and shared native interactions. Do not use this stage to assign the player identity or reveal private knowledge. Repeat the ordinary fill registration as needed for the campaign's setting; no dedicated world-content catalogue or new native owner. Once the GM has established the world, `gameplay-world-finalize` with expectedRevision and creationOptions selects the player's actual identity and ordinary opening history in that exact draft, then atomically publishes the new playable campaign. Existing campaigns are not overwritten or regenerated. Established lineages constrain character selection rather than being regenerated: compatible ancestry and age are derived from the selected registered parents, including mixed descent. Character-specific family connections and training remain part of character creation; existing neighbours are retained. A new committed world-authoring operation sets `filled`. Inspection, replay and disclosure alone do not. The GM remains responsible for the substance of the world. The in-memory constructors support engineering fixtures. Both publishing commands require this staged opening. A draft uses the same existing world state and ordinary registration receipts, stored separately from playable campaigns until finalization; no second mechanical engine. Explicit historical attainment is validated by the existing native owners during authoring, not acquired through simulated lifetime progression.

The GM world view provides regional locations, actual institutional memberships/treasuries, abstract civilian population records and the IDs of enrolled practitioners by discipline and location. Selected people show their actual native attainment under its own law, proofs, proven spells where applicable, private potential and inheritance, and current personal funds. This is private GM information, not an in-world public ranking. During the draft, ordinary `gm-reveal`, `gm-populate` and `gm-expand` envelopes are also accepted through the world-fill command, subject to their existing rules and the reserved-player restriction. No action or world time passes.

Staged character generation accepts an actual `location` (or a kingdom/region), `creation.house` or `creation.familyId` with optional existing parent IDs, and an established local ordinary `priorInstitution` with its actual profession and skill. `gameplay-world-view.characterOptions` enumerates the existing inhabited locations, local work and compatible family candidates. Parent chronology and native racial descent are derived from the registered parents; historical family attachment does not regenerate siblings, confer office or change existing succession. Local knowledge is limited to public notices and the character's own history. The old constructor remains unchanged. Staged randomization samples established locations and locally supported ancestry and ordinary jobs; historical native training can use registered local curricula as described below. GM-expanded settlements are eligible home locations in their recorded region and provide their established settlement notice, rather than inventing an unrelated regional identity.

**Direct historical character authoring (5 December correction).** After the player's CC-01 creation choices or explicit delegation, the GM may establish their past directly in `gameplay-world-finalize.creationOptions.creation.historicalAttainment`. Use the chosen discipline's existing historical native form and a coherent biography. For example, an explicitly agreed awakened Martial practitioner could use:

```json
{
  "playerName": "Example traveller",
  "region": "dravaryn",
  "playerAge": 30,
  "creation": {
    "origin": "commoner",
    "race": "human",
    "family": "none",
    "discipline": "martial",
    "possessions": "none",
    "historicalAttainment": {
      "biography": "Completed bodily conditioning and awakened vital energy during earlier service; retained savings from that work.",
      "native": { "martial": { "realm": 6, "vital": 10 } },
      "coins": 34,
      "stock": { "highmere-grain": 3 }
    }
  }
}
```

This is an example of the request shape, not a default character or entitlement. Native choices must match the selected discipline, registered law and actual prerequisites; available compact forms include Martial realm, Arcane circle with learnedSpells, Soul stage, Runic order with learnedPatterns, Dimensional attainment with known anchors, Genesis stage, Covenant grade and Mysticism consecration. Higher external constructs, living pacts and permissions remain subject to their own owners; selecting a historical rank does not create current consent. A mortal opening cannot select Godhood through this field. For an ordinary character, omit native and specify historical coins and/or stock alone. Stock must name existing ordinary registered items; it replaces, rather than stacks with, the predefined provisions option. Optional mana applies to Arcane only. Optional knownFacts are existing narrative facts genuinely known from that character's past, not resolved-only discoveries or hidden information selected for convenience. The biography and personal facts become established initial records, without fabricated past receipts, elapsed practice or market transactions. The staged finalization path alone supports this explicit option; a live gm-register cannot overwrite the player. Do not submit nativeTraining or a non-none nativeHistory together with direct historicalAttainment.

**Optional simulated training.** Staged character options also include actual local personal native training targets. Choose `creation.nativeHistory` (introductory or experienced) to use feasible registered local exercises, or specify `creation.nativeTraining` as an ordered list of up to twelve local target IDs (three for introductory). An optional `creation.nativeLaw` selects a matching established local law; otherwise the explicit sequence identifies its law or the foundation law applies. Canonical introductory curricula remain available. All committed exercises use the ordinary resolver, actual costs, elapsed time and biographical receipts, stopping on failed or unavailable steps. Shared pact, divine approval, artifact construction and other third-party historical proofs are not granted through this personal path. This is an optional bounded opening prelude, not a prerequisite for established characters or an automatic life-to-apex simulation. Prefer direct historical authoring for established people; resolve their subsequent actions through ordinary gameplay.

For an optional canonical Arcane history, public lessons stop on actual eligibility, failure or exhaustion of the local course. Tuition and travel still apply. The Elaris Genesis history may buy a serving of nutrient fruit at the listed price when the character lacks one. Soul and Covenant practitioners prepare their own reserves before study. Runic practitioners attempt a pattern only through normal eligibility checks. These choices do not alter explicit training sequences or existing characters.

In fresh high-difficulty worlds, Arcane practice includes 30,000 units for each distinct pair of components within the spell. A two-component formula has one pair, a three-component formula has three. The ordinary practice total includes that work. Learning a principle once still carries over between spells. Earlier laws keep their recorded costs.

In new high-difficulty Martial laws, proving flesh, tendon, bone, marrow and organ control requires 100%, 100%, 85%, 70% and 55% of each tissue’s full conditioning. Practice pauses at a proof opportunity and keeps the entire paid session. Vital Awakening still requires five proofs and full conditioning in every tissue. Independent practitioners return to unfinished tissues. A mentor can only teach conditioning they have earned.

In new high-difficulty Soul laws, resonance requires 17,280 units for transformation III and 43,200 in total for IV. Refinement requires cumulative totals of 34,560, 80,640, 144,000 and 230,400 for V through VIII. Each step retains earlier study. The anatomy, native costs and transformation proof still apply. Existing campaigns use the requirements in their stored laws.

A spatial practitioner who has proved Weaving under the steep law can invest twice the resonance and strain in an attack or counter. Intact junctions provide limited passive magical resistance. The stronger of lattice and boundary protection applies, so building a boundary cannot double-count the same defence. An attacker sees their own prepared delivery. Opposing counter strength stays private until contact.

For repeatable combat, the reported number of uses is an upper bound. Each action has to finish while every required effect is active. A 32-second Release allows three committed five-second casts with five seconds of recovery between casts. With no intervening recovery, six five-second actions fit. A 14-second Soul Domain allows four quick attacks or one committed attack under those tempos. Spending time on recovery can restore funding while leaving fewer openings. A forecast spends nothing and cannot guarantee a hit, renewal or another actor’s cooperation.

**Ancient divine attainment.** For a new independently authored deity, `historicalAttainment.native.godhood.rank` uses the full current Divine Firmament ladder. Ranks 3 and 9 require newly registered recognised `domain` and `satellite` with independent custodians. Higher ranks reference actual newly registered native targets using `authorityMission` (6), `oppositionMission` (8), `personalLawMission` (12), `restorationMission` (14), `reciprocityMission` (15), and `sovereigntyMission` (16); the native validators verify all required domains, participants, sources and prerequisites together. Optional `reservoir`, `network`, `continuity` and `deu` are bounded personal reserves. No active manifestation, grant, accord, faith, DP or live receipt is fabricated. Existing actors cannot be upgraded by this authoring. Direct historical mortal character attainment can use an explicitly chosen registered native law without a local teaching target; a coherent biography explains the earlier practice. Actual simulated opening lessons still require local access.

**Independent authored worlds.** Set `worldOptions.foundation: "authored"` in `gameplay-world-prepare` to start with the current shared native laws and a reserved, uninitialized player slot, without installing continental geography, people, institutions, history or divine inhabitants. The ordinary world-fill commands establish the world, including its common/local calendars, populations, professions and local opportunities, before finalization. The initial draft has no calendar until one is authored; its summary reports null era/year. Choose actual registered opening locations and locally available history, not canonical examples. The established continental foundation remains the default for existing workflows. No existing campaign is converted.

The existing loopback authenticated gameplay host also accepts the four world-first commands via its GM credential at POST /command, with the configured campaign scope and no actor selection. The player credential cannot prepare, inspect, fill or finalize a draft and ordinary gameplay is unavailable until the campaign is published. Drafts use the existing local gateway and persistence across host restarts; no new service or external deployment. For an uncertain preparation/fill/finalization response inspect the current draft or published campaign before issuing another command; never repeat training under a different request ID to obtain a better outcome.

Contextual creature jurisdiction: explicit `peaceful:false` territorial policies use ordinary registered creature/native attacks, without an Auroral Dragon identity or duplicated recovery clock. Guarded surveys may coexist with defensive policy; institutional treaties never substitute for a visitor's personal safe conduct. Existing implicit dragon breath policies retain their original validator and receipt format.

### Supernatural constitutions and bloodlines

The current grouped laws for the eight personal systems recognise 45 Heavenly, 43 Divine and 57 Supreme inheritances. The private lineage read provides each named ability, individual condition and present potency. The normal progression report offers the bearer's usable invocations through the corresponding cultivation intent. Resolve the reported target once. A registered initiation and a generated initiation both check the personal condition. Existing expressions remain valid. Resting or following a peaceful routine does not automatically spend a tactical invocation.

All 457 personal inheritances in the current grouped laws grow with the bearer. Each amount below is a percentage. R counts current native attainments, using the Martial realm, Arcane circle, Runic order or the number of native proofs. E counts earned evolutions. No entry creates an evolution or substitutes for native evidence.

| Grade | Dormant preparation | Expressed preparation | Expressed personal output |
|---|---|---|---|
| Common | 1 + 0.2R | 2 + 0.4R | 1 + 0.1R |
| Uncommon | 2 + 0.3R | 4 + 0.6R | 2 + 0.2R |
| Rare | 4 + 0.5R | 8 + R | 3 + 0.4R |
| Exceptional | 6 + 0.7R | 12 + 1.3R | 4 + 0.6R |
| Legendary | 8 + 0.9R | 16 + 1.6R + 4E | 6 + 0.8R + 2E |
| Heavenly | 10 + R | 20 + 2R + 6E | 8 + R + 3E |
| Divine | 18 + R | 32 + 3R + 8E | 12 + R + 4E |
| Supreme | 25 + R | 46 + 4R + 10E | 16 + 2R + 5E |

The expressed rate replaces the dormant one. Training rounds the additional work up and combat rounds additional output down, using integer tenths of a percentage point. At every sixth attainment, qualifying Rare and higher family effects also gain one unit of response strength before their own conversion and caps. For instance, an expressed Rare affinity can transfer 9%, 12% and 15% of compatible spell practice at circles 5, 6 and 12. A proven spell and a shared essence remain necessary.

Use the strongest applicable rate within the path. Training is capped at remaining work. Output applies before sharing and restraint, excluding borrowed sources and mixed-maker arrays. Powers also use their own state, including learned patterns, open anatomy, finite contacts or live reserves.

These values are derived at use. Old saves need no rewrite. Invocation takes its ordinary cost on a failed check. Sacrifices that fuel an effect only on success are previewed as part of its expenditure. No operation awards a proof through a percentage bonus. Godhood remains separate.
