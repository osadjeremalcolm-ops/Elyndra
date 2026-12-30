import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {renderChatPanel} from './gameplay-renderer.mjs';
import {renderOriginPreview,renderThreadOfOrigin} from './chronicle-pages.mjs';

const view={filled:true,revision:7,era:'Silver \n```\n</script><img src=x>',year:230,seed:'PRIVATE',characterOptions:{
 locations:[{id:'hill',name:'Hill Town',region:'coast',ancestry:'PRIVATE'}],families:[],jobs:[],training:[],
 disciplines:['none','martial'],ancestries:[{id:'human',name:'Human',adultYears:18,startingAgeLimit:120,
  subtypes:[{id:'coastal',name:'Coastal',history:'PRIVATE'}],secret:'PRIVATE'}]
}};

test('The Thread of Origin keeps its layout and omits the live seal and private draft data in chat',()=>{
 const html=renderOriginPreview(view);
 const preview=renderChatPanel(view,{panel:'origin'});
 assert.equal(preview.match(/^```/gm).length,2);
 assert.doesNotMatch(preview,/PRIVATE|fetch\(|href=|POST/);
 assert.throws(()=>renderOriginPreview({...view,filled:false}),/world-fill-required/);
 assert.match(html,/^<!doctype html>.*The Thread of Origin[\s\S]*<\/html>$/);
 assert.doesNotMatch(html,/PRIVATE|```|<img|href=|fetch\(|POST|\/origin|gameplay-world-finalize|Seal my origin/);
 const live=renderThreadOfOrigin(view);
 assert.match(live.html,/Seal my origin/);
 assert.match(live.html,/fetch\('\/origin'/);
 assert.equal(html.split('<nav')[0].replaceAll(/ nonce="[^"]+"/g,''),live.html.split('<nav')[0].replaceAll(/ nonce="[^"]+"/g,''));
});

test('the five local leaves review choices, keep free text and allow correction or delegation',()=>{
 const html=renderOriginPreview(view),el={};
 class Element{
  children=[];value='';
  set id(id){el[id]=this;}
  append(child){this.children.push(child);}
  replaceChildren(...nodes){this.children=nodes;this.value=nodes[0]?.value??'';}
  get selectedOptions(){return this.children.filter(x=>x.value===this.value);}
  setAttribute(key,v){this[key]=v;}
  scrollIntoView(){}
 }
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))el[id]=new Element();
 const document={getElementById:id=>el[id],createElement:()=>new Element()};
 runInNewContext(html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1],{document,
  Option:class{constructor(label,value){this.textContent=label;this.value=value;}}});
 const pick=(id,value)=>{el[id].value=value;el[id].onchange();};
 const draft=()=>el.review.children.at(-1)?.children[0];
 assert.equal(el.tabs.children.length,5);
 pick('playerName','Mari');pick('race','human');pick('playerAge','150');
 for(let i=0;i<4;i++)el.next.onclick();
 assert.equal(el.fix.hidden,false);assert.equal(draft()?.readOnly,undefined);
 el.fix.onclick();pick('playerAge','24');el.tabs.children[4].onclick();
 pick('contextRequest','Raised at the ferry');
 assert.ok(draft().readOnly);
 assert.match(draft().value,/Name — Mari[\s\S]*Raised at the ferry/);
 el.randomise.checked=true;el.randomise.onchange();assert.match(draft().value,/all character choices to fate/);
 el.randomise.checked=false;el.randomise.onchange();assert.equal(el.playerName.value,'Mari');
});
