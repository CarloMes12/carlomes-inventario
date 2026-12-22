function ipad(){
 stop();clearTimeout(standby);app.className='console';
 app.innerHTML=document.querySelector('#console-layout').innerHTML;
 const actions=[()=>entry(''),()=>scan(names[2],false,entry),move,()=>catalog(),projectPage,()=>$('txtFile').click()];
 const buttons=[['Aggiungi a mano',4],['Aggiungi con barcode',2],['Sposta o preleva',3],['Apri catalogo',0],['Prepara progetto',1],['Importa articoli TXT',4]];
 buttons.forEach(([label,i],n)=>{const b=action('padActions',label,actions[n]);b.insertAdjacentHTML('afterbegin',icon(i))});
 $('padStock').textContent=db.items.length+' articoli · '+db.items.reduce((s,i)=>s+total(i),0)+' unità';
 $('padProject').textContent=project?project.name:'Nessun progetto attivo';
 $('padQueue').textContent=inbox.length+' in attesa';
 inbox.forEach(p=>{const el=document.createElement('div');el.className='line';el.textContent=p.nome||'Progetto';$('padQueue').append(el)});
 $('padBoxes').innerHTML=all.map(b=>'<button class="boxchip" style="--accent:'+colors[b]+'"><i>'+ (b<10?String(b+1).padStart(2,'0'):'＋')+'</i><b>'+esc(boxes[b])+'</b><small>'+db.items.reduce((s,i)=>s+i.stock[b],0)+' unità</small></button>').join('');
 [...$('padBoxes').children].forEach((el,b)=>el.onclick=()=>catalog(b));
 $('padSettings').onclick=settings;$('padSync').onclick=()=>refresh(true).catch(fail);$('padQR').onclick=()=>$('qrFile').click()
}
