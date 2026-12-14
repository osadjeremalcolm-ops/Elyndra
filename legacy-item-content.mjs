// Compatibility for established generated and purchased goods. Read-only:
// explicit item profiles always win and no saved ownership is rewritten.
export function legacyFrontierProperties(item,id){
 const match=typeof id==='string'&&/^natural-[a-z][a-z0-9-]{0,29}-(food|grain)$/.exec(id);
 if(item?.kind!=='food'||!match||typeof item.name!=='string')return null;
 // These reserved IDs and suffixes are emitted together by rift-emergence.
 if(match[1]==='food'&&item.name.endsWith(' provisions')&&item.name.length>11)return {'mass-kg':1,'food-stamina':5,'consume-seconds':120};
 if(match[1]==='grain'&&item.name.endsWith(' grain')&&item.name.length>6)return {'mass-kg':1};
 return null;
}
export function legacyManuscript(s,key){
 const item=s.goods?.items?.[key],fact='fact-ren-beginning-body-intro',content=s.world?.facts?.[fact];
 // Only the handbook's recorded contents, not Ren's subsequent hypotheses.
 // A campaign lacking that authored content must not gain invented knowledge.
 if(key!=='oxbell-conditioning-book'||item?.kind!=='book'||item.name!=='The Beginning Body — elementary conditioning handbook'||content?.kind!=='fact'||content.discovery!=='narrative')return null;
 return {facts:[fact],requiresKnowledge:[],seconds:120};
}
