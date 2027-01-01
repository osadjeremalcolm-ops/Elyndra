# People in conversation

On opening a campaign or changing the cast, use the normal private [brief](FAST-TURNS.md). Read `privateGM.portrayal` or the same `play.portrayal` in the full GM context. It covers up to six grounded NPCs. Supply the actual cast with `selection.actorIds` when known. Without that list, the usual recall can suggest people to check. A shared district or a mention in a story proves neither attendance nor hearing.

**Start with the person.** Read [How people stand apart in a scene](NARRATIVE_STANDARD.md#how-people-stand-apart-in-a-scene). Check voice, personal interests, current condition and immediate commitments. Compare the goal with what they are actually doing. A future ambition can matter without becoming the subject of every conversation. For a longer passage use the full GM context and the linked source. Keep private motives and technical information out of the scene until a real disclosure.

**Consider the audience.** The speaker can be another NPC. Check `ties` for directional relationships, past dealings, family and experiences between other people. A link is a reason to look up the record. A shared experience points to an account that both know. Neither determines closeness or how the two feel today. Even close friends can take different sides. A successful greeting alone tells you someone was willing to talk.

**Decide who has a reason to respond.** A person can finish a task, turn to another listener, decline, offer help, ask a sincere question or keep quiet. Check the actual stakes before treating a remark as a joke or a challenge. The engine's `attention`, `delivery` and `review` are private prompts to consider, never lines, speaker orders or decisions. A trait score alone cannot establish a vice, a virtue, an emotion, an attraction or a grudge. Keep agency, witness checks and mechanical resolution with their existing owners.

## A quick change in the conversation

Reuse the current brief during ordinary dialogue. If needed, put `interaction` beside `actorIds` in the brief selection. For just the cast, use the smaller read below with the actual IDs. It does not create a turn.

```sh
node gm-turn.mjs SAVE.json CAMPAIGN focus <<'JSON'
{"actorId":"a","portrayal":{"actorIds":["pilot","porter","clerk"],"interaction":{"speaker":"porter","addressed":["pilot"],"tone":"playful","busy":["clerk"],"onDuty":["pilot"],"public":true,"recent":[{"actor":"porter","kind":"banter"},{"actor":"clerk","kind":"laugh"}]}}}
JSON
```

- Choose the people actually in earshot. The context may name the viewpoint and members of the selected cast. `speaker` defaults to the viewpoint when you give a tone or addressees. Without that information the engine leaves the speaker open.
- Use `tone` when known. Choose ordinary, playful, serious, formal, vulnerable or confrontational. The speaker's tone leaves the listener's reaction open. `busy` and `onDuty` refer to the current situation. Judge authority and scope separately.
- For a quick check of repetition, `recent` accepts up to six observed responses, newest first. Leave out moments already recorded. These reminders last for this read alone. Never force a contrast or make a joke fail just because one succeeded earlier.

## When something carries forward

Most small talk needs no write. For a consequential exchange, keep the existing witnessed narrative account. If the way someone responded matters for a future meeting, an optional `reactions` map can index it in the same account. Use concrete wording in the account itself.

```json
{
  "requestId":"record-harbour-remark",
  "factId":"fact-harbour-remark",
  "entityId":"pier",
  "text":"The pilot asked the porter to leave her family out of his jokes in front of passengers. He apologised and moved on to the tide.",
  "witnesses":{"pilot":"heard-pilot","porter":"heard-porter"},
  "reactions":{"pilot":{"to":"porter","kind":"boundary"},"porter":{"to":"pilot","kind":"repair"}}
}
```

Here both are NPCs. The viewpoint did not hear it. Later the pilot can remember the apology without the player learning what was said. The GM must check whether she accepted it. A witnessed remark about an apology cannot settle a formal apology check.

- Use a reaction only for an NPC responding to a different actual participant. Both must be included among the witnesses to that account. Record a private aside separately. A conditional account cannot preselect a response.
- Pick the closest observable action if useful. Supported kinds are `answer`, `question`, `challenge`, `dismiss`, `silence`, `redirect`, `withdraw`, `support`, `confide`, `boundary`, `interrupt`, `defer`, `repair`, `banter` and `laugh`. Use the prose for nuance. No tag is required.
- The private read follows up to three recent references per NPC within this cast. Check the source, elapsed time, later conduct and any change in circumstances. Repetition prompts a review. It carries no penalty. Never award trust, change consent, settle an offer, imply access or spend time for a tag. Preserve actual relationship changes through normal engine commands.
