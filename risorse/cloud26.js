const client=window.supabase.createClient('https://ewtfoeuyshobswoxtvzb.supabase.co','sb_publishable_bgslHNllr4RFNx8sX5434Q__4IACgdR');
let uid=null,revision=-1,inbox=[],channel=null,remoteView=false,cloudReady=false;

const table=()=>client.from('cm_inventario');
function fail(err){tell(err.message||String(err))}
function applyRow(r){if(r.owner!==uid||r.revision<revision)return;validate(r.inventory);db=r.inventory;revision=r.revision;inbox=r.inbox;project=r.active_project;Object.assign(prefs,r.preferences);handle=true;cloudReady=true}
async function refresh(force=false){if(!uid||writing)return;const {data,error}=await table().select('*').eq('owner',uid).single();if(error)throw error;if(writing||data.revision<revision)return;
 if(force||data.revision>revision){applyRow(data);home()}}
async function commit(fields){if(fields.inventory){for(const i of fields.inventory.items){if(held(fields.inventory,i.id)>total(i))throw Error('Pezzi riservati: libera la prenotazione in Progetti e riserve.')}}const {data,error}=await table().update({...fields,revision:revision+1}).eq('owner',uid).eq('revision',revision).select().maybeSingle();if(error)throw error;if(!data)throw Error('Modifica da un altro dispositivo. Aggiorna e riprova.');applyRow(data)}
async function operation(task,done){if(writing)return;writing=true;app.inert=true;try{await task();done()}catch(e){fail(e);writing=false;await refresh(true).catch(fail)}finally{writing=false;app.inert=false}}
let undoRecord=null;
async function undoLast(){
 const record=undoRecord;
 if(!record||record.revision!==revision){tell('Inventario aggiornato: annullamento non disponibile.');return}
 await operation(()=>commit(record.fields),()=>{undoRecord=null;project?plan():home();tell('Operazione annullata','ok')})
}
async function save(change,done,tone='ok',nextProject=project,label='Salvato su Supabase'){
 const previous={inventory:db,active_project:project};
 await operation(async()=>{const next=structuredClone(db);change(next);validate(next);await commit({inventory:next,active_project:nextProject})},()=>{
  undoRecord={revision,fields:previous};done();tell(label,tone);
  const b=document.createElement('button');b.textContent='Annulla';b.onclick=undoLast;$('msg').append(' ',b);
 })
}
function login(){clearTimeout(standby);app.className='workspace';app.innerHTML='<section class="panel"><h1>Il mio laboratorio</h1><p>Accedi con lo stesso account sul Surface e sull’iPad.</p><form id="auth"><label>Email<input id="mail" type="email" required autocomplete="username"></label><label>Password<input id="pass" type="password" required autocomplete="current-password"></label><button class="primary">Accedi</button></form></section>';$('auth').onsubmit=async e=>{e.preventDefault();const {error}=await client.auth.signInWithPassword({email:$('mail').value.trim(),password:$('pass').value});if(error)fail(error);else location.reload()}}
async function boot(){try{const {data,error}=await client.auth.getSession();if(error)throw error;uid=data.session?.user.id;if(!uid)return login();
 let result=await table().select('*').eq('owner',uid).maybeSingle();if(result.error)throw result.error;if(!result.data){const first=await table().insert({owner:uid});if(first.error&&first.error.code!=='23505')throw first.error}
 await refresh(true);
 if(!result.data?.preferences?.readerMode || result.data?.preferences?.triggerIdleSeconds!==3){await operation(()=>commit({preferences:{...prefs,triggerIdleSeconds:3}}),home)}
 if(db.items.some(i=>i.name!==sentence(i.name))){const inventory=structuredClone(db);inventory.items.forEach(i=>i.name=sentence(i.name));await operation(()=>commit({inventory}),home)}
 channel=client.channel('inventario').on('postgres_changes',{event:'*',schema:'public',table:'cm_inventario',filter:'owner=eq.'+uid},()=>refresh().catch(fail)).subscribe();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh().catch(fail)});window.addEventListener('online',()=>refresh(true).catch(fail));setInterval(()=>{if(!document.hidden)refresh().catch(fail)},20000)
 }catch(e){app.innerHTML='<section class="panel"><h2>Collegamento al laboratorio</h2><p>'+esc(e.message)+'</p><button id="retry">Riprova</button></section>';$('retry').onclick=()=>location.reload()}}
function checkProject(p){if(!p||p.tipo!=='progetto'||!Array.isArray(p.articoli)||!p.articoli.length||p.articoli.length>1000||p.articoli.some(a=>!a||(!a.id&&!a.nome)||!Number.isSafeInteger(a.qta)||a.qta<1||a.qta>100000))throw Error('Formato progetto non valido');return p}
async function receive(p,queued=false,key=planKey(p)){try{checkProject(p);const model=parseProject(JSON.stringify(p));model.templateKey=key;await operation(()=>{const inventory=structuredClone(db);inventory.templates??=[];if(!inventory.templates.some(t=>t.key===key))inventory.templates.push({key,p});const where=queued?0:inbox.findIndex(q=>planKey(q)===key);return commit({inventory,active_project:model,...(where>=0?{inbox:inbox.filter((_,idx)=>idx!==where)}:{})})},plan)}catch(e){fail(e)}}
$('applyPrefs').onclick=()=>operation(()=>commit({preferences:{...prefs,readerMode:$('modeContinuous').checked?'continuous':'trigger'}}),()=>{$('settings').close();home();tell('Impostazioni sincronizzate','ok')});
$('txtFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const imported=JSON.parse(await f.text());validate(imported);const merged=structuredClone(db);let added=0;
 for(const item of imported.items){item.name=sentence(item.name);if(merged.items.some(i=>norm(i.name)===norm(item.name)||i.codes.some(c=>item.codes.includes(c))))continue;
 if(merged.items.some(i=>i.id===item.id))item.id=crypto.randomUUID();merged.items.push(item);added++}
 validate(merged);if(!added){tell('Tutti gli articoli sono già presenti.','ok');return}
 await operation(()=>commit({inventory:merged}),()=>{$('settings').close();home();tell('Importati '+added+' articoli · già presenti '+(imported.items.length-added),'ok')})}catch(err){$('archive').textContent=err.message;fail(err)}};
$('undoSaved').onclick=()=>{$('settings').close();undoLast()};
boot();


