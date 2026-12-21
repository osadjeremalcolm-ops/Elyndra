// A private, short-lived view for one synchronous validation. Preserve key order
// and target identity (several laws compare targets by reference). No index is
// attached to the campaign, shared with a subsequent check or copied into
// derived states. Standalone validators still read the supplied registry.
const lists=Symbol('validation targets');

export function validationView(state){
 const entries=Object.entries(state.targets);
 const descriptors=Object.getOwnPropertyDescriptors(state);
 descriptors[lists]={value:{entries,values:entries.map(([,target])=>target)}};
 return Object.create(Object.getPrototypeOf(state),descriptors);
}

export const targetEntries=s=>s[lists]?.entries??Object.entries(s.targets);
export const targetValues=s=>s[lists]?.values??Object.values(s.targets);
