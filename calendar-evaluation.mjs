// A worker may propose actions for one instant. It never owns the clock,
// the journal, reservations or random draws. Each work item is an actor
// on the same immutable snapshot. The caller consumes them in ready order.
import {availableParallelism} from 'node:os';
import {MessageChannel,Worker,isMainThread,receiveMessageOnPort,workerData} from 'node:worker_threads';
import {serialize,deserialize} from 'node:v8';

const tag='elyndra-calendar-decisions';
const claim=(cursor,ids,run)=>{
 for(let i=Atomics.add(cursor,0,1);i<ids.length;i=Atomics.add(cursor,0,1))run(ids[i]);
};

// Invoked by the engine only after all of its native owners are loaded.
// Other uses of the engine in worker threads have no calendar port.
export function serveDecisions(prepare){
 if(isMainThread||workerData?.kind!==tag||!workerData.port)return;
 const {port}=workerData;
 port.on('message',({buffer,ids,focus,cursor})=>{
  try{
   const state=deserialize(new Uint8Array(buffer)),results=[];
   prepare(state,focus,choose=>{
    const collect=id=>{
     const result=choose(id);
     if(result!==undefined)results.push([id,result]);
    };
    collect(ids[0]);
    claim(cursor,ids,collect);
   });
   port.postMessage(results);
  }catch{
   // No partial result survives a failed snapshot or an uncloneable offer.
   port.postMessage(null);
  }finally{
   Atomics.store(cursor,1,1);
   Atomics.notify(cursor,1);
  }
 });
}

// One helper per large wait. Let the main thread take work immediately
// while the helper starts, then share the remaining actors dynamically.
// Small groups stay local, even when the machine has many cores.
export function decisionPool(){
 let worker,port,failed=false;
 const enabled=isMainThread&&availableParallelism()>1&&process.env.ELYNDRA_CALENDAR_WORKERS!=='0';
 function close(){
  port?.close();
  if(worker)void worker.terminate();
  port=worker=undefined;
 }
 function start(){
  const {port1,port2}=new MessageChannel();
  port=port1;
  worker=new Worker(new URL('./engine.mjs',import.meta.url),{
   workerData:{kind:tag,port:port2},transferList:[port2],execArgv:[],name:'elyndra-decisions'
  });
  worker.on('error',()=>{failed=true;});
  worker.unref();
 }
 function worthwhile(count){
  return enabled&&!failed&&count>=(worker?96:160);
 }
 function evaluate(state,ids,focus,choose){
  if(!worthwhile(ids.length))return;
  const local=new Map(),remote=new Map();
  try{
   if(!worker)start();
   // V8's data format preserves undefined, key order and shared references.
   // No object is shared with the worker. The only mutable shared memory
   // is the work cursor and completion signal.
   const bytes=serialize(state),buffer=new SharedArrayBuffer(bytes.length);
   new Uint8Array(buffer).set(bytes);
   const cursor=new Int32Array(new SharedArrayBuffer(8));
   cursor[0]=1;
   port.postMessage({buffer,ids,focus,cursor});
   claim(cursor,ids,id=>local.set(id,choose(id)));
   // A missing or late response falls back to local selection. Never
   // wait indefinitely on a failed worker in the synchronous engine.
   Atomics.wait(cursor,1,0,1500);
   const packet=receiveMessageOnPort(port)?.message;
   if(!packet){failed=true;close();}
   else for(const [id,proposal] of packet)remote.set(id,proposal);
  }catch{
   failed=true;close();
  }
  return {local,remote};
 }
 return {worthwhile,evaluate,close};
}
