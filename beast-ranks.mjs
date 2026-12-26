// Private individual attainments only. No implicit grant for being a
// dangerous species, an existing guardian, a monarch or someone’s companion.
export const beastBand=(s,id)=>s.beastAscents?.[id]?.band??0;
export const beastStages=Object.freeze(['Instinct','Awakened','Elder','Sovereign','Mythic','Primordial','Worldheart','Starborne','Empyrean']);
