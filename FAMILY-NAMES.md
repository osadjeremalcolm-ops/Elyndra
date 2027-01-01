# Family names and introductions

Use this check when creating a character, expanding an earlier report into a living person or supplying a family name later. Reuse the established person when the records identify the same individual. Let family history, local naming practices, migration, adoption and personal circumstances inform your choice.

## Check the proposed name privately

```sh
node gm-turn.mjs SAVE.json CAMPAIGN focus <<'JSON'
{"actorId":"a","nameCheck":{"name":"Mara Rill","location":"yard"}}
JSON
```

The same selection works as `selection.nameCheck` in a brief. Use the existing character's `actorId` **inside** `nameCheck` when filling a gap. The default location is that character's current location, or the viewpoint's. Supply `surname` alone to research a house, or alongside `name` for compound or family-first names.

Inspect the returned people, household IDs, biographies and kinship facts. The most relevant twelve matches come first. `total` includes more distant uses. Inspect the underlying records for unresolved history. Check a prior report before inventing a second character. Results are private GM information. A spelling, a family occupation or a shared teacher alone cannot establish a biological or legal connection. Never give the viewpoint a link or private history learned only through this check.

## Establish a name

- For a new NPC supply their full name in the actor and linked person, or leave it to normal generation where supported. Keep the right surname on a real family member. Register the actual household, parents and relationships with their existing owners.
- For a later introduction put `names` on the actual narrative fact or witnessed account. Map the correct actors to the names stated in the text. Keep the existing display label and identifiers. Reveal the fact to actual witnesses only. A surname does not grant family membership, a technique, inheritance or standing.
- For an unrelated local family prefer another surname. When shared spelling matters, give the person a distinct history. Use `nameDistinctions` on the GM registration to point from that actor to the specific linked biographical fact containing their full name. State why the histories are separate there. The engine checks the link and name. The GM judges the explanation. The biography can remain private. An exact full-name collision still needs a different identifying name.

For example, an account can name a character previously introduced as Mara.

```json
{
  "requestId":"meet-guide",
  "factId":"fact-guide-introduction",
  "entityId":"yard",
  "text":"The guide introduced herself as Mara Vale.",
  "names":{"guide":"Mara Vale"},
  "witnesses":{"a":"heard-guide","guide":"gave-name"}
}
```

For a compound surname use `"names":{"guide":{"name":"Mara de la Vega","surname":"de la Vega"}}`. An introductory fact records only what its audience can know. Separate witnesses or private details into other accounts.

## What the engine checks

Automatic draws consult existing people, registered families, linked biographies, recorded introductions and the rest of the proposed cast. They search the original naming tradition for another available name while preserving the subsequent random stream. Recorded births retain their house surname. Full names are checked across the world and shared surnames receive particular attention locally. Different settlements can independently use the same surname.

GM registration checks proposed names after expanding contextual households. A conflict rejects the registration before it can publish. Use the private lookup to resolve it and respect any previously committed prefix. Existing campaigns retain their history, including established namesakes. Fixed foundation casts and explicit player choices are preserved. The allocator still checks fresh draws in a new world.

Older person descriptions and clear introductions supply evidence even if the actor's label is short. Free prose can be ambiguous. Use the actor map for definitive introductions, especially with several speakers or shared given names. Rumours, manuscripts and incidental mentions do not establish kinship.
