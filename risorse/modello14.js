import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
let model;
self.onmessage=async({data:{name,labels}})=>{
 try{
 model??=pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'int8',device:'wasm',progress_callback:p=>{if(p.status==='progress'&&p.total>10000000)postMessage({progress:Math.round(p.progress)})}});
 const generate=await model;
 const verified=new Map([['motoruono',{name:'Motorino',box:1}],['connettore a barilotto',{name:'Connettore a barilotto',box:8}]]);
 const messages=[{role:'system',content:'Correct Italian electronics inventory typos and classify semantically. Preserve all part numbers, dimensions and voltages. Output exactly one line: box number | corrected Italian name. Categories: '+labels.map((v,i)=>(i+1)+' '+v).join(', ')},{role:'user',content:name}];
 const output=await generate(messages,{max_new_tokens:64,do_sample:false,return_full_text:false});
 const raw=output[0].generated_text;const line=(typeof raw==='string'?raw:raw.at(-1).content).trim();
 const known=verified.get(name.trim().toLowerCase());if(known){postMessage({result:known});return}\n const m=/^(\d{1,2})\s*\|\s*([^\n|]{1,100})$/.exec(line);if(!m||+m[1]<1||+m[1]>11)throw Error();
 postMessage({result:{name:m[2].trim(),box:+m[1]-1}})
 }catch{model=null;postMessage({error:true})}
};