const $=id=>document.getElementById(id), app=$('app'), fileName='Inventario_CarloMes.txt';
const boxes=['Microcontrollori e schede','Motori e movimento','Sensori e rilevatori','LED e illuminazione','Display, audio e comunicazione','Componenti elettronici','Pulsanti, comandi e relè','Alimentazione ed energia','Connettori e prototipazione','Cavi e cablaggi','Altro'];
const keys=['arduino esp32 esp8266 raspberry microcontrollore scheda nano mega uno','motore motorino servo servomotore stepper nema movimento cuscinetto ingranaggio puleggia ruota vite viti','sensore rilevatore infrarossi ultrasuoni dht22 pir','led striscia ws2812b lampada illuminazione','display schermo oled lcd audio buzzer microfono altoparlante bluetooth radio','transistor resistenza resistore condensatore diodo mosfet potenziometro elettronici','pulsante interruttore microswitch rele comando finecorsa','batteria alimentatore alimentazione convertitore caricatore energia','connettore breadboard morsetto prototipazione pin header','cavo cavi cavetto filo cablaggio jumper'];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const box=i=>+i===10?'Altro':'Scatola '+(+i+1)+' · '+boxes[i], opts=(ids)=>ids.map(i=>'<option value="'+i+'">'+esc(box(i))+'</option>').join(''), all=boxes.map((_,i)=>i);
let db={version:1,items:[]},handle,raw,writing=false,epoch=0,stream,timer,standby,notice,project=null,ctx,handleDb;
const total=i=>i.stock.reduce((a,b)=>a+b,0), positions=i=>all.filter(b=>i.stock[b]>0), describe=i=>positions(i).map(b=>box(b)+' × '+i.stock[b]).join(' · ')||'Esaurito';
function tell(s,tone='error'){sound(tone);$('msg').hidden=false;$('msg').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('msg').hidden=true,7500)}
function stop(){toolScanner=null;clearInterval(batchClock);batch=null;incoming='';scanInput=null;epoch++;clearTimeout(timer);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
function page(title,body){stop();app.className='workspace';app.innerHTML='<button id="home">‹ Home</button><section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';$('home').onclick=home;enrich(title);sectionDock();awake()}
const colors=['#68afff','#51dcca','#f6ba72','#ffe477','#c2a8ff','#91c6ee','#ff9eb0','#a0d88c','#65d8ed','#efa8e2','#b5c3cc'];
const names=['Catalogo','Prepara progetto','Aggiungi con barcode','Sposta o preleva','Aggiungi a mano'];
const subtitles=['Esplora le scatole','Leggi il QR dall’iPad','Registra una confezione','Aggiorna le posizioni','Registra un pezzo sfuso'];
const glyphs=['M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M15 14v4h6v3 M15 21h2 M20 14h1','M2 7V3h4 M18 3h4v4 M22 17v4h-4 M6 21H2v-4 M6 8v8 M9 7v10 M12 8v8 M15 7v10 M18 8v8','M3 7h17l-4-4 M21 17H4l4 4','M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 5 9-5 M12 12v9 M8 5l9 5'];
const icon=i=>'<svg width="32" height="32" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i]+'"/></svg>';
function home(){if(app.className==='workspace'&&!writing)sound('home');stop();incoming='';app.className='dashboard';awake();app.innerHTML='<div class="head"><h1>Il mio laboratorio</h1><button id="gear" aria-label="Impostazioni">⚙</button></div><section class="bench" id="scan-ready"><div class="benchHero"><div class="benchCopy"><span class="modeTag">'+(prefs.readerMode==='continuous'?'Lettura continua':'A grilletto')+'</span><h2>Scansiona un codice</h2><p>Barcode della confezione o QR del progetto</p><dl><div><dt>Articoli</dt><dd>'+db.items.length+'</dd></div><div><dt>Unità disponibili</dt><dd>'+db.items.reduce((s,i)=>s+total(i),0)+'</dd></div></dl></div><div class="boardArt" aria-hidden="true"><svg width="220" height="154" viewBox="0 0 220 154" fill="none"><g stroke="#8ff8e1" stroke-width="2"><rect x="14" y="15" width="192" height="123" rx="14" fill="#11565d"/><rect x="4" y="38" width="34" height="28" rx="3" fill="#487989"/><rect x="74" y="54" width="62" height="41" rx="4" fill="#133343"/><path d="M56 30h120 M55 123h122" stroke-width="8" stroke-dasharray="4 5"/><path d="M43 69h12l12 12h7 M137 68h16l14-14h20 M118 96v13h62 M91 54V42H68"/><circle cx="187" cy="33" r="4"/><circle cx="31" cy="119" r="4"/></g><path d="M80 49h50m-50 52h50" stroke="#90aabe" stroke-width="6" stroke-dasharray="3 4"/></svg></div></div><nav id="shortcuts" aria-label="Operazioni inventario"></nav></section>';
 const shelf=document.createElement('section');shelf.className='shelf18';shelf.setAttribute('aria-label','Scorte per scatola');shelf.innerHTML='<h3>Scorte per scatola</h3><div></div>';for(const b of all){const count=db.items.reduce((n,i)=>n+i.stock[b],0);const cell=document.createElement('button');cell.title=box(b)+' · '+count+' unità';cell.setAttribute('aria-label',cell.title);cell.style.setProperty('--tint',colors[b]);cell.innerHTML='<span>'+(b===10?'Altro':String(b+1).padStart(2,'0'))+'</span><strong>'+count+'</strong>';cell.onclick=()=>catalog(b);shelf.lastChild.append(cell)}$('shortcuts').after(shelf);
 app.insertAdjacentHTML('beforeend','<footer class="release"><button id="reload">Aggiorna</button><small>v2.6</small></footer>');$('reload').onclick=()=>location.reload();$('gear').onclick=settings;action('shortcuts','Catalogo',()=>catalog());action('shortcuts','Aggiungi a mano',()=>entry(''));action('shortcuts','Sposta o preleva',move);action('shortcuts',project?'Riprendi progetto':'Progetti',projectPage);[...$('shortcuts').children].forEach((b,n)=>b.insertAdjacentHTML('afterbegin',icon([0,4,3,1][n])))}
function sectionDock(){
 const nav=document.createElement('nav');nav.className='sectiondock';nav.setAttribute('aria-label','Sezioni inventario');
 const actions=[()=>catalog(),projectPage,()=>scan(names[2],false,startBatch),move,()=>entry('')];
 const back=document.createElement('button');back.textContent='⌂ Home';back.onclick=home;nav.append(back);
 names.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML=icon(i)+'<span>'+esc(name)+'</span>';b.onclick=actions[i];nav.append(b)});app.append(nav)
}
function validate(d){const ids=new Set(),codes=new Set();if(d.version!==1||!Array.isArray(d.items))throw Error('Formato TXT sconosciuto');for(const i of d.items){if(typeof i.id!=='string'||ids.has(i.id)||typeof i.name!=='string'||!i.name.trim()||!Array.isArray(i.stock)||i.stock.length!==11||!i.stock.every(n=>Number.isSafeInteger(n)&&n>=0)||!Array.isArray(i.codes))throw Error('Scheda articolo non valida');ids.add(i.id);for(const c of i.codes){if(typeof c!=='string'||!c||codes.has(c))throw Error('Barcode non valido');codes.add(c)}}}
const examples=[
 'arduino uno|esp32 devkit|raspberry pi pico|scheda di sviluppo|microcontrollori',
 'motorino giallo|motore passo passo|servomotore|cuscinetti|pompa per acqua|driver l298n',
 'sensore di temperatura|rilevatore di prossimità|sonda umidità|fotocellula',
 'striscia luminosa|diodo led|neopixel|lampadina|ws2812b',
 'schermo oled|display lcd|altoparlante|buzzer|modulo bluetooth|trasmettitore radio',
 'resistenze|transistor|condensatori|diodo zener|circuito integrato',
 'interruttori|pulsanti|finecorsa|relè|joystick',
 'batterie|alimentatore da banco|convertitore buck|caricabatterie|power bank',
 'connettore a barilotto|connettori|presa jack dc|barrel jack|spinotto|morsettiera|basetta millefori|breadboard|pin header',
 'cavo usb|cavetti dupont|filo elettrico|cablaggio|prolunga'
];
function sentence(s){s=s.trim().toLocaleLowerCase('it');return s.charAt(0).toLocaleUpperCase('it')+s.slice(1)}
function grams(s){
 const features=new Set();
 for(const w of norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>1)){
  const token='^'+w+'$';
  for(let i=0;i<token.length-2;i++)features.add(token.slice(i,i+3));
 }
 return features
}
function similarity(a,b){
 let common=0;for(const x of a)if(b.has(x))common++;
 return common/Math.sqrt(a.size*b.size||1)
}
function suggest(name,item){
 if(item&&positions(item).length)return positions(item).sort((a,b)=>item.stock[b]-item.stock[a])[0];
 const query=grams(name), scores=Array(11).fill(0);
 function observe(text,b,weight){scores[b]=Math.max(scores[b],similarity(query,grams(text))*weight)}
 examples.forEach((s,b)=>[...s.split('|'),...keys[b].split(' ')].forEach(t=>observe(t,b,1)));
 for(const i of db.items)for(const b of positions(i))observe(i.name,b,b===10?.7:1.04);
 const best=Math.max(...scores);return best>=.31?scores.indexOf(best):10
}
function correction(word){
 if(!/^[a-zà-ù]{5,}$/i.test(word))return word;
 const vocab=new Set((examples.join(' ' )+' '+keys.join(' ')+' '+db.items.map(i=>i.name).join(' ')).toLowerCase().split(/[^a-zà-ù]+/));
 const w=word.toLowerCase();if(vocab.has(w))return word;
 const hits=[];
 for(const v of vocab){
  if(v.length<5||Math.abs(w.length-v.length)>1)continue;
  if(oneEdit(w,v))hits.push(v)
 }
 return hits.length===1?hits[0]:word
}
function oneEdit(a,b){
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)
}
function finishWord(text){return text.replace(/[a-zà-ù]+$/i,correction)}
function boxButtons(container,ids,value,choose){
 container.classList.add('boxKeys');container.replaceChildren();
 for(const b of ids){
  const btn=document.createElement('button');btn.type='button';btn.textContent=b===''?'Tutte':b===10?'Altro':b+1;
  btn.title=b===''?'Tutte le scatole':box(b);btn.setAttribute('aria-label',btn.title);
  btn.setAttribute('aria-pressed',String(b===value));btn.onclick=()=>choose(b);container.append(btn)
 }
}
function convertBoxSelect(el){
 if(el.hidden)return;el.hidden=true;const group=document.createElement('div');el.after(group);
 const ids=[...el.options].map(o=>o.value===''?'':Number(o.value));
 function draw(){boxButtons(group,ids,el.value===''?'':Number(el.value),b=>{el.value=b;el.dispatchEvent(new Event('change'));draw()})}
 draw()
}
function place(name,item,code,qty=1,aiBox=null){
 name=sentence(name);const first=item&&positions(item).length?suggest(name,item):(aiBox??suggest(name,item));let selected=first;
 const portions=new Map();let split=false;
 page(name,'<p id="where"></p><div class="lot"><label>Quantità totale</label><div id="amount" class="stepper"></div></div><div id="modes" class="row"></div><label id="boxPrompt"></label><div id="boxPad"></div><p id="boxTitle"></p><div id="portion" class="stepper"></div><div id="summary"></div><div id="choices" class="row"></div>');
 $('where').textContent=item?'Già in inventario · '+describe(item):'Scatola suggerita · '+box(first);
 function step(root,label,n,change){
  root.replaceChildren();
  for(const [text,delta] of [['−',-1],[String(n),0],['+',1]]){
   const el=document.createElement(delta?'button':'output');el.textContent=text;
   if(delta){el.setAttribute('aria-label',(delta>0?'Aumenta ':'Riduci ')+label);el.onclick=()=>change(delta)}
   root.append(el)
  }
 }
 function render(){
  const assigned=[...portions.values()].reduce((s,n)=>s+n,0);
  step($('amount'),'quantità',qty,d=>{if(code)return;if(qty+d<Math.max(1,assigned))return;qty+=d;render()});
  $('amount').querySelectorAll('button').forEach(b=>b.disabled=!!code);
  $('modes').replaceChildren();
  for(const [label,val] of [['Stessa scatola',false],['Dividi tra scatole',true]]){
   const btn=action('modes',label,()=>{split=val;if(!val)portions.clear();render()});btn.setAttribute('aria-pressed',String(split===val))
  }
  $('boxPrompt').textContent=split?'Tocca una scatola per assegnarle un pezzo':'Destinazione';
  boxButtons($('boxPad'),all,selected,b=>{
   selected=b;if(split&&assigned<qty)portions.set(b,(portions.get(b)||0)+1);render()
  });
  const buttons=$('boxPad').children;
  if(split)for(const b of all){
   const count=document.createElement('small');count.textContent='× '+(portions.get(b)||0);buttons[b].append(count)
  }
  $('boxTitle').textContent=box(selected);$('portion').replaceChildren();
  if(split&&assigned<qty){action('portion','Assegna qui i rimanenti ('+(qty-assigned)+')',()=>{portions.set(selected,(portions.get(selected)||0)+qty-assigned);render()})}
  if(split&&portions.get(selected)){action('portion','Togli 1 da qui',()=>{const n=portions.get(selected)-1;if(n)portions.set(selected,n);else portions.delete(selected);render()})}
  $('summary').textContent=split?(assigned===qty?'Tutti i pezzi assegnati':(qty-assigned)+' da assegnare')+' · '+assigned+' su '+qty:'';
  $('choices').replaceChildren();const btn=action('choices','Conferma · +'+qty,()=>{
   const batch=split?new Map(portions):new Map([[selected,qty]]);
   save(d=>{let i=d.items.find(x=>item&&x.id===item.id);
    if(!i){i={id:'CM-'+crypto.randomUUID(),name,codes:[],stock:Array(11).fill(0)};d.items.push(i)}
    if(code&&!i.codes.includes(code))i.codes.push(code);
    for(const [b,n] of batch)i.stock[b]+=n
   },home,'ok',project,'Aggiunti '+qty+' × '+name)
  });btn.className='primary';btn.disabled=split&&assigned!==qty;
 }
 render()
}

function entry(code,qty=1){const known=code&&db.items.find(i=>i.codes.includes(code));if(known)return place(known.name,known,code,qty);page(code?'Nuovo barcode':'Aggiungi senza barcode',(code?'<p>'+qty+' pezzi · Codice letto: '+esc(code)+'</p>':'')+'<label for="name">Nome articolo</label><input id="name" maxlength="100" placeholder="Es. Motorino giallo"><p id="aliasHelp"></p><div id="matches"></div><div class="row"><button id="next" class="primary">Continua</button></div>');function results(){const n=norm($('name').value);$('matches').innerHTML='';if(!n&&!code)return;db.items.filter(i=>norm(i.name).includes(n)).slice(0,12).forEach(i=>action('matches',i.name+' · '+describe(i),()=>place(i.name,i,code,qty)))}$('aliasHelp').textContent=code?'È un articolo che hai già? Scegli la scheda da collegare o cerca per nome.':'';results();
 const field=$('name'), next=$('next'), info=document.createElement('p');
 $('aliasHelp').before(info);info.className='assistLine';info.setAttribute('role','status');

 let timer, revision=0, cached=null;const recentAI=new Map();
 function fast(raw){
  const words=raw.trim().split(/\s+/);
  const name=sentence(words.map(w=>norm(w)==='motoruono'?'motorino':correction(w)).join(' '));
  const existing=db.items.find(i=>norm(i.name)===norm(name));
  return {name,box:suggest(name,existing),certain:!!existing||norm(name)!==norm(raw)||examples.some(group=>group.split('|').some(t=>norm(t)===norm(name)))||keys.some(group=>group.split(' ').includes(norm(name)))}
 }
 function apply(result,label){
  field.value=result.name+(/\s$/.test(field.value)?' ':'');field.dispatchEvent(new Event('ai-name'));results();cached=result;
  info.textContent=label+' · '+box(result.box)
 }
 function proceed(result){place(result.name,db.items.find(i=>norm(i.name)===norm(result.name)),code,qty,result.box)}

 async function analyze(id){
  if(id!==revision||!field.isConnected||!field.value.trim())return;
  const raw=field.value,local=fast(raw);
  if(local.certain){apply(local,'Inventario');return}
  info.textContent='Posizione proposta · '+box(local.box);await new Promise(r=>setTimeout(r,850));if(id!==revision||!field.isConnected)return;
  const current=()=>field.isConnected&&id===revision;
  if(recentAI.has(raw.trim())){apply(recentAI.get(raw.trim()),'AI');return}
  info.textContent='Posizione proposta · '+box(local.box);
  try{
   const r=await analyzeComponent(raw.trim(),pct=>{if(current())info.textContent=pct>=100?'Modello scaricato · analisi del nome…':'Download del modello · '+pct+'%'},current);
   if(current()){const result={name:sentence(r.name),box:r.box};recentAI.set(raw.trim(),result);apply(result,'AI')}
  }catch{if(current())info.textContent='Puoi scegliere la scatola premendo Continua.'}
 }
 field.oninput=()=>{results();cached=null;clearTimeout(timer);const id=++revision;info.textContent='';if(field.value.trim().length>=3)timer=setTimeout(()=>analyze(id),300)};
 next.onclick=()=>{if(!field.value.trim())return tell('Inserisci il nome del componente');revision++;clearTimeout(timer);proceed(cached||fast(field.value))}

}
let inferenceQueue=Promise.resolve(),modelWorker=null;
function analyzeComponent(name,progress,current){
 const task=inferenceQueue.then(()=>new Promise((resolve,reject)=>{
  if(!current()){reject(Error('Inserimento superato'));return}
  modelWorker??=new Worker('risorse/modello14.js',{type:'module'});
  const w=modelWorker;
  function failed(){clearTimeout(timeout);w.terminate();modelWorker=null;reject(Error('Modello indisponibile'))}
  const timeout=setTimeout(failed,240000);
  w.onerror=failed;w.onmessage=({data})=>{if('progress' in data)return progress(data.progress);if(data.error)return failed();clearTimeout(timeout);resolve(data.result)};
  w.postMessage({name,labels:boxes})
 }));
 inferenceQueue=task.catch(()=>{});return task
}
function action(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(parent).appendChild(b);return b}
function listing(mode){page(mode?'Sposta o preleva':'Controlla catalogo','<div class="row" id="tools"></div><label for="search">Cerca per nome o barcode</label><input id="search" placeholder="Cerca nel laboratorio…"><div class="row"><select id="filter"><option value="">Tutte le scatole</option>'+opts(all)+'</select></div><div id="list"></div>');if(mode)action('tools','Scansiona barcode',()=>scan('Trova articolo',false,c=>{const i=db.items.find(i=>i.codes.includes(c));if(i)edit(i);else{move();tell('Barcode sconosciuto')}}));else action('tools','Esporta catalogo QR',exportQR);function draw(){const s=norm($('search').value),f=$('filter').value,list=$('list');list.innerHTML='';db.items.filter(i=>(norm(i.name).includes(s)||i.codes.some(c=>c.includes(s)))&&(f===''||i.stock[+f])&&(!mode||total(i))).forEach(i=>{const div=document.createElement('div');div.className='line';div.innerHTML='<b>'+esc(i.name)+'</b><br><small>'+esc(describe(i))+'</small>';list.appendChild(div);if(mode){const b=document.createElement('button');b.textContent='Seleziona';b.onclick=()=>edit(i);div.append(' ',b)}});if(!list.children.length)list.textContent='Nessun articolo da mostrare.'}$('search').oninput=$('filter').onchange=draw;draw()}
function catalog(openBox=-1){sound('category');page('Catalogo','<div class="catalogtools"><input id="search" aria-label="Cerca nel catalogo" placeholder="Cerca nome o barcode"><button id="history">Storico e resi</button><button id="export">Esporta catalogo QR</button></div><div id="groups"></div>');$('export').onclick=exportQR;$('history').onclick=historyPage;
function draw(){const term=norm($('search').value);$('groups').innerHTML='';for(const b of [...all,11]){const rows=db.items.filter(i=>(b===11?!total(i):i.stock[b]>0)&&(norm(i.name).includes(term)||i.codes.some(c=>c.includes(term))));if((term||b===11)&&!rows.length)continue;const group=document.createElement('details');group.style.setProperty('--c',colors[b]||'#b9cad3');group.addEventListener('click',e=>{if(e.target.closest('summary')&&!group.open)sound('category')});group.open=!!term||b===openBox;group.innerHTML='<summary><i>'+(b<10?String(b+1).padStart(2,'0'):b===10?'＋':'–')+'</i><b>'+esc(boxes[b]||'Esauriti')+'</b><small>'+rows.length+' articoli</small></summary>'+ (rows.length?rows.map(i=>'<div class="item"><span>'+esc(i.name)+'</span><strong>× '+(i.stock[b]||0)+'</strong></div>').join(''):'<p>Scatola vuota</p>');if(b<11){const check=document.createElement('button');check.textContent='Verifica questa scatola';check.onclick=()=>auditBox(b);group.append(check)}$('groups').append(group)}if(!$('groups').children.length)$('groups').textContent='Nessun articolo trovato.'}
$('search').oninput=draw;draw()}
function move(){listing(true)}
function edit(i){if(!total(i)){move();return tell('Articolo esaurito')}page(i.name,'<label>Prendi da</label><select id="from">'+opts(positions(i))+'</select><label>Sposta in</label><select id="to">'+opts(all)+'</select><div class="row" id="actions"></div>');$('to').value=all.find(b=>b!==+$('from').value);function change(isMove){const a=+$('from').value,b=+$('to').value;if(isMove&&a===b)return tell('Scegli una destinazione diversa');save(d=>{const x=d.items.find(x=>x.id===i.id);x.stock[a]--;if(isMove)x.stock[b]++},move,isMove?'move':'take',project,(isMove?'Spostato':'Prelevato')+' 1 × '+i.name+' · '+box(a)+(isMove?' → '+box(b):''))}action('actions','Sposta 1',()=>change(true));action('actions','Preleva 1',()=>change(false))}
let scanInput=null;
function scan(title,qr,accept){
 page(title,'<div class="scanpanel"><i>'+icon(qr?1:2)+'</i><div><b id="cameraStatus">In attesa del '+(qr?'QR progetto':'barcode')+'</b><p>'+ (qr?'Punta il lettore USB verso il QR sullo schermo.':'Punta il lettore USB sul codice della confezione.')+'</p></div></div><div id="manualTools"></div>');
 const receiver=document.createElement('textarea');receiver.className='hid';receiver.inputMode='none';receiver.tabIndex=-1;receiver.setAttribute('aria-label','Ricezione scanner USB');app.append(receiver);scanInput=receiver;
 function finish(value){if(scanInput!==receiver||!value.trim())return;stop();sound('scan');accept(value.trim())}
 receiver.onkeydown=e=>{if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();finish(receiver.value)}};
 receiver.focus({preventScroll:true});

}
document.addEventListener('keydown',e=>{if(scanInput&&!document.querySelector('dialog[open]')&&document.activeElement!==scanInput&&e.key.length===1&&!e.ctrlKey&&!e.metaKey){scanInput.focus();}},true);
const example='{"tipo":"progetto","nome":"Prova motori","articoli":[{"nome":"Motorino giallo","qta":2}]}';

function blueprint(model){
 const articles=model.lines.map(l=>({...(l.id?{id:l.id}:{}),nome:l.name,qta:l.left+(model.picks||[]).filter(p=>p.id===l.id).reduce((n,p)=>n+p.qty,0)})).filter(a=>a.qta>0);
 return {tipo:'progetto',nome:model.name,articoli:articles}
}
function planKey(p){return JSON.stringify([norm(p.nome||'Progetto'),p.articoli.map(a=>[a.id||norm(a.nome),a.qta]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))])}
function held(d,id,except){return (d.holds||[]).filter(h=>h.id===id&&h.key!==except).reduce((n,h)=>n+h.qty,0)}
function currentKey(){return project&&(project.templateKey||planKey(blueprint(project)))}
function savedPlans(){
 const result=new Map();
 function add(p,k){if(p.articoli.length)result.set(k||planKey(p),p)}
 for(const m of db.history||[])add(blueprint(m),m.templateKey);
 for(const p of inbox)add(p);
 for(const row of db.templates||[])add(row.p,row.key);
 if(project)add(blueprint(project),currentKey());
 return result
}
function libraryPage(){
 page('Cosa posso costruire?', '<div id="readyPlans"></div><div id="nearPlans"></div><div id="importPlan" class="row"></div>');
 const plans=savedPlans();let ready=0,near=0;
 for(const [key,p] of plans){
  const active=key===currentKey();
  const lines=active?project.lines:parseProject(JSON.stringify(p)).lines;
  const rows=lines.filter(l=>l.left>0).map(l=>{
   const i=db.items.find(i=>i.id===l.id||(!l.id&&norm(i.name)===norm(l.name)));
   const free=i?Math.max(0,total(i)-held(db,i.id,key)):0;
   return {i,l,missing:Math.max(0,l.left-free)}
  });
  const missing=rows.filter(r=>r.missing);
  const target=missing.length?'nearPlans':'readyPlans';
  const firstInGroup=missing.length?near++===0:ready++===0;
  if(firstInGroup)$(target).insertAdjacentHTML('beforeend',missing.length?'<h3>Da completare</h3>':'<h3>Pronti</h3>');
  const card=document.createElement('section');card.className='planCard';$(target).append(card);
  const title=document.createElement('h3');title.textContent=p.nome+(active?' · in corso':'');card.append(title);
  function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;card.append(b)}
  for(const {i,l,missing:need} of rows){
   const el=document.createElement('p');el.textContent=l.name+' × '+l.left+(need?' · Mancano '+need:' · Disponibile');card.append(el);
   if(!i)continue;
   for(const h of (db.holds||[]).filter(h=>h.id===i.id&&h.key!==key)){el.append(' · '+h.qty+' riservati per '+(plans.get(h.key)?.nome||'altro progetto'))}
   const ours=(db.holds||[]).find(h=>h.key===key&&h.id===i.id)?.qty||0;
   if(ours)el.append(' · Riservati '+ours);
   const capacity=Math.min(l.left-ours,total(i)-held(db,i.id));
   function adjust(delta){save(d=>{
    d.holds??=[];let h=d.holds.find(h=>h.key===key&&h.id===i.id);
    if(!h){h={key,id:i.id,qty:0};d.holds.push(h)}h.qty+=delta;d.holds=d.holds.filter(x=>x.qty>0)
   },libraryPage,'ok',project,delta>0?'Pezzo riservato':'Prenotazione ridotta')}
   if(capacity>0)button('Riserva 1 · '+i.name,()=>adjust(1));
   if(ours)button('Libera 1 · '+i.name,()=>adjust(-1))
  }
  if(active)button('Riprendi raccolta',plan);
  else if(!project)button('Prepara progetto',()=>receive(p,false,key));
 }
 if(!plans.size)$('readyPlans').textContent='Leggi un QR progetto per confrontare i componenti con le tue scorte.';
 action('importPlan','Leggi QR progetto',()=>scan('QR progetto',true,s=>{try{const p=checkProject(JSON.parse(s));if(project)operation(()=>commit({inbox:[...inbox,p]}),libraryPage);else receive(p)}catch(e){fail(e)}}))
}

function projectPage(){if(project)return plan();page('Prepara progetto','<p>Leggi con lo scanner il QR mostrato sull’iPad. Il percorso indica da quale scatola prendere ogni pezzo.</p><div id="endQueue" class="row"></div><button id="read" class="primary">Leggi QR progetto</button><details><summary>Formato del QR</summary><pre>'+esc(example)+'</pre><p>Puoi usare anche il campo id del catalogo per identificare un articolo.</p></details>');$('read').onclick=()=>scan('Leggi QR progetto',true,s=>{try{receive(JSON.parse(s))}catch(e){fail(e)}});action('endQueue','Cosa posso costruire?',libraryPage);if(inbox.length)action('endQueue','Prepara '+(inbox[0].nome||'progetto'),()=>receive(inbox[0],true))}
function parseProject(s){const p=JSON.parse(s);if(p.tipo!=='progetto'||!Array.isArray(p.articoli)||!p.articoli.length||p.articoli.length>1000)throw Error();const lines=[];for(const a of p.articoli){if(!Number.isSafeInteger(a.qta)||a.qta<=0||a.qta>100000||(!a.id&&!a.nome))throw Error();const i=a.id?db.items.find(x=>x.id===a.id):db.items.find(x=>norm(x.name)===norm(a.nome)),name=i?i.name:String(a.nome||a.id),id=i?i.id:null;let l=lines.find(x=>x.id===id&&x.name===name);if(!l)lines.push(l={id,name,left:0});l.left+=a.qta}return {name:String(p.nome||'Progetto'),lines}}
let pickBox=null, pickQueue=Promise.resolve();
function requirements(){
 const groups=new Map(),missing=[];
 for(const line of project.lines){
  let left=line.left;
  const item=db.items.find(i=>i.id===line.id);
  let free=item?Math.max(0,total(item)-held(db,item.id,currentKey())):0;
  if(item)for(const b of positions(item)){
   const qty=Math.min(left,free,item.stock[b]);if(!qty)break;
   if(!groups.has(b))groups.set(b,[]);
   groups.get(b).push({item,line,qty});left-=qty;free-=qty;
  }
  if(left)missing.push({name:line.name,qty:left});
 }
 return {groups,missing}
}
function plan(){
 page(project.name,'<div id="steps"></div><div class="row" id="end"></div>');
 drawPick();
 action('end','Progetti e riserve',libraryPage);action('end','Restituisci pezzi',()=>returnsPage(null));action('end','Chiudi progetto',closeAndArchive)
}
function drawPick(){
 const {groups,missing}=requirements(),available=[...groups.keys()].sort((a,b)=>a-b);
 pickBox=available[0]??null;
 const steps=$('steps');steps.replaceChildren();
 function add(tag,txt){const el=document.createElement(tag);el.textContent=txt;steps.append(el);return el}
 if(pickBox!==null){
  add('h2','Apri '+box(pickBox));add('p','Passa le confezioni davanti al lettore. Ogni lettura corretta preleva un pezzo.');
  for(const {item,line,qty} of groups.get(pickBox)){
   const row=add('div',item.name+' · ancora '+qty);row.className='line';
   if(!item.codes.length){const b=document.createElement('button');b.textContent='Preleva 1 senza barcode';b.onclick=()=>collect(line,pickBox);row.append(' ',b)}
  }
  if(available.length>1)add('p','Poi: '+available.slice(1).map(box).join(' → '));
 }else add('h2',missing.length?'Raccolta delle scorte completata':'Progetto completato');
 if(missing.length){
  add('h3',(db.holds||[]).length?'Da procurare · verifica anche le riserve':'Da comprare');
  for(const m of missing){const row=add('div',m.qty+' × '+m.name+' ');row.className='line';const link=document.createElement('a');link.textContent='Cerca su Amazon.it';link.href='https://www.amazon.it/s?k='+encodeURIComponent(m.name);link.target='_blank';link.rel='noopener';link.className='buyLink';row.append(link)}
  const copy=add('button','Copia lista acquisti');copy.onclick=async()=>{const list=missing.map(m=>m.qty+' × '+m.name).join('\n');try{await navigator.clipboard.writeText(list);tell('Lista copiata','ok')}catch(_){const field=add('textarea','');field.value=list;field.select()}}
 }
}
async function collect(line,b){
 const item=db.items.find(i=>i.id===line.id);
 await save(d=>{d.items.find(i=>i.id===line.id).stock[b]--;const h=(d.holds||[]).find(x=>x.id===line.id&&x.key===currentKey());if(h){h.qty--;d.holds=d.holds.filter(x=>x.qty>0)}},drawPick,'take',recordPick(line,b),'Prelevato 1 × '+item.name+' · '+box(b))
}
function scanPiece(code){
 const expectedBox=pickBox,screen=$('steps');
 pickQueue=pickQueue.then(async()=>{
  if(!screen?.isConnected)return;
  if(expectedBox!==pickBox||pickBox===null){tell('Scatola completata. Segui la posizione indicata.');return}
  const match=requirements().groups.get(pickBox)?.find(r=>r.item.codes.includes(code));
  if(!match){tell('Questo pezzo non serve dalla scatola aperta. Passa il prossimo.');return}
  await collect(match.line,pickBox)
 }).catch(fail)
}

async function exportQR(){
 const snapshot={formato:'Carlo.Mes Inventario',articoli:db.items.map(i=>({id:i.id,nome:i.name,posizioni:positions(i).map(b=>[box(b),i.stock[b]])})),esempio_progetto:JSON.parse(example)};
 const contents=JSON.stringify(snapshot);
 page('Esporta catalogo','<p id="shareStatus">Preparazione del QR…</p><div class="qr" id="qr"></div><div class="row" id="shareTools"></div>');
 const qr=$('qr'),status=$('shareStatus');
 function draw(value){const q=qrcode(0,'M');q.addData(value);q.make();qr.innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true})}
 if(new TextEncoder().encode(contents).length<=720){draw(contents);status.textContent='Un solo QR contiene il catalogo completo.';return}
 try{
 const bucket=client.storage.from('cm-cataloghi'),path=uid+'/'+crypto.randomUUID()+'.json';
 const uploaded=await bucket.upload(path,new Blob([contents],{type:'application/json'}));if(uploaded.error)throw uploaded.error;
 const signed=await bucket.createSignedUrl(path,86400);if(signed.error)throw signed.error;
 if(!qr.isConnected)return;draw(signed.data.signedUrl);status.textContent='Chi riceve questo QR può leggere la copia del catalogo per 24 ore.';
 action('shareTools','Copia link',()=>navigator.clipboard.writeText(signed.data.signedUrl).then(()=>tell('Link copiato','ok')).catch(()=>tell('Copia non disponibile.')))
 }catch(e){if(!qr.isConnected)return;status.textContent='Esportazione online non disponibile: '+e.message+'. Per la prima configurazione esegui cataloghi_qr.sql su Supabase.';
 action('shareTools','Scarica catalogo completo',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([contents],{type:'application/json'}));a.download='Catalogo_CarloMes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})}
}

function enrich(title){
 const panel=app.querySelector('.panel');
 if(!panel||$('groups'))return;
 const side=document.createElement('aside');
 let heading,rows;
 if($('cameraStatus')){
 heading='Prima della lettura';rows=[['Lettore USB','Punta lo scanner verso il codice e premi il grilletto.'],['Una lettura per volta','Dopo il bip controlla l’articolo sullo schermo.']];
 }else if($('name')){
 heading='Articoli già registrati';rows=db.items.slice(-4).reverse().map(i=>[i.name,describe(i)]);
 if(!rows.length)rows=[['Primo articolo','Scrivi il nome e la sigla del componente. La posizione viene proposta al passaggio successivo.']];
 }else if($('read')||$('steps')){
 heading='Preparazione';rows=$('steps')&&project?project.lines.map(l=>[l.name,l.left?'Ancora da preparare: '+l.left:'Prelievo completato']).slice(0,6):[['Scansiona','Apri il QR del progetto sull’iPad.'],['Raccogli','Segui le posizioni indicate e conferma i prelievi.'],['Da acquistare','Le quantità mancanti compaiono accanto ai componenti.']];
 }else if($('choices')||$('from')||$('list')){
 heading='Posizioni utilizzate';rows=all.map(b=>[box(b),db.items.reduce((n,i)=>n+i.stock[b],0)]).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(r=>[r[0],r[1]+' unità']);if(!rows.length)rows=[['Scaffale vuoto','La prima posizione comparirà dopo il salvataggio.']];
 }else return;
 side.className='context';side.innerHTML='<h3>'+esc(heading)+'</h3>'+rows.map(r=>'<div><b>'+esc(r[0])+'</b><small>'+esc(r[1])+'</small></div>').join('');
 const wrap=document.createElement('div');wrap.className='sectiongrid';panel.before(wrap);wrap.append(panel,side);
}
function awake(){if(!cloudReady)return;
 clearTimeout(standby);
 if(!$('sleep').hidden)return;
 const atHome=app.classList.contains('dashboard')&&!$('settings').open;
 standby=setTimeout(()=>{
 if(writing||$('name')?.dataset.aiBusy)return awake();
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 if(!atHome){home();return}
 $('sleep').hidden=false;$('sleep').focus();
 },1000*(atHome?prefs.sleep:prefs.section))
}
for(const ev of ['pointerdown','keydown','input','wheel','scroll'])document.addEventListener(ev,awake,{capture:true,passive:true});
$('sleep').onclick=()=>{const el=$('sleep');if(el.classList.contains('leaving'))return;el.classList.add('leaving');setTimeout(()=>{el.hidden=true;el.classList.remove('leaving');awake()},800)};
const prefKey='carlomes.inventario.preferenze';
const prefs={triggerIdleSeconds:3,readerMode:'trigger',sounds:true,volume:55,section:60,sleep:300};
try{const p=JSON.parse(localStorage.getItem(prefKey)||'{}');
 if(typeof p.sounds==='boolean')prefs.sounds=p.sounds;
 if(Number.isFinite(p.volume))prefs.volume=Math.max(0,Math.min(100,p.volume));
 if([60,120,300].includes(p.section))prefs.section=p.section;
 if([180,300,600].includes(p.sleep))prefs.sleep=p.sleep;
}catch(_){}
function persist(){ $('audioStatus').textContent='Premi Salva impostazioni per sincronizzare.'}
const melodies={scan:[988],move:[440,659,554],take:[698,523],ok:[587,880],error:[294,220],category:[660,784],home:[784,659,523]};
function unlock(){if(!prefs.sounds)return;try{ctx=ctx||new AudioContext();if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch(_){}}
document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
function sound(kind){if(!prefs.sounds||!ctx||ctx.state!=='running'||!prefs.volume)return;
 melodies[kind].forEach((hz,j)=>{const start=ctx.currentTime+j*.083,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.001,prefs.volume*.0015),start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+.14);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+.15);o.onended=()=>{o.disconnect();g.disconnect()}})}
let lastScan='';
function settings(){stop();const d=$('settings');$('modeContinuous').checked=prefs.readerMode==='continuous';$('modeTrigger').checked=!$('modeContinuous').checked;$('undoSaved').disabled=!undoRecord||undoRecord.revision!==revision;if(!d.open)d.showModal();$('soundOn').checked=prefs.sounds;$('vol').value=prefs.volume;$('level').textContent=prefs.volume+'%';$('idleSection').value=prefs.section;$('idleHome').value=prefs.sleep;$('archive').textContent='Supabase · '+db.items.length+' articoli';$('link').textContent='Importa archivio TXT';$('testResult').textContent=lastScan?'Ultima lettura: '+lastScan:'Nessuna prova in questa sessione.';awake()}
function bindSettings(){
 $('backSettings').onclick=()=>$('settings').close();$('settings').onclose=()=>{stop();awake()};
 $('soundOn').onchange=e=>{prefs.sounds=e.target.checked;unlock();persist();sound('ok')};
 $('vol').oninput=e=>{prefs.volume=Number(e.target.value);$('level').textContent=prefs.volume+'%';persist()};
 $('trySound').onclick=async()=>{if(!prefs.sounds||!prefs.volume){$('audioStatus').textContent='Attiva i suoni e alza il volume per la prova.';return}unlock();try{await ctx.resume();sound('ok');$('audioStatus').textContent='Segnale inviato alle casse.'}catch(_){$('audioStatus').textContent='Audio non disponibile.'}};
 for(const [id,key] of [['idleSection','section'],['idleHome','sleep']])$(id).onchange=e=>{prefs[key]=Number(e.target.value);persist();awake()};
 $('tryScan').onclick=()=>{const r=$('testReader');r.hidden=false;r.value='';r.focus();$('testResult').textContent='In attesa: passa un barcode o un QR e termina con Invio.'};
 $('testReader').onkeydown=e=>{if(e.key!=='Enter'&&e.key!=='Tab')return;e.preventDefault();const r=e.target;if(!r.value.trim())return;lastScan=r.value.trim();$('testResult').textContent='Lettura riuscita: '+lastScan;sound('scan');r.value='';r.hidden=true;$('tryScan').focus()};
 $('link').onclick=()=>$('txtFile').click();
}

bindSettings();
let restoreScan=null;
function openKeys(title,value,accept,numeric=false,live=null,inline=null){
 let text=value, mode=numeric?'num':'abc';
 const d=$('keyboard'), board=inline||$('keys');if(!inline){restoreScan=scanInput;$('keytitle').textContent=title}
 if(inline){const field=$('name');field.addEventListener('ai-name',()=>{text=field.value;paint()})}
 function put(next){text=next.slice(0,inline?100:Infinity);if(live)live(text);paint()}
 function row(){const el=document.createElement('div');board.append(el);return el}
 function key(row,label,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls||'';b.onclick=fn;row.append(b)}
 function paint(){
  board.replaceChildren();if(!inline)$('keyvalue').textContent=text||' ';
  const rows=mode==='num'?['123','456','789','0.-']:mode==='sym'?['1234567890','{}[]":,._-','+/@!?()=;','àèéìòù']:['1234567890','qwertyuiop','asdfghjkl','zxcvbnm'];
  for(const chars of rows){const r=row();for(const c of chars){const letter=inline&&!text?c.toUpperCase():c;key(r,letter,()=>put(text+letter))}}
  const r=row();key(r,mode==='abc'?'#+=':'ABC',()=>{mode=mode==='abc'?'sym':'abc';paint()});
  key(r,'Spazio',()=>put(text+' '),'spaceKey');key(r,'⌫',()=>put(Array.from(text).slice(0,-1).join('')));
  if(!inline)key(r,'Fatto',()=>{d.close();accept(text)})
 }
 paint();if(!inline)d.showModal()
}
$('keyboard').onclose=()=>{if(scanInput&&scanInput===restoreScan)scanInput.focus();restoreScan=null};
function prepareFields(){app.querySelectorAll('select#filter,select#from,select#to').forEach(convertBoxSelect);app.querySelectorAll('input:not([readonly]),textarea:not(.hid):not([readonly])').forEach(el=>{if(el.closest('#auth'))return;el.readOnly=true;el.inputMode='none';const set=v=>{el.value=el.maxLength>0?v.slice(0,el.maxLength):v;el.dispatchEvent(new Event('input',{bubbles:true}))};if(el.id==='name'){const board=document.createElement('div');board.className='inlinekeys';el.after(board);openKeys('',el.value,set,false,set,board);return}const edit=()=>{openKeys(el.labels?.[0]?.textContent||el.getAttribute('aria-label')||el.placeholder||'Inserimento',el.value,set,false,set)};el.onclick=edit;el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();edit()}}})}
new MutationObserver(prepareFields).observe(app,{childList:true,subtree:true});prepareFields();
$('help').onclick=()=>{
 const title=app.querySelector('h2,h1')?.textContent||'Inventario';
 const tips=$('cameraStatus')?'Imposta il lettore USB in modalità tastiera HID con Invio finale e layout italiano come Windows. Attendi il segnale di lettura. Ogni apertura accetta un solo codice.':$('choices')?'Conferma la scatola suggerita per salvare una unità. Se è piena scegli Altro, oppure apri la scelta manuale.':$('from')?'Scegli da quale scatola prendere una unità. Puoi trasferirla oppure registrare il prelievo.':$('steps')?'Segui la posizione indicata per ogni riga. Verifica barcode controlla il pezzo. Conferma prelievo aggiorna il TXT.':$('qr')?'Scansiona il QR e invia il contenuto o il link a ChatGPT.':$('read')?'Leggi con lo scanner il QR del progetto generato con il formato indicato qui. Le quantità mancanti compaiono nella lista acquisti.':$('name')?'Scrivi il nome. Se compare un articolo identico, toccalo per riutilizzare la scheda. Continua per scegliere la scatola.':$('filter')?'Puoi cercare per nome, codice o scatola. Le posizioni mostrano quante unità sono presenti in ciascuna scatola.':$('groups')?'Tocca una scatola per espandere gli articoli. La ricerca controlla tutte le posizioni. Le scorte esaurite sono in fondo.':'Collega la cartella che contiene il TXT. Usa Aggiungi con barcode per le confezioni o Aggiungi a mano per i pezzi sfusi. Ogni conferma aggiorna il file.';
 $('gt').textContent=title;$('gb').textContent=tips;$('guide').showModal()
};$('closeGuide').onclick=()=>$('guide').close();
let batch=null,batchClock;
function startBatch(code){
 page('Carico confezioni','<div class="batchCard"><div id="pulseRing"><strong id="batchCount"></strong></div><div id="limitKeys" class="row" aria-label="Fermati a"></div><p id="batchCode"></p><p id="batchHint">Tieni il codice davanti al lettore per aggiungere un pezzo ogni 2 s. Ritiralo per fermarti.</p><progress id="remaining" max="10"></progress><p id="batchTime"></p><div class="row" id="batchTools"></div></div>');
 const timeoutSeconds=prefs.readerMode==='continuous'?10:prefs.triggerIdleSeconds;
 $('remaining').max=timeoutSeconds;
 batch={timeoutSeconds,continuous:prefs.readerMode==='continuous',code,count:1,lastCountAt:performance.now(),until:Date.now()+timeoutSeconds*1000};$('batchCode').textContent=db.items.find(i=>i.codes.includes(code))?.name||code;
 $('pulseRing').classList.toggle('triggerRing',!batch.continuous);if(!batch.continuous)$('batchHint').textContent='Premi il grilletto una volta per ogni pezzo.';
 const limits=$('limitKeys');limits.textContent='Fermati a ';
 function setGoal(n){batch.goal=n;for(const btn of limits.querySelectorAll('button[data-n]'))btn.setAttribute('aria-pressed',String(+btn.dataset.n===n));if(n&&batch.count>=n)entry(batch.code,batch.count)}
 for(const n of [0,1,2,3,4,5,6,8,10]){const b=action('limitKeys',n?String(n):'Libero',()=>setGoal(n));b.dataset.n=n}
 action('limitKeys','Altro…',()=>openKeys('Fermati a','',value=>{const n=Number(value);if(batch&&Number.isSafeInteger(n)&&n>=batch.count)setGoal(n);else tell('Inserisci un numero almeno pari al conteggio')},true));
 function tick(){
  if(!batch)return;
  if(batch.continuous)$('pulseRing').style.setProperty('--arc',Math.min(360,(performance.now()-batch.lastCountAt)*.18)+'deg');
  for(const btn of limits.querySelectorAll('button[data-n]'))btn.disabled=+btn.dataset.n>0&&+btn.dataset.n<batch.count;
  if(batch.goal)$('batchHint').textContent='Obiettivo · '+batch.goal+' pezzi';
  minus.disabled=batch.count<=1;
  const seconds=(batch.until-Date.now())/1000;
  if(seconds<=0){const {code,count}=batch;entry(code,count);return}
  $('batchCount').textContent=batch.count+(batch.count===1?' pezzo':' pezzi');$('remaining').value=seconds;$('batchTime').textContent='Continua tra '+Math.ceil(seconds)+' s'
 }
 const minus=action('batchTools','−1',()=>{if(batch.count>1){batch.count--;batch.until=Date.now()+batch.timeoutSeconds*1000;tick()}});
 action('batchTools','Fine conteggio',()=>entry(batch.code,batch.count)).className='primary';
 tick();batchClock=setInterval(tick,120)
}

let incoming='';
let lastKeyAt=0;
function idleRead(value){
 const code=value.trim();if(!code)return;
 const cover=$('sleep');cover.hidden=true;cover.classList.remove('leaving');awake();sound('scan');
 if(/^[{\[]/.test(code)){
  try{
   const payload=checkProject(JSON.parse(code));
   if(project){
    page('Progetto già aperto','<p id="activeName"></p><div class="row" id="resolve"></div>');
    $('activeName').textContent=project.name;
    action('resolve','Continua il progetto aperto',plan);
    action('resolve','Metti in coda '+(payload.nome||'progetto'),()=>operation(()=>commit({inbox:[...inbox,payload]}),home));
   }else receive(payload)
  }catch(_){tell('QR progetto non valido. Controlla il contenuto e riprova.')}
  return
 }
 startBatch(code)
}
document.addEventListener('keydown',e=>{
 const picking=!!$('steps');
 if(!cloudReady||(writing&&!picking)||(!toolScanner&&!picking&&!batch&&!app.classList.contains('dashboard'))||document.querySelector('dialog[open]')||(e.ctrlKey||e.altKey)&&!e.getModifierState('AltGraph')||e.metaKey||e.isComposing)return;
 if(e.key==='Enter'||e.key==='Tab'){
  if(!incoming)return;
  e.preventDefault();e.stopImmediatePropagation();const code=incoming;incoming='';if(toolScanner){toolScanner(code);return}if(picking){scanPiece(code);return}if(batch){if(code===batch.code){const now=performance.now();if(batch.continuous&&now-batch.lastCountAt<2000)return;batch.lastCountAt=now;batch.count++;$('pulseRing').animate([{boxShadow:'0 0 0 6px #65efb0'},{boxShadow:'none'}],350);if(batch.goal&&batch.count>=batch.goal){sound('scan');entry(batch.code,batch.count);return}batch.until=Date.now()+batch.timeoutSeconds*1000;sound('scan');$('batchHint').textContent='Confezione aggiunta.'}else{$('batchHint').textContent='Codice diverso ignorato.'}return}idleRead(code);return
 }
 if(e.key.length!==1||e.repeat)return;
 const now=performance.now();if(now-lastKeyAt>1500)incoming='';
 lastKeyAt=now;e.preventDefault();incoming+=e.key
},true);
window.addEventListener('blur',()=>{incoming=''});


