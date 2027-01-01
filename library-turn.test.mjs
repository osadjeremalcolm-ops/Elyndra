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
