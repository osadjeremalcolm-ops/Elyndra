# OPT-B · Ordinary play across campaigns

For several independent passes, use [One scene, one turn](FAST-TURNS.md#one-scene-one-turn). The 16-step bound below applies to legacy batches. Scene sections share a 96-step limit and retain the ordinary authoring, action, interruption and publication rules. The only exception for opposed misses is an explicitly scored, harmless NPC practice contest in a scene.

Use the live campaign and its matching runtime. The same interface serves a new world and an existing save. It adds no save fields. Keep the current narrative, agency, timing, knowledge and panel standards in force.

## 1 · Prepare ordinary work in one request

The compact commands below expand to ordinary registrations and attempts. Use stable, unique request and target IDs. Supply the current campaign ID, rules version, revision and controller. The example uses a small fixture. The GM has already established an easy walk, permission to practise together and a pilot who has chosen to try a separate exercise. The wind makes the first exercise difficult. An unsuccessful observation cannot stop the walk.

```json
{
  "batch": {
    "campaignId": "alpha", "rulesVersion": "b02b", "expectedRevision": 0, "actorId": "a",
    "commands": [
      {
        "principal": "player", "requestId": "listen", "targetId": "wind",
        "task": {
          "registrationId": "add-wind", "location": "yard",
          "description": "Walk along the pier and try to isolate one footfall over the wind.",
          "seconds": 120, "physical": {"requires": ["walk"]},
          "check": {"skill": "observation", "effort": "light", "partner": {"actorId": "b", "effort": "light"}},
          "dc": 18
        },
        "onMiss": "continue"
      },
      {
        "principal": "gm", "actorId": "b", "requestId": "step", "targetId": "rope",
        "task": {
          "registrationId": "add-rope", "location": "yard",
          "description": "The pilot tries to walk the painted line without a wobble.",
          "seconds": 30, "check": {"skill": "balance", "effort": "light"}, "dc": 12
        },
        "after": [], "onMiss": "continue"
      }
    ],
    "accounts": [
      {
        "requestId": "remember-step", "factId": "fact-step", "entityId": "yard",
        "outcomeOf": "step",
        "text": {"success": "The pilot kept to the painted line.", "failure": "The pilot wobbled on the painted line."},
        "witnesses": {"a": "saw-step", "b": "took-step"}
      }
    ]
  },
  "presentation": {
    "sceneAfter": "remember-step",
    "scene": {"place": "The old pier", "seal": "travel", "event": "At the landing"}
  }
}
```

For Library play [stage the envelope with fresh metadata](FAST-TURNS.md#finish-one-turn) in one local call and verify the single replacement. For an ordinary local file run `node gm-turn.mjs SAVE.json CAMPAIGN turn NEW_DIRECTORY` with this envelope on stdin. A bare batch and the original single `attempt` still work. Limit the expanded batch to 16 steps. Each inline task costs two steps. A registration or reveal costs one. The GM chooses duration, stakes, difficulty and actor intent. Keep one elapsed interval for simultaneous parts of a task. A real second attempt has its own time.

- For a certain walk or ordinary work use `physical: {"effort":"light","requires":["walk"]}` as appropriate, leaving out `check` and `dc`. A change of engine location uses the real travel command.
- For personal practice supply the actual check, earned insight, known `method` with its move and prior step if required, and any success-only evidence. Techniques, breakthroughs and other native procedures retain their native commands. Never award an invented unlock.
- A present, willing partner can share exertion via `check.partner` or a routine’s `physical.partner`. Use the existing consent process where required. An NPC decision stays separate from the player’s action. Give each only the facts they can know.
- Work can require `requirements` with tools, supplies, credential or facility. Use the normal registered craft, manuscript, trade, payment or creation action for actual production or transfer. Interleave ordinary native commands directly in `commands`. Preserve the world budget, independent activity and any required player decision.

## 2 · Choose dependencies before resolving

The default stops on a miss. Only use `onMiss: "continue"` for an incidental, unopposed check whose loss cannot affect the next independent action. It still spends time and effort and records practice under normal rules. A paid check, material requirement, danger, refusal, opposition, exhaustion, injury, combat, substantive world change, rejection or other normal interruption still stops the sequence. Never use it to cross a decision or authorize another try.

Mark an independent later command with `after: []`. Use `after: ["listen"]` to require that earlier action’s success. More than one prerequisite requires every success. Dependencies point backwards to action IDs. An omitted task leaves no registration, roll or cost. After a continued miss, an unmarked command stops the batch. Read the actual committed prefix and the separate `omitted` list.

## 3 · Record consequences and publish once

Use one `account` or up to eight `accounts` for witnessed narrative facts. Each needs an entity, a unique fact, a registration and one request per named recipient. An unconditional account takes plain text and can use `after`. For a certain arrival despite a missed exercise use `after: []` only when that arrival remains true. An `outcomeOf` account selects just the matching success or failure text from an actual earlier receipt. Leave out a variant to record nothing for that outcome. Witnesses of a conditional event must be present. Co-location alone never establishes awareness. Keep a private observation separate from shared events. Narrative accounts cannot grant insight, consent, items or progression.

Read the private report and the complete result when flagged. Review any stop before narration. Publish the matching candidate to the same live Library item with its verified version exactly once, then confirm the write. Keep the original request for `reconcile` against the latest source after an uncertain write. Omitted requests differ from unconfirmed work. Never retry a roll to recover a preview or acknowledgement. An authorized conditional provider can use `executeGmBatch`. Staging alone leaves the live save unchanged.

## 4 · Preserve the illustrated panels

Keep the report private. Show the complete confirmed preview blocks once, with narration outside them. The renderer removes unused styling and artwork definitions while retaining interactive details, responsive layouts and visible dice. A single eligible completed method uses its own card. Other receipts use the illustrated breakdown. Set `presentation.receipt.panel` to `receipt`, `method` or `renewal` for a particular form. Keep the normal cursor and the engine’s current records. A known change of location can produce its scene directly. For a public place within the same region, anchor the artwork to a successful arrival action or its committed account via `sceneAfter`. A stopped turn suppresses planned arrival artwork.

## 5 · Reuse validated reads

Use `brief` with an optional scene on resumption. Reuse relevant context within the exchange and refresh when the cast, subject or situation changes. The scene comes from the same validated player-visible place and calendar. Full records and inspection remain available.

If the host supports a persistent process, `node gm-turn.mjs SAVE.json CAMPAIGN session` takes one JSON line per request on private stdin. For example, send `{"mode":"brief","request":{"actorId":"a","selection":{"taskGuide":true}}}`. The other modes are `panel`, `turn` with a fresh `directory`, and `reconcile` with the exact bare batch. Read one JSON response per line. Only unchanged source bytes reuse a decoded read. Each turn takes a fresh protected transaction on its staging copy. A pending candidate blocks further play until the verified source matches. After a conflicting write, reconcile and reopen on the confirmed source. The session has no network listener or separate save.

## 6 · Check the GM’s proposed terms

Use `selection.taskGuide: true` for native vocabulary, recent difficulties and effort. Focus it with `{"skill":"observation","partnerIds":["b"],"factIds":["fact-step"]}` or a known method, move and query. Supply the proposed `commands` array there for a private, read-only quote. A real inline turn also runs the preflight. A deferred condition is checked when its turn actually arrives. A quote rolls nothing, reserves nothing and proves no willingness. Compare like circumstances, count each advantage once and keep narrative recollections separate from personally earned insight. The GM still decides whether a check is warranted and which native procedure applies.
