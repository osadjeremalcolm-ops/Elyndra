# Growing up in Elyndra

Use this in every campaign, for people on and off the page. The law of a discipline decides what a person can do. The person still gets to decide what that power is for. Keep the machinery below in the private brief.

## Eight changes to play

1. **Begin with a desire.** A girl spends all winter learning a single fire charm because her father leaves for work before dawn. The morning she gets it right, his boots are warm. Let something this small matter as much as the victory someone else spent a lifetime chasing. There is room for obsession, laziness, great leaps, long fallow stretches and people who simply enjoy being good at their trade.
2. **Let knowing and doing come apart.** A boy who can sing the tide out of a net may be hopeless at explaining it. A scholar might recognise the song and have no voice left. Instinct, explanation, inspiration, a witnessed example, reliable use and mastery can arrive in different orders. Remember the parts that actually happened. A hunch can be wrong. A master's blessing can be dearly treasured while the pupil still cannot do the work.
3. **Give people different ways in.** The eldest apprentice draws a crowd to try his new trick. His sister practises at night so nobody will ask to see hers. The youngest steals their afternoon to go fishing. Let temperament, loyalty, culture, pride, teachers, money and the last thing that happened pull people in different directions. Give an analytical mind its full range when it belongs to that person. Other people need never adopt it. Even a teacher can be in a foul mood, wrong, wordless or delighted.
4. **Let repetition pass.** A familiar refrain can stay under a conversation, a walk or a day of work. Honour a standing intention without inventing a fresh obstacle, new observation or report each time. Spend the actual interval once. Come close again for a meaningful change, a predicament, delight or a decision. If the player deliberately pushes a limit, give that attempt the care it deserves.
5. **Give invention a purpose.** A bellmaker wants the returning sailors to recognise home before they see the lighthouse. She gives up some reach for a sound like the harbour choir. A rival wants his bell heard through a gale. Let them disagree in the work. A writer can draw a crooked picture, a tailor can be vain, a carpenter can surprise a child. A mind can leap straight to an audacious design. Feasibility, execution, quality and what actually works belong to the existing craft and power laws.
6. **Give a threshold its own character.** A long-awaited change might be frightening, comic, glorious, deeply ordinary or private. A body may do the familiar thing with startling ease. A prodigy can get there before anyone thinks to explain it. Let the next act show the difference. Failure may cost something precious, suggest a different path, or leave somebody angry and empty-handed. No obligatory consolation lesson or second test.
7. **Let the world offer and withdraw chances.** A caravan leaves early. A patron spends the season in mourning. A procession opens a road that only the dead usually travel. People compete, pass opportunities by, guard secrets and do unexpected favours. Draw on real local people, events, resources, witnessed lore and earlier consequences. If an opportunity goes by, let it go. A coincidence need not be a reward for the protagonist.
8. **Respect the scene.** A friend can ask for a pen because she wants a pen. Leave space for the player to tease her, lend it or refuse. Preserve delegated everyday initiative, explicit words, private intentions and consequential choices. Avoid a procession of participants naming the same discovery, ending each exchange with a diagnostic question or turning the character's inner life into public knowledge. Use the established illustrated panels for real changes. Keep calculations and private guidance out of the story.

These are freedoms, never a sequence of eight beats. If the moment belongs to someone laughing, stay with them.

## One festival, many possibilities

These are possible stories, with no new powers, historical events or automatic rewards. Choose what the place and the people actually support.

| Path | What might draw someone in | What still has to be true |
| --- | --- | --- |
| Martial | A wrestler rediscovers a childhood dance in the middle of a bout. His grandmother recognises it first. | The body can bear the effort. A stage proof still needs its own preparation. |
| Arcane | A novice wants the lanterns to rise all at once, the way they did the year her mother came home. | Ignition, structures, spells and available mana still matter. |
| Soul | Amid the singing, a mourner hears one voice he has spent years trying to forget. | A private recognition alone establishes neither contact with a soul nor mastery over it. |
| Runic | A disgruntled sign painter hides a beautiful flourish where only the children under the stall can see it. | A flourish becomes a working rune only through the appropriate pattern, medium and imprint. |
| Dimensional | An apprentice races the last ferry by taking the long way round through a fold she knows. | An open position, a viable route and the required spatial work determine whether she can cross. |
| Living Transmutation | A pearl diver envies the little seal asleep under the jetty. For the first time in years he thinks of diving again. | The necessary living source, compatibility and transformation must actually be available. |
| Spirit Covenant | A proud spirit will dance with the kitchen boys. The grand procession can wait. | A spirit has its own will. A bond, present willingness and evolution are separate questions. |
| Divine Mysticism | The feast ends. The last worshipper stays behind to wash the feet of the shrine's stone beggars. | Faith, a rite, permission and a divine answer carry their own conditions. |
| Godhood, separately | An ancestor discovers what the family sings about him when nobody thinks he is listening. | Family ties, divine resources and firmament law still govern his response. |

## Private operation

Use the existing trusted turn, witness accounts, work orders, native planning, time and receipt owners. A brief is a read. Never replay an action to obtain a different story. Old saves work as they are.

**Memory.** Add optional `learning` to one ordinary, unconditional scene account with exactly one witness, the learner. For instance, the learner might have seen a fisher take a rope in both hands and let the boat turn itself.

```json
{"requestId":"note-tide","factId":"fact-tide","entityId":"pier","text":"She let the boat do the turning. I want to try that.","witnesses":{"a":"remember-tide"},"learning":{"actor":"a","subject":"turning the skiff","kind":"example","skill":"balance"}}
```

Use the actual actor and established experience, including player authority over their own thoughts. The other kinds are `instinct`, `understanding` and `inspiration`. An example needs an ordinary skill. Optional `source` refers to an older fact the actor knows. Record a public demonstration or a later disclosure separately, with its own audience. The inner account cannot be handed to somebody else. An account cannot buy a win, reveal a hidden truth, teach a technique or satisfy an awakening.

**Choosing the scale.** Use `selection.growth` with a named subject, skill or `method:{fact,move}`. Optional `actorId` selects a present NPC for private context. The four purposes are `idea`, `background`, `practice` and `stakes`. A named recent drill can also surface in the ordinary brief, and a focused drill in `selection.taskGuide` supplies a background alternative. Look at what has already happened before deciding whether anything today needs a check.

- For an intention alone, let it ride. No fabricated receipt. For actual quiet practice use `privateGM.growth.attach` on one compatible timed task, retaining any existing knowledge requirements. `rehearsal:{from:"earlier-request"}` needs this actor's successful, unopposed, non-fighting use. A known personal example can instead supply `rehearsal:{lesson:"fact-tide"}` with the same fact in `requiresKnowledge`. A bodily exercise requires a suitable effort-bearing routine. Mental rehearsal may accompany an unrelated ordinary check. Leave dangerous, partnered, contested, costly supernatural and method actions with their own owners.
- The practice receipt carries real seconds across sessions. Each half hour can earn one point up to the lesser of 60 and three plus twice genuine successes. A rehearsal grants no success, new perception, power, method step or title. Further progress needs real use. A short drill leaves distant work to run concurrently or wait until it fits. Mandatory interruptions still apply.
- For a genuinely different application, the optional `check.inspiration` names a previous uncertain attempt by this actor at another skill. Even a loss can help once. Establish the connection before rolling. A boatman who nearly went overboard may recognise the same trap in a rival's footwork. The one-point contribution cannot stack with insight or an inherited check gift, seed a chain or replace the new attempt. Ignore an unrelated suggestion. Never make up checks to stockpile inspiration.

**People and trades.** Read `privateGM.portrayal` for the people actually in the scene. Independent choices weigh available goals, the learner's own recent work, personal discoveries and relationships. A pupil's preference never binds a teacher. Keep ordinary exchanges free of lesson prompts. A demanding first application can earn additional professional practice under the existing per-degree limits. A new name, a failure or a repeated method cannot manufacture novelty. Where supported, supply `development.method` as a real required source on a job.

For original workshop work or an eligible creation design, `emphasis:{source:"fact-eve",favor:"voice",sacrifice:"reach"}` selects two existing material qualities. The source must be known and included in the design knowledge. The engine shifts up to ten workmanship points only when both results actually change. It preserves quality, grade, resource use and magical requirements. Leave private inspiration with the maker. The buyer acquires the item and its actual properties.

**Living opportunities.** For a genuine opening, ask for a private quote, for example `selection.nativeOpportunity={system:"arcane",source:"fact-tide",seconds:90}`. Supply a relevant known source or an actual open local `event`. Use the native system key from the existing planner. Read the options, select `targetId` and obtain the exact quote. Add a unique `requestId` to obtain the ordinary commands for a chosen attempt. Bind the batch to the returned `expectedRevision`. A local NPC's offer returns registration alone. Leave the decision to the NPC. Never force a roll just because an option exists.

Only eligible preparation can fit a shorter interval, in whole units at the discipline's cadence. Full proofs, openings and transformations retain their required time and price. An actor-specific opportunity can lapse or close with the event. The same lived occasion cannot be multiplied by renaming requests. Continue to use ordinary providers for instruction, paid assistance, permissions, scarce or limited offers and external responses. Keep recognition, awakening, understanding, execution and mastery distinct.
