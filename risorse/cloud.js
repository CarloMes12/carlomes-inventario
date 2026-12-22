const client=window.supabase.createClient('https://ewtfoeuyshobswoxtvzb.supabase.co','sb_publishable_bgslHNllr4RFNx8sX5434Q__4IACgdR');
let uid=null,revision=-1,inbox=[],channel=null,remoteView=false,cloudReady=false;
const regia=document.documentElement.dataset.device==='ipad';
const table=()=>client.from('cm_inventario');
function fail(err){tell(err.message||String(err))}
function applyRow(r){if(r.owner!==uid||r.revision<revision)return;validate(r.inventory);db=r.inventory;revision=r.revision;inbox=r.inbox;project=r.active_project;Object.assign(prefs,r.preferences);handle=true;cloudReady=true}
async function refresh(force=false){if(!uid||writing)return;const {data,error}=await table().select('*').eq('owner',uid).single();if(error)throw error;if(writing||data.revision<revision)return;
 if(force||data.revision>revision){applyRow(data);if(regia)ipad();else home()}}
async function commit(fields){const {data,error}=await table().update({...fields,revision:revision+1}).eq('owner',uid).eq('revision',revision).select().maybeSingle();if(error)throw error;if(!data)throw Error('Modifica da un altro dispositivo. Aggiorna e riprova.');applyRow(data)}
async function operation(task,done){if(writing)return;writing=true;app.inert=true;try{await task();done()}catch(e){fail(e);writing=false;await refresh(true).catch(fail)}finally{writing=false;app.inert=false}}
async function save(change,done,tone='ok',nextProject=project){await operation(async()=>{const next=structuredClone(db);change(next);validate(next);await commit({inventory:next,active_project:nextProject})},()=>{done();tell('Salvato su Supabase',tone)})}
function login(){clearTimeout(standby);app.className='workspace';app.innerHTML='<section class="panel"><h1>Il mio laboratorio</h1><p>Accedi con lo stesso account sul Surface e sull’iPad.</p><form id="auth"><label>Email<input id="mail" type="email" required autocomplete="username"></label><label>Password<input id="pass" type="password" required autocomplete="current-password"></label><button class="primary">Accedi</button></form></section>';$('auth').onsubmit=async e=>{e.preventDefault();const {error}=await client.auth.signInWithPassword({email:$('mail').value.trim(),password:$('pass').value});if(error)fail(error);else location.reload()}}
async function boot(){try{const {data,error}=await client.auth.getSession();if(error)throw error;uid=data.session?.user.id;if(!uid)return login();
 let result=await table().select('*').eq('owner',uid).maybeSingle();if(result.error)throw result.error;if(!result.data){const first=await table().insert({owner:uid});if(first.error&&first.error.code!=='23505')throw first.error}
 await refresh(true);
 channel=client.channel('inventario').on('postgres_changes',{event:'*',schema:'public',table:'cm_inventario',filter:'owner=eq.'+uid},()=>refresh().catch(fail)).subscribe();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh().catch(fail)});window.addEventListener('online',()=>refresh(true).catch(fail));setInterval(()=>{if(!document.hidden)refresh().catch(fail)},20000)
 }catch(e){app.innerHTML='<section class="panel"><h2>Collegamento al laboratorio</h2><p>'+esc(e.message)+'</p><button id="retry">Riprova</button></section>';$('retry').onclick=()=>location.reload()}}
function checkProject(p){if(!p||p.tipo!=='progetto'||!Array.isArray(p.articoli)||!p.articoli.length||p.articoli.length>1000||p.articoli.some(a=>!a||(!a.id&&!a.nome)||!Number.isSafeInteger(a.qta)||a.qta<1||a.qta>100000))throw Error('Formato progetto non valido');return p}
async function imageProject(file){const img=await createImageBitmap(file);try{const c=document.createElement('canvas'),ratio=Math.min(1,1800/Math.max(img.width,img.height));c.width=img.width*ratio;c.height=img.height*ratio;const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);const data=g.getImageData(0,0,c.width,c.height),res=jsQR(data.data,data.width,data.height);if(!res)throw Error('QR illeggibile. Prova con lo screenshot originale.');return checkProject(JSON.parse(res.data))}finally{img.close()}}
async function receive(p,queued=false){try{checkProject(p);const model=parseProject(JSON.stringify(p));await operation(()=>commit({active_project:model,...(queued?{inbox:inbox.slice(1)}:{})}),plan)}catch(e){fail(e)}}
$('applyPrefs').onclick=()=>operation(()=>commit({preferences:{...prefs}}),()=>{$('settings').close();tell('Impostazioni sincronizzate','ok')});
$('txtFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const imported=JSON.parse(await f.text());validate(imported);const merged=structuredClone(db);let added=0;
 for(const item of imported.items){if(merged.items.some(i=>norm(i.name)===norm(item.name)||i.codes.some(c=>item.codes.includes(c))))continue;
 if(merged.items.some(i=>i.id===item.id))item.id=crypto.randomUUID();merged.items.push(item);added++}
 validate(merged);if(!added){tell('Tutti gli articoli sono già presenti.','ok');return}
 await operation(()=>commit({inventory:merged}),()=>{$('settings').close();regia?ipad():home();tell('Importati '+added+' articoli · già presenti '+(imported.items.length-added),'ok')})}catch(err){$('archive').textContent=err.message;fail(err)}};
$('qrFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const p=await imageProject(f);await operation(()=>commit({inbox:[...inbox,p]}),()=>{ipad();tell('Progetto inviato al Surface','ok')})}catch(err){fail(err)}};
boot();
