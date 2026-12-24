function recordPick(line,b){
 const next=structuredClone(project);
 next.lines[project.lines.indexOf(line)].left--;
 next.picks??=[];
 const r=next.picks.find(p=>p.id===line.id&&p.box===b);
 if(r)r.qty++;else next.picks.push({id:line.id,box:b,qty:1,returned:0});
 return next
}
function closeAndArchive(){
 const record={...project,key:crypto.randomUUID(),closed:new Date().toISOString()};
 save(d=>{(d.history??=[]).push(record);d.holds=(d.holds||[]).filter(h=>h.key!==currentKey())},home,'ok',null,'Progetto archiviato')
}
function historyPage(){
 page('Storico e resi','<div id="historyRows"></div>');
 const history=(db.history||[]).slice().reverse();
 if(project)action('historyRows',project.name+' · in corso',()=>returnsPage(null));
 for(const r of history)action('historyRows',r.name+' · '+new Date(r.closed).toLocaleDateString('it-IT'),()=>returnsPage(r.key));
 if(!history.length&&!project)$('historyRows').textContent='Qui troverai i progetti dopo i primi prelievi.'
}
function returnsPage(key){
 const model=key?(db.history||[]).find(r=>r.key===key):project;
 if(!model)return historyPage();
 page('Restituisci pezzi','<p id="returnName"></p><div id="returnRows"></div><div class="row" id="returnOptions"></div>');
 $('returnName').textContent=model.name;const picks=model.picks||[];
 function give(r){
  const item=db.items.find(i=>i.id===r.id);if(!item||r.returned>=r.qty)return;
  const adjust=p=>p.picks.find(x=>x.id===r.id&&x.box===r.box).returned++;
  const active=structuredClone(project);if(!key)adjust(active);
  save(d=>{d.items.find(i=>i.id===r.id).stock[r.box]++;if(key)adjust(d.history.find(p=>p.key===key))},()=>returnsPage(key),'ok',active,'Riponi '+item.name+' in '+box(r.box))
 }
 function choose(code){
  const rows=picks.filter(r=>r.qty>r.returned&&db.items.find(i=>i.id===r.id)?.codes.includes(code));
  if(!rows.length){returnsPage(key);tell('Nessun pezzo da restituire con questo codice.');return}
  if(rows.length===1){give(rows[0]);return}
  page('Scegli la scatola di provenienza','<div id="origins"></div>');rows.forEach(r=>action('origins',box(r.box),()=>give(r)))
 }
 for(const r of picks){
  const i=db.items.find(i=>i.id===r.id);const el=document.createElement('div');el.className='line';el.textContent=(i?.name||r.id)+' · '+box(r.box)+' · prelevati '+r.qty+', restituiti '+r.returned;
  $('returnRows').append(el);
  if(i&&!i.codes.length&&r.qty>r.returned){const b=document.createElement('button');b.textContent='Restituisci 1 sfuso';b.onclick=()=>give(r);el.append(' ',b)}
 }
 if(!picks.length)$('returnRows').textContent='Nessun prelievo con provenienza registrata.';
 if(picks.some(r=>r.qty>r.returned))enableToolScanner(choose);
 action('returnOptions','Storico progetti',historyPage)
}
function enableToolScanner(fn){
 const scope=app.firstElementChild;
 toolScanner=code=>{if(scope.isConnected)fn(code)}
}
let toolScanner=null;
function auditBox(b){
 const counted=new Map();const unknown=new Map();
 page('Verifica '+box(b),'<p>Scansiona ogni pezzo presente. Per gli sfusi usa +1. Puoi correggere un conteggio con −1.</p><div id="auditRows"></div><div class="row" id="auditTools"></div>');
 const expected=db.items.filter(i=>i.stock[b]>0);
 function bump(i,n){counted.set(i.id,Math.max(0,(counted.get(i.id)||0)+n));draw()}
 function draw(){const root=$('auditRows');root.replaceChildren();
  for(const i of db.items.filter(i=>i.stock[b]||counted.get(i.id))){
   const n=counted.get(i.id)||0,el=document.createElement('div');el.className='line';el.textContent=i.name+' · attesi '+i.stock[b]+' · trovati '+n+(i.stock[b]?'':' · fuori posizione: '+describe(i));
   for(const [label,delta] of [['−1',-1],['+1 sfuso',1]]){if(delta>0&&i.codes.length)continue;const btn=document.createElement('button');btn.textContent=label;btn.disabled=delta<0&&!n;btn.onclick=()=>bump(i,delta);el.append(' ',btn)}root.append(el)
  }
  for(const [code,n] of unknown){const el=document.createElement('p');el.textContent='Barcode sconosciuto '+code+' · '+n;root.append(el)}
 }
 function resume(){
  $('auditTools').replaceChildren();enableToolScanner(code=>{const i=db.items.find(i=>i.codes.includes(code));if(i){bump(i,1);sound(i.stock[b]?'scan':'error')}else{unknown.set(code,(unknown.get(code)||0)+1);draw();tell('Barcode sconosciuto: registrato nel controllo.')}});
  const loose=db.items.filter(i=>!i.codes.length&&!i.stock[b]);
  if(loose.length){const sel=document.createElement('select');sel.setAttribute('aria-label','Sfuso fuori posizione');loose.forEach(i=>sel.add(new Option(i.name,i.id)));$('auditTools').append(sel);action('auditTools','Segnala sfuso fuori posizione',()=>bump(loose.find(i=>i.id===sel.value),1))}
  action('auditTools','Rivedi differenze',preview);draw()
 }
 function preview(){
  toolScanner=null;
  const changes=expected.filter(i=>i.stock[b]!== (counted.get(i.id)||0));
  const tools=$('auditTools');tools.replaceChildren();const info=document.createElement('p');
  info.textContent=changes.length?'Da correggere: '+changes.map(i=>i.name+' ('+i.stock[b]+' → '+(counted.get(i.id)||0)+')').join(', '):'Le quantità previste coincidono.';
  tools.append(info);action('auditTools','Continua controllo',resume);
  if(changes.length)action('auditTools','Conferma correzioni',()=>save(d=>{for(const i of changes)d.items.find(x=>x.id===i.id).stock[b]=counted.get(i.id)||0},()=>catalog(b),'ok',project,'Verifica scatola salvata'));
  if(db.items.some(i=>!i.stock[b]&&counted.get(i.id))||unknown.size){const note=document.createElement('p');note.textContent='Pezzi fuori posizione e codici sconosciuti restano segnalati. Usa Sposta o preleva oppure Aggiungi per sistemarli.';tools.append(note)}
 }
 resume()
}
