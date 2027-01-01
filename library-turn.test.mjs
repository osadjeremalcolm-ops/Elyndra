import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
test('Library candidate preserves source and checks the same version and exact delivery',t=>{
 const root=mkdtempSync(join(tmpdir(),'elyndra-shelf-')),dir=join(root,'staged');
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 mkdirSync(dir);
 const f=join(root,'alpha.json'),c=join(dir,'alpha.json'),v=join(root,'delivery.json');
 const src='{"campaignId":"alpha","revision":1}';
 writeFileSync(f,src);writeFileSync(c,'{"campaignId":"alpha","revision":2}');writeFileSync(v,'{"revision":3}');
 writeFileSync(join(dir,'result.json'),'{"status":"committed","revision":2}');
 writeFileSync(join(dir,'request.json'),'{"campaignId":"alpha","expectedRevision":1}');
 const py=(args,input)=>spawnSync('python3',args,{input:JSON.stringify(input),encoding:'utf8'});
 const tag=py(['-c',`import sys,os
for i,path in enumerate(sys.argv[1:]):
 os.setxattr(path,'user.library-file-id',b'file-test')
 os.setxattr(path,'user.library-file-version',str(7+i).encode())`,f,v],{});
 if(tag.status!==0)return t.skip('Local Library attributes unavailable');
 const script=fileURLToPath(new URL('./library-turn.py',import.meta.url));
 const meta={library_file_id:'file-test',version_id:'7',name:'alpha.json',size_bytes:src.length};
 const prepare=m=>py([script,'prepare',f,dir],m);
 const confirm=m=>py([script,'confirm',f,dir,v],m);
 const receipt={...meta,file_name:meta.name,file_size_bytes:readFileSync(c).length,status:'succeeded',
  current_version_number:8,xattrs:[{name:'user.library-file-version',value:'8'}]};
 assert.notEqual(prepare({...meta,version_id:'8'}).status,0);
 assert.notEqual(prepare({...meta,library_file_id:'other'}).status,0);
 assert.equal(JSON.parse(prepare(meta).stdout).expected_current_version,7);
 assert.notEqual(confirm(receipt).status,0);
 writeFileSync(v,readFileSync(c));
 assert.equal(JSON.parse(confirm(receipt).stdout).file,c);
 assert.notEqual(prepare(meta).status,0);
 assert.equal(readFileSync(f,'utf8'),src);
});

test('one local call stages once, returns the full preview and only prepares a committed candidate',async t=>{
 const {currentFixture}=await import('./engine.mjs');
 const {emptyWorld}=await import('./world-registry.mjs');
 const {ordinaryHuman}=await import('./living-actor.mjs');
 const {stageTurn}=await import('./gm-turn.mjs');
 const root=mkdtempSync(join(tmpdir(),'elyndra-local-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const source=join(root,'original.json'),stage=join(root,'stage');
 const s=currentFixture('alpha');
 s.world=emptyWorld('gm');
 s.world.entities.yard={kind:'site',name:'Quay',summary:'Stone steps',links:[],revision:0};
 s.actors.a.living=ordinaryHuman('Courier');
 const raw=JSON.stringify(s);
 writeFileSync(source,raw);
 const py=(args,input)=>spawnSync('python3',args,{input:JSON.stringify(input),encoding:'utf8'});
 const tag=py(['-c',`import sys,os
os.setxattr(sys.argv[1],'user.library-file-id',b'alpha-id')
os.setxattr(sys.argv[1],'user.library-file-version',b'11')`,source],{});
 if(tag.status!==0)return t.skip('Local Library attributes unavailable');
 const script=fileURLToPath(new URL('./library-turn.py',import.meta.url));
 const meta={name:'original.json',size_bytes:Buffer.byteLength(raw),version_id:'11',library_file_id:'alpha-id'};
 const batch={campaignId:'alpha',actorId:'a',rulesVersion:'b02b',expectedRevision:0,
  commands:[{principal:'player',requestId:'observe',targetId:'door',task:{registrationId:'register-door',
   location:'yard',seconds:5,description:'Watch the entrance',check:{skill:'observation',effort:'none'},dc:12}}]};
 const run=(metadata=meta,b=batch,d=stage)=>py([script,'stage',source,d],{metadata,request:{batch:b}});
 assert.notEqual(run({...meta,version_id:12}).status,0);
 assert.throws(()=>readFileSync(join(stage,'request.json')),/ENOENT/);
 const stale=run(meta,{...batch,expectedRevision:9},join(root,'stale'));
 assert.equal(stale.status,0,stale.stderr);
 assert.equal(JSON.parse(stale.stdout).replacement,null);
 const direct=join(root,'direct'),expected=stageTurn(source,'alpha',direct,batch);
 const result=run();
 assert.equal(result.status,0,result.stderr);
 const i=result.stdout.indexOf('\n'),{report,replacement}=JSON.parse(result.stdout.slice(0,i));
 assert.deepEqual(report,JSON.parse(JSON.stringify(expected.report)));
 assert.ok(expected.preview.includes('html preview'));
 assert.equal(result.stdout.slice(i+1),expected.preview);
 assert.deepEqual(replacement,JSON.parse(py([script,'prepare',source,stage],meta).stdout));
 assert.equal(replacement.expected_current_version,11);
 assert.notEqual(run().status,0);
 assert.equal(readFileSync(source,'utf8'),raw);
 for(const name of ['request.json','result.json','original.json'])
  assert.deepEqual(readFileSync(join(stage,name)),readFileSync(join(direct,name)));
});
