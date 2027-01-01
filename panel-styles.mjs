// The static panel templates escape public text. Only inspect the opening
// tags they emitted, including the contents of closed details and hidden
// pages. Never rewrite their markup, or assume a particular viewport/state.
export function panelStyles(sheet,markup){
 const classes=new Set(),kinds=new Set(),tags=new Set(['html','body','main']);
 for(const [,tag,attributes] of markup.matchAll(/<([a-z][\w-]*)([^>]*)>/gi)){
  tags.add(tag);
  const names=/\sclass="([^"]*)"/.exec(attributes);
  if(names)for(const name of names[1].split(/\s+/))classes.add(name);
  const kind=/\sdata-kind="([^"]*)"/.exec(attributes);
  if(kind)kinds.add(kind[1]);
 }
 function possible(selector){
  for(const [,name] of selector.matchAll(/\.([\w-]+)/g))if(!classes.has(name))return false;
  for(const [,kind] of selector.matchAll(/\[data-kind="([\w-]+)"\]/g))if(!kinds.has(kind))return false;
  for(const [,tag] of selector.matchAll(/(?:^|[ >+~])([a-z][\w-]*)/g))if(!tags.has(tag))return false;
  return true;
 }
 // These sheets have flat selectors inside optional media blocks. Only
 // prune positive requirements. Keep alternative/negated groups intact.
 return sheet.replace(/([^{}]+)\{([^{}]*)\}/g,(rule,group,declarations)=>{
  if(/:(?:is|where|not|matches)\(|\\|\([^)]*,/.test(group))return rule;
  const keep=group.trim().split(',').filter(possible);
  return keep.length?keep.join(',')+'{'+declarations+'}':'';
 }).replace(/@media[^{]+\{\s*\}/g,'').trim();
}
