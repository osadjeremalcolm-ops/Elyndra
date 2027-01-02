# Fast turns and books

Use this with [OPT-B](OPT-B.md) and the [chat workflow](README.md#chat-turn-workflow) for any campaign. Keep the full scene, the independent world, the actual costs and the confirmed interactive panels. Spend the reply on the conversation and its consequences.

## One scene, one turn

[Quiet practice](LIVING-PROGRESSION.md#private-operation) can accompany existing timed tasks. A standing intention alone needs no new task. For a named drill check the private background alternative before creating another roll. A repeated description creates neither a fresh obstacle nor a reason to advance the clock.

For one instruction covering several related exchanges, submit **one** request to `node gm-turn.mjs SAVE.json CAMPAIGN turn NEW_DIRECTORY`. Read the committed prefix, resolve any new choice separately, and publish the one confirmed candidate through the existing version check. Use the same path for existing and new characters. A short action can still use `commands`.

Supply `batch.scene` in place of the ordinary command list. Each section accepts `commands` and optional `accounts` in that order. Supply at most 16 sections, 16 commands and eight accounts per section, and 96 expanded steps overall. An inline task uses two steps. An account uses one registration plus one reveal per witness. Keep all IDs distinct in the scene. Prepare compatible steps together. The runtime checks the complete structure, earlier dependencies, task terms and request collisions before settlement. It still checks the current world at every action. Keep a new book and any dependent excerpts in the same section.

If the same terms recur, define them once in `batch.taskTemplates`. Each name holds a partial ordinary task command. Reference it from a scene command using `use` and give distinct `requestId`, `targetId` and `registrationId` every time. Put each varying task term directly on the reference. Supply dependencies through `after` on each reference. Never repeat a field already set in the template. Leave `dc`, time or effort out of the shared terms whenever context varies. A template for a contest includes the opposing actor only for exchanges where that opponent is willing and available. Never assume a future reaction.

For example, the following fragment supplies only the repeated observation terms and the two distinct readings. Insert the actual exchanges between them. The full plan still needs the same campaign, actor, rules, revision, accounts and world budget.

```json
{"taskTemplates":{"watch":{"principal":"player","onMiss":"continue","task":{"location":"yard","check":{"skill":"observation","effort":"none"}}}},
 "scene":[
  {"commands":[{"use":"watch","requestId":"look1","targetId":"see1","registrationId":"add1","description":"Read the front foot","seconds":5,"dc":15}]},
  {"commands":[{"use":"watch","requestId":"look2","targetId":"see2","registrationId":"add2","description":"Catch the feint behind the post","seconds":4,"dc":18}]}
 ]}
```

The engine expands at most 16 named templates before preflight and again for exact readback. Each use still registers and resolves independently. Give success facts and new fact definitions at the point of use. Templates cannot supply a result, a replacement authority, or an implicit loop. Ordinary `commands` remain available alongside them.

For example a spectator has agreed to watch two pilots practise. Both pilots choose their own move. The first section records an observation and the second records their contest. Use actual local actor IDs, terms and available time. Duplicate the pattern with fresh IDs only for further exchanges already in scope.

```json
{"batch":{"campaignId":"river","actorId":"a","expectedRevision":0,"rulesVersion":"b02b","scene":[
 {"commands":[{"principal":"player","requestId":"look","targetId":"see","onMiss":"continue","task":{"registrationId":"add-see","description":"Watch the opening step from the rail","location":"yard","seconds":5,"check":{"skill":"observation","effort":"none"},"dc":15}}],
  "accounts":[{"requestId":"note","outcomeOf":"look","entityId":"yard","factId":"fact-note","text":{"success":"I marked the supporting foot before the crossing.","failure":"I only saw the landing."},"witnesses":{"a":"remember-mark"}}]},
 {"commands":[{"principal":"gm","actorId":"b","requestId":"cross","targetId":"race","after":[],"onMiss":"score","task":{"registrationId":"add-race","description":"Race to touch the chalk line after the opening step","location":"yard","seconds":8,"check":{"skill":"footwork","effort":"light","opponent":{"actorId":"c","skill":"balance","effort":"light"}}}}],
  "accounts":[{"requestId":"result","outcomeOf":"cross","entityId":"yard","factId":"fact-race","text":{"win":"The pilot crossed first.","loss":"The deckhand crossed first.","tie":"Both crossed together."},"witnesses":{"a":"watched","b":"ran","c":"competed"}}]}
]},"presentation":{"receipt":{"panel":"receipt"}}}
```

- Record each observer’s judgement before the outcome. Use a separate observation if someone else really attempts one, with their own viewpoint and actual effort. A GM-directed physical drill requires genuine movement or exertion. Keep an untested opinion as an opinion. Keep any private method or unshared answer in its own audience. A timed method occupies a real interval once.
- Default to a stop on failure. Use `onMiss: "continue"` only for an eligible incidental check. A later independent action must explicitly say `after: []`. Use `after: ["look"]` for a step requiring that success. The same dependencies span sections. Never preselect an NPC reply that depends on a still unknown outcome.
- Only use `onMiss: "score"` on a harmless opposed practice check between two present, independently willing NPCs. Use `win`, `loss` and `tie` for that account from the initiating actor’s perspective. It cannot carry a real fight, hazardous action, player resistance, payment, resource gate or technique past a stop. Regular `success` and `failure` accounts still work for an ordinary check. Keep each account truthful for every result it covers.
- Use `onLimit: "continue"` only for an ordinary single successful routine reaching its exact planned duration under `options.maxSeconds`. Preserve world turns and use the normal living-world budget. A partial interval, autonomous interruption, loss of capacity, unexpected movement, injury or new choice ends the sequence. Never disable the scheduler to save time.
- Read `reading.outcome` and `reading.band` only as private GM evidence. The engine selects the actual winning account and keeps exact receipts for all sides. The preview comes only from committed player windows. Each disclosure works independently. No action is issued to open or retrieve one.
- The locked turn reuses only immutable history and definition rows, detaches changing records and validates the result. A scheduled NPC still chooses its action under both sets of circumstances where required. The source and campaign format stay unchanged. On uncertain publication, use the saved `request.json` with `reconcile` against the authoritative snapshot. Never rerun a partial scene or reconstruct it from the prose.

## People in the scene

Keep the individual voices, independent priorities and peer relationships from `privateGM.portrayal` in view. For a changed speaker, audience or tone, use `selection.interaction` or the small [cast lookup](NPC-PORTRAYAL.md#a-quick-change-in-the-conversation). Use [witnessed reactions](NPC-PORTRAYAL.md#when-something-carries-forward) only when a response matters later. Ordinary banter needs no extra read or write.

## Fetch the missing context together

On entry, subject change or material change, use the normal private brief with the relevant cast, exchange, topics, optional `selection.lookup` and task guide. Keep the current verified save and runtime available. Reuse what the exchange already established. For a narrower question within that exchange, retrieve evidence, the known portion of a book and task terms together as needed.

```sh
node gm-turn.mjs SAVE.json CAMPAIGN focus <<'JSON'
{"actorId":"a","lookup":{"queries":["tide","knot"],"ids":["fact-grant"],"limit":5},"book":{"id":"river","part":2}}
JSON
```

The result is private. Supply `lookup.speakerId` for a particular speaker. Scope `book.actorId` separately for a present NPC. Omit `part` for the known contents. For task guidance, include `guide` with the proposed `commands`. Omit unneeded fields. Use up to eight queries in a lookup. Empty results do not establish permission or knowledge. Check the original account if a consequential detail remains uncertain. Ordinary dialogue alone needs no transaction.

## Books in the world

Use the existing edition first. Leave full texts, older notes, physical holdings and known passages intact. For a new work store short, ordered section summaries, the real number of leaves, the status of each claim and relevant evidence. Distinguish received teaching, conclusions, examples and uncertainty. Group related pages. Split at meaningful boundaries such as a secret, a disputed claim or a likely interruption. Never write out a book simply to resolve its creation or study. Provide a whole text when explicitly requested.

These are command entries in a normal GM turn. Use fresh request IDs and the real actor, facts and location. The second entry assumes an independently willing reader, the writer's permission to share that section here and sufficient time.

```json
[
  {"requestId":"write","principal":"player","book":{"op":"write","id":"river","name":"Two banks","location":"yard","credits":[{"name":"The pilot","permission":"fact-grant"}],"sections":[{"title":"Tides","leaves":10,"summary":"An outgoing tide uncovered the stone."},{"title":"Knots","leaves":6,"summary":"The pilot loosened the knot.","kind":"observation","buildsOn":[1]}]}},
  {"requestId":"read","principal":"gm","actorId":"b","book":{"op":"read","id":"river","location":"yard","sharedBy":"a","parts":[2]}}
]
```

- `write` composes loose working sheets. Include `sources` as known fact IDs for earlier material and `credits` for permitted attributions. The engine checks references. The GM checks what the person actually allowed and whether a claim is justified. Use `claim` of `belief` or `rumour` where applicable. Preserve private research separately. Keep 1–32 sections per work, with summaries up to 800 characters each.
- `shelf` registers an existing publicly available reading-room work. Use the same name, id, location and sections with GM principal and no actor override, credits, sources or writing interval. Registration grants no knowledge. Use `read` at that location without `sharedBy`. Private drafts need the present author and explicit sharing. Omit `parts` only for a complete read.
- Allow 300 seconds per leaf for writing and 60 for reading as minima. Increase `seconds` for the circumstances. Budget around events and deadlines. When only part fits, resolve just that work, using distinct IDs for later instalments. Do not pre-award the rest. A loose draft gives no tradeable copy. Use the author's full contents view with `design:true` for the ordinary manuscript creation quote. Pay for a physical copy separately, including the actual writing supplies. For owned editions use native study and item actions. Resolve earned discoveries, mastery and techniques through their own rules.
- To establish exact words when needed, inspect the known section first. Reuse earlier wording. For a new line use a GM command with `"book":{"op":"quote","id":"river","part":2,"key":"last","words":"Leave one turn loose."}` for someone who knows that section. This fixes wording for subsequent recall. Other witnesses need their own legitimate disclosure. Avoid recording the same line twice.
- A genuinely incidental, independent exercise during work can use `background` with a description, solo check with effort `none`, contextual DC and applicable method, knowledge and facts. Charge the shared time once. Preserve the actual roll. If failure could affect the work, use separate ordinary actions. Only use `after:[]` for a later action independent of an incidental miss. Never bypass a real stop.

## Finish one turn

Use the normal `turn` command with a fresh directory, one batch and the required witness accounts. Review the committed prefix, including each book receipt, costs and stops. Keep the private first line and result files private. Publish once. Show the confirmed preview unchanged, including illustrations, tabs and expandable breakdowns. Keep prose outside it.

For a Library save prefer a single local invocation, `python3 library-turn.py stage ABS_SOURCE ABS_NEW_DIRECTORY`, **instead of** running the normal turn separately. Pipe one JSON object with `metadata` (the fresh single file record) and `request` (the usual batch and presentation envelope). The helper checks the source identity and version before calling the engine. It returns a private first line with `report` and `replacement`, followed by the unchanged preview. Check the report, including stops, before using any replacement. A null replacement means there is nothing to publish. For an accepted prefix use its returned arguments for the single authorised conditional replacement, then continue at step 2. Keep the new directory and exact request for reconciliation if anything is uncertain. The helper itself makes no network calls.

If the turn was already staged through the CLI or a warm session, start at step 1. Never stage it again.

1. Pipe the fresh single Library metadata record to `python3 library-turn.py prepare ABS_SOURCE ABS_STAGE`. Review the returned arguments for the one authorised, version-checked replacement of the same file.
2. Verify the successful replacement receipt and obtain a separate verified delivery of the current version. Pipe that receipt to `python3 library-turn.py confirm ABS_SOURCE ABS_STAGE ABS_DELIVERY`. It checks identity, version and exact bytes and applies the returned attributes to the staged upload. Use the returned path for the next turn. Where attributes are unavailable, follow the normal verified delivery workflow.
3. On conflict or uncertainty stop and reconcile the original request against the authoritative save. Never replay the consequence.

The optional `session` accepts one JSON message per line with mode, request and, for a turn, directory. It can reuse the checked result when the verified source at the same path exactly matches the staged bytes. Start a new session for a new path. Never use a pending candidate as the live source.
