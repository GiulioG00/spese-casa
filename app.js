if(top!==self)throw document.documentElement.remove();
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let C,ALTRE,CAT,CHI,SUGG;const MODO=['Carta','Contanti','Addebito o bonifico','PayPal'];
const MM=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const p2=n=>String(n).padStart(2,'0'),oggi=()=>{const d=new Date;return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const it=(c,d=0)=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'})+' €';
function cent(s){s=String(s).replace(/[€\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(s)?Math.round(+s*100):null}

let S={v:'aggiungi',f:{cat:'',chi:'',modo:'',id:null,anno:null,dataT:false,chiT:false},anno:+oggi().slice(0,4),mese:oggi().slice(0,7)};
let RR=[],prel={},fam=[],io=null,tt,busy=false,giro=0;
const sb=supabase.createClient(CFG.url,CFG.key,{global:{fetch:(u,o={})=>fetch(u,{...o,signal:o.signal||AbortSignal.timeout(15000)})}});
const leggi=(k,d)=>{try{return JSON.parse(localStorage.getItem('spese-casa:'+k))??d}catch{return d}},scrivi=(k,v)=>{try{localStorage.setItem('spese-casa:'+k,JSON.stringify(v));return true}catch{return false}};
// Le spese nuove entrano prima in una coda sul telefono, poi partono verso il database.
const coda=()=>leggi('coda',[]).filter(r=>r.autore===io),metti=r=>scrivi('coda',[...leggi('coda',[]).filter(x=>x.id!==r.id),r]),togliCoda=id=>scrivi('coda',leggi('coda',[]).filter(x=>x.id!==id));
let invio=null,MOD=[],fisseG=null,rotto=false;
function invia(){return invio||(invio=(async()=>{try{for(let r;r=coda().find(x=>!x.errore);){const{error}=await sb.from('spese').upsert(r,{onConflict:'id'});
  if(error){if(!/^2[23]/.test(error.code||''))return false;metti({...r,errore:true});continue}
  const ora=coda().find(x=>x.id===r.id);if(ora&&JSON.stringify(ora)===JSON.stringify(r))togliCoda(r.id)}return true}catch{return false}finally{invio=null}})())}
async function togli(id){if(invio)await invio;if(!coda().some(x=>x.id===id))return fa(()=>sb.from('spese').delete().eq('id',id).select('id'));
 togliCoda(id);disegna();sb.from('spese').delete().eq('id',id).then(()=>carica(),()=>{});return true}
const righe=()=>{const c=coda();return[...RR.filter(r=>!c.some(x=>x.id===r.id)),...c.filter(r=>r.data.startsWith(S.anno+'-')).map(r=>({...r,attesa:true}))]};
const somma=(a,f)=>a.reduce((s,r)=>s+f(r),0);

function scelte(){for(const[id,l]of[['cat',CAT],['chi',CHI],['modo',MODO]]){$(id).innerHTML=l.map(x=>`<button type="button" data-x="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('');
 $(id).onclick=e=>{const x=e.target.dataset.x;if(!x)return;S.f[id]=x;if(id==='cat')S.piu=false;if(id==='chi')S.f.chiT=true;if(id==='cat'&&!S.f.chiT)S.f.chi=SUGG[x]||'';form()}}
 $('chiH').textContent=C.chiHint;}
$('nav').innerHTML=[['aggiungi','Aggiungi'],['elenco','Elenco'],['riepilogo','Riepilogo'],['contanti','Contanti']].map(x=>`<button data-v="${x[0]}">${x[1]}</button>`).join('');
$('nav').onclick=e=>{if(e.target.dataset.v){S.v=e.target.dataset.v;vista();scrollTo(0,0)}};
$('prel').innerHTML=MM.map((m,i)=>`<div class="p"><label for="pr${i}" style="margin:0">${m}<small id="ps${i}"></small></label><input id="pr${i}" inputmode="decimal" placeholder="0" data-i="${i}"></div>`).join('');

$('piu').onclick=()=>{S.piu=!S.piu;form()};
// In vista le categorie di tutti i giorni; le altre stanno dietro un pulsante, tranne quella scelta.
function form(){const cb=$('cat');cb.querySelector('[data-v]')?.remove();if(S.f.cat&&!CAT.includes(S.f.cat))cb.insertAdjacentHTML('beforeend',`<button type="button" data-v="1" data-x="${esc(S.f.cat)}">${esc(S.f.cat)}</button>`);
 for(const b of cb.children)b.hidden=!S.piu&&ALTRE.includes(b.dataset.x)&&b.dataset.x!==S.f.cat;$('piu').hidden=!ALTRE.length;$('piu').textContent=S.piu?'Mostra meno':'Altre categorie';$('piu').setAttribute('aria-expanded',!!S.piu);
 for(const id of['cat','chi','modo'])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.x===S.f[id]);
 const m=!!S.f.id;$('tit').textContent=m?'Correggi la spesa':'Nuova spesa';$('salva').textContent=m?'Salva la correzione':'Salva la spesa';$('mod').hidden=!m;$('freqB').hidden=m;for(const b of $('freq').children)b.setAttribute('aria-pressed',b.dataset.f===S.f.mod);$('dataH').hidden=m}
function pulisci(){S.piu=false;$('importo').value=$('nota').value='';$('rimb').checked=false;$('data').value=oggi();$('err').textContent='';S.f={cat:'',chi:'',modo:S.f.modo,id:null,anno:null,dataT:false,chiT:false};form()}
$('data').value=oggi();$('data').oninput=()=>S.f.dataT=true;
let nt=0;
function toast(t,f){nt++;clearTimeout(tt);$('toastT').textContent=t;$('toastB').hidden=!f;$('toastB').onclick=()=>{$('toast').hidden=true;f()};$('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,7000)}
function msg(t){$('stato').hidden=!t;$('statoT').textContent=t||''}
async function fa(p,E='err'){try{const{error,data}=await p();if(error)throw error;if(Array.isArray(data)&&!data.length)throw{code:'vuoto'};await carica();return true}catch(e){$(E).textContent=e.code==='vuoto'?'Non salvata: non c\'è più, forse qualcuno l\'ha eliminata.':'Non salvata: manca il collegamento. Riprova tra poco.';toast('Modifica non salvata');carica();return false}}
$('f').onsubmit=async e=>{e.preventDefault();if(busy)return;const c=cent($('importo').value),f=S.f,d=!f.id&&!f.dataT?oggi():$('data').value;
 const er=!c?'Scrivi un importo, per esempio 12,50.':!f.cat?'Scegli che cosa avete comprato.':!f.chi?'Scegli per chi è la spesa.':!f.modo?'Scegli come è stata pagata.':!/^20\d\d-\d\d-\d\d$/.test(d)?'Controlla la data.':'';
 $('err').textContent=er;if(er)return;
 busy=true;$('salva').disabled=true;const r={data:d,cent:$('rimb').checked?-c:c,cat:f.cat,chi:f.chi,modo:f.modo,nota:$('nota').value.trim()};
 const era=f.id,id=era||S.f.nuovo||(S.f.nuovo=crypto.randomUUID()),c0=coda().find(x=>x.id===era);
 const dopo=()=>{busy=false;$('salva').disabled=false;pulisci();if(era){S.v='elenco';S.mese=d.slice(0,7);S.anno=+d.slice(0,4);vista()}else scrollTo(0,0)},testo=era?'Correzione salvata':'Salvata: '+it(r.cent,2)+', '+r.cat,indietro=era?null:()=>togli(id);
 if((!era||c0)&&metti({...r,id,autore:io,creato_il:c0?c0.creato_il:new Date().toISOString()})){dopo();disegna();toast(testo,indietro);const n=nt;
  const ok=await Promise.race([invia(),new Promise(x=>setTimeout(x,4000))]);if(!ok&&nt===n)toast('Salvata sul telefono. Parte appena torna la rete.',indietro);carica();return}
 const ok=await fa(()=>era?sb.from('spese').update(r).eq('id',era).select('id'):sb.from('spese').upsert({...r,id},{onConflict:'id'}).select('id'));
 if(!ok){busy=false;$('salva').disabled=false;return}dopo();toast(testo,indietro)};
$('annulla').onclick=()=>{pulisci();S.v='elenco';vista()};
$('elimina').onclick=async()=>{const{id}=S.f,r=righe().find(x=>x.id===id);if(busy||!r)return;busy=true;const ok=await togli(id);busy=false;if(!ok)return;const{attesa,errore,...x}=r;pulisci();S.v='elenco';vista();toast('Spesa eliminata',()=>{metti({...x,autore:x.autore||io});disegna();carica()})};
$('lista').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;const r=righe().find(x=>x.id===b.dataset.id);if(!r)return;
 S.f={cat:r.cat,chi:r.chi,modo:r.modo,id:r.id,anno:r.data.slice(0,4),dataT:true,chiT:true};$('importo').value=(Math.abs(r.cent)/100).toFixed(2).replace('.',',');$('rimb').checked=r.cent<0;$('data').value=r.data;$('nota').value=r.nota||'';$('err').textContent='';form();S.v='aggiungi';vista();scrollTo(0,0)};
document.addEventListener('click',e=>{const{m,a}=e.target.dataset||{};if(m){let[y,n]=S.mese.split('-').map(Number);n+=+m;if(n<1){n=12;y--}if(n>12){n=1;y++}S.mese=y+'-'+p2(n);S.anno=y;vista()}if(a){S.anno+=+a;S.mese=S.anno+S.mese.slice(4);vista()}});
$('cerca').oninput=()=>disegna();
$('prel').onchange=async e=>{const i=+e.target.dataset.i,v=e.target.value.trim(),c=v?cent(v):0;if(c===null){toast('Importo non chiaro: scrivi per esempio 250');return}const mese=S.anno+'-'+p2(i+1)+'-01';await fa(()=>c?sb.from('prelievi').upsert({mese,cent:c}):sb.from('prelievi').delete().eq('mese',mese))};

function disegna(){document.querySelectorAll('.anno').forEach(x=>x.textContent=S.anno);const R=righe();
 if(S.v==='elenco'){const[y,n]=S.mese.split('-'),q=$('cerca').value.trim().toLowerCase(),all=R.filter(r=>r.data.startsWith(S.mese)),l=all.filter(r=>!q||[r.cat,r.chi,r.modo,r.nota].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.data.localeCompare(a.data)||b.creato_il.localeCompare(a.creato_il));
  $('mese').textContent=MM[n-1]+' '+y;$('meseT').textContent=all.length?all.length+(all.length===1?' spesa':' spese')+', '+it(somma(all,r=>r.cent),2)+' in tutto':(pronto===S.anno?'Nessuna spesa in questo mese':rotto?'Elenco non disponibile senza rete':'Carico le spese');
  $('lista').innerHTML=l.map(r=>`<button class="row" data-id="${esc(r.id)}"><span>${esc(r.cat)}</span><b>${it(r.cent,2)}</b><small>${+r.data.slice(8)} ${MM[r.data.slice(5,7)-1]}, ${esc(r.chi)}, ${esc(r.modo)}${r.attesa?(r.errore?', <b>non accettata: toccala e correggila</b>':', <b>in attesa di rete</b>'):r.auto?', segnata in automatico':nome(r.autore)}${r.nota?'. '+esc(r.nota):''}</small></button>`).join('')||`<p class="hint">${pronto!==S.anno?(rotto?'Le spese già inviate ricompaiono appena torna la rete.':'Un momento.'):q?'Nessuna spesa trovata.':'Le spese che aggiungi compaiono qui. Toccandone una la correggi o la elimini.'}</p>`}
 if(S.v==='riepilogo'){const M=MM.map((_,i)=>somma(R.filter(r=>r.data.startsWith(S.anno+'-'+p2(i+1))),r=>r.cent)),mx=Math.max(1,...M);
  $('tot').textContent=it(somma(R,r=>r.cent),2);$('totN').textContent=pronto!==S.anno?(rotto?'Senza rete vedi solo le spese in attesa':'Carico le spese'):R.length?R.length+(R.length===1?' spesa segnata':' spese segnate')+' nell\'anno':'Nessuna spesa segnata nell\'anno';
  $('mesi').innerHTML=M.map((v,i)=>`<div class="m"><span>${MM[i].slice(0,3)}</span><span class="t"><i style="width:${Math.max(0,v/mx*100)}%"></i></span><span>${it(v)}</span></div>`).join('');
  const el=(id,k,l)=>$(id).innerHTML=[...new Set([...l,...R.map(r=>r[k])])].map(n=>[n,somma(R.filter(r=>r[k]===n),r=>r.cent)]).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="c"><span>${esc(n)}</span><span><b>${it(v,2)}</b></span></div>`).join('');
  el('voci','cat',[]);if(!R.length)$('voci').innerHTML='<p class="hint">Qui compaiono le categorie usate.</p>';el('perchi','chi',CHI)}
 if(S.v==='contanti'){let P=0,Q=0;MM.forEach((_,i)=>{const k=p2(i+1),p=prel[k]||0,c=somma(R.filter(r=>r.modo==='Contanti'&&r.data.startsWith(S.anno+'-'+k)),r=>r.cent),e=$('pr'+i);if(p){P+=p;Q+=c}
   if(document.activeElement!==e)e.value=p?(p/100).toLocaleString('it-IT',{useGrouping:false}):'';$('ps'+i).textContent=p||c?it(c)+' segnati'+(p?', mancano '+it(Math.max(0,p-c)):''):''});
  $('conT').textContent=P?it(Q)+' segnati su '+it(P)+' prelevati ('+Math.round(Q/P*100)+'%)':'Nessun prelievo segnato quest\'anno'}}
function vista(){for(const b of $('nav').children){const s=b.dataset.v===S.v;$('v-'+b.dataset.v).hidden=!s;b.setAttribute('aria-pressed',s)}$('v-modelli').hidden=S.v!=='modelli';if(caricato!==S.anno){RR=[];prel={};carica()}disegna()}
let caricato=null,pronto=null;const nome=u=>{const f=fam.find(x=>x.user_id===u);return f?', segnata da '+esc(f.nome):''};
const vuole=async q=>{const{data,error}=await q;if(error)throw error;return data};
async function carica(){const Y=S.anno,g=++giro;caricato=Y;try{if(!navigator.onLine)throw 0;if(coda().some(x=>!x.errore))await invia();if(fisseG!==oggi()){const g0=oggi(),{error}=await sb.rpc('segna_fisse');if(!error)fisseG=g0}const da=Y+'-01-01',al=Y+'-12-31',T=[];
  const[p,mo]=await Promise.all([vuole(sb.from('prelievi').select().gte('mese',da).lte('mese',al)),vuole(sb.from('modelli').select().order('creato_il').order('nome'))]);MOD=mo;ricorda();frequenti();if(S.v==='modelli')elencoMod();
  for(let i=0;;i+=1000){const x=await vuole(sb.from('spese').select().gte('data',da).lte('data',al).order('data').order('id').range(i,i+999));T.push(...x);if(x.length<1000)break}
  if(g!==giro)return;RR=T;pronto=Y;prel=Object.fromEntries(p.map(x=>[x.mese.slice(5,7),x.cent]));rotto=false;const k=coda();msg(k.some(x=>x.errore)?'Una spesa non è stata accettata. La trovi nell\'Elenco: toccala per correggerla.':k.length?attese(k.length):'');disegna()
 }catch(e){if(g===giro&&io){rotto=true;const k=coda().length;msg(k?attese(k):'Non riesco a collegarmi. Puoi segnare le spese lo stesso: partono appena torna la rete.');disegna()}}}
const attese=n=>(n===1?'Una spesa è salvata sul telefono e parte':n+' spese sono salvate sul telefono e partono')+' appena torna la rete.';
const ricorda=()=>scrivi('memoria',{io,cfg:C,fam,mod:MOD});
addEventListener('online',()=>{if(io)carica()});

// Spese frequenti e fisse
const OGNI={1:'ogni mese',2:'ogni 2 mesi',3:'ogni 3 mesi',6:'ogni 6 mesi',12:'ogni anno'},dit=d=>+d.slice(8)+' '+MM[d.slice(5,7)-1]+' '+d.slice(0,4);
function frequenti(){$('freq').innerHTML=MOD.filter(m=>m.tipo==='frequente').map(m=>`<button type="button" data-f="${esc(m.id)}" aria-pressed="${S.f.mod===m.id}">${esc(m.nome)}</button>`).join('')}
$('freq').onclick=e=>{const m=MOD.find(x=>x.id===e.target.dataset.f);if(!m)return;const prima=MOD.find(x=>x.id===S.f.mod);S.f.cat=m.cat;S.f.chi=m.chi;S.f.chiT=true;if(m.modo)S.f.modo=m.modo;const n=$('nota');if(!n.value||prima&&n.value===prima.nome)n.value=m.nome;
 const i=$('importo');if(prima&&prima.cent&&cent(i.value)===prima.cent)i.value='';if(!i.value&&m.cent)i.value=eur(m.cent);S.f.mod=m.id;form();i.focus()};
const eur=c=>(c/100).toFixed(2).replace('.',',');
function elencoMod(){for(const[t,id]of[['frequente','mFreq'],['fissa','mFis']]){const l=MOD.filter(m=>m.tipo===t);$(id).innerHTML=l.map(m=>{const fin=t==='fissa'&&m.fine&&m.prossima>m.fine;return`<button class="row" data-id="${esc(m.id)}"><span>${esc(m.nome)}</span><b>${m.cent?it(m.cent,2):''}</b><small>${esc(m.cat)}, ${esc(m.chi)}${m.modo?', '+esc(m.modo):''}${t==='fissa'?'. '+(fin?'Finita il '+dit(m.fine):'Prossima il '+dit(m.prossima)+', '+OGNI[m.ogni]):''}</small></button>`}).join('')||'<p class="hint">Ancora nessuna.</p>'}}
let M0=null;
function apriMod(m){M0=m;S.v='modelli';vista();const x=m.tipo==='fissa';$('mL').hidden=true;$('mF').hidden=false;$('mT').textContent=(m.id?'Modifica ':'Nuova ')+(x?'spesa fissa':'spesa frequente');$('mNome').value=m.nome||'';$('mCent').value=m.cent?eur(m.cent):'';$('mCentH').hidden=x;
 $('mCat').innerHTML='<option value="">Scegli</option>'+[...CAT,...m.cat&&!CAT.includes(m.cat)?[m.cat]:[]].map(c=>`<option>${esc(c)}</option>`).join('');$('mChi').innerHTML='<option value="">Scegli</option>'+CHI.map(c=>`<option>${esc(c)}</option>`).join('');$('mModo').innerHTML=`<option value="">${x?'Scegli':'Lo stesso dell\'ultima spesa'}</option>`+MODO.map(c=>`<option>${esc(c)}</option>`).join('');
 $('mCat').value=m.cat||'';$('mChi').value=m.chi||'';$('mModo').value=m.modo||'';$('mFissa').hidden=!x;$('mData').value=m.prossima||'';$('mOgni').value=m.ogni||1;$('mFine').value=m.fine||'';$('mDel').hidden=!m.id;$('mErr').textContent='';scrollTo(0,0)}
function apriElencoMod(){M0=null;S.v='modelli';$('mL').hidden=false;$('mF').hidden=true;elencoMod();vista();scrollTo(0,0)}
$('gest').onclick=apriElencoMod;$('mBack').onclick=()=>{S.v='aggiungi';vista();scrollTo(0,0)};$('mAnn').onclick=apriElencoMod;
$('mNF').onclick=()=>apriMod({tipo:'frequente'});$('mNX').onclick=()=>apriMod({tipo:'fissa'});
$('mFreq').onclick=$('mFis').onclick=e=>{const b=e.target.closest('[data-id]'),m=b&&MOD.find(x=>x.id===b.dataset.id);if(m)apriMod(m)};
$('mCat').onchange=()=>{if(!$('mChi').value)$('mChi').value=SUGG[$('mCat').value]||''};
$('mF').onsubmit=async e=>{e.preventDefault();if(busy)return;const x=M0.tipo==='fissa',v=$('mCent').value.trim(),c=v?cent(v):null,p=$('mData').value,f=$('mFine').value||null,r={tipo:M0.tipo,nome:$('mNome').value.trim(),cent:c,cat:$('mCat').value,chi:$('mChi').value,modo:$('mModo').value||null};
 const er=!r.nome?'Scrivi un nome, per esempio Benzina.':(v||x)&&!c?'Scrivi un importo, per esempio 12,50.':!r.cat?'Scegli che cosa.':!r.chi?'Scegli per chi.':x&&!r.modo?'Scegli come viene pagata.':x&&!(p>='2026-01-01'&&p<='2099-12-31')?'Controlla la data della prossima volta.':x&&f&&f<p&&p!==M0.prossima?'La fine viene prima della prossima volta.':'';
 $('mErr').textContent=er;if(er)return;if(x)Object.assign(r,{prossima:p,giorno:p===M0.prossima&&M0.giorno||+p.slice(8),ogni:+$('mOgni').value,fine:f});
 busy=true;fisseG=null;const id=M0.id,ok=await fa(()=>id?sb.from('modelli').update(r).eq('id',id).select('id'):sb.from('modelli').insert(r).select('id'),'mErr');busy=false;if(ok){apriElencoMod();toast(x&&p<=oggi()?'Salvata. Quelle già scadute sono nell\'Elenco.':'Salvata')}};
$('mDel').onclick=async()=>{if(busy)return;busy=true;const m=M0,ok=await fa(()=>sb.from('modelli').delete().eq('id',m.id).select('id'),'mErr');busy=false;if(ok){apriElencoMod();toast('Eliminata',()=>{fisseG=null;fa(()=>sb.from('modelli').insert(m).select('id'))})}};
$('faiF').onclick=()=>daSpesa('frequente');$('faiX').onclick=()=>daSpesa('fissa');
function daSpesa(tipo){const r=righe().find(x=>x.id===S.f.id);if(!r)return;const m={tipo,nome:(r.nota||r.cat).slice(0,60),cat:r.cat,chi:r.chi,modo:r.modo};
 if(tipo==='fissa'){m.cent=Math.abs(r.cent);m.ogni=1;m.giorno=+r.data.slice(8);let[y,n]=r.data.split('-').map(Number);do{if(++n>12){n=1;y++}m.prossima=y+'-'+p2(n)+'-'+p2(Math.min(m.giorno,new Date(y,n,0).getDate()))}while(m.prossima<=oggi())}
 pulisci();apriMod(m)}
setInterval(()=>{if(io&&!document.hidden)carica()},60000);document.addEventListener('visibilitychange',()=>{if(io&&!document.hidden)carica()});
function disegnaFam(){$('fam').innerHTML=fam.map(f=>`<div class="c"><span>${esc(f.nome)}</span><span>${f.admin?'gestisce gli inviti':''}</span></div>`).join('');$('invB').hidden=!fam.some(f=>f.user_id===io&&f.admin)}
$('invG').onclick=async()=>{const n=$('invN').value.trim();if(!n){toast('Scrivi il nome della persona');return}const{data,error}=await sb.rpc('crea_invito',{p_nome:n});if(error){toast('Invito non creato');return}$('invL').textContent=location.origin+location.pathname+'#invito='+data;$('invR').hidden=false;$('invN').value=''};
$('invC').onclick=()=>navigator.clipboard.writeText($('invL').textContent).then(()=>toast('Link copiato'),()=>toast('Copia il link a mano'));
$('esci').onclick=async()=>{if(coda().length){toast('Ci sono spese non ancora inviate. Esci quando torna la rete.');return}localStorage.removeItem('spese-casa:memoria');await sb.auth.signOut({scope:'local'});location.reload()};
$('csv').onclick=async()=>{const q=s=>{s=String(s??'');if(/^[=+@-]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const t='\ufeffData;Importo;Categoria;Per chi;Pagato con;Nota\r\n'+righe().sort((a,b)=>a.data.localeCompare(b.data)).map(r=>[r.data,(r.cent/100).toFixed(2).replace('.',','),q(r.cat),q(r.chi),q(r.modo),q(r.nota)].join(';')).join('\r\n');
 const u=URL.createObjectURL(new Blob([t],{type:'text/csv'})),l=document.createElement('a');l.href=u;l.download='spese-'+S.anno+'.csv';l.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};

let codice=(location.hash.match(/^#invito=([0-9a-f]{48})$/)||[])[1]||null;if(codice)history.replaceState(null,'',location.pathname);
function entra(){document.querySelector('main').hidden=document.querySelector('nav').hidden=true;$('entra').hidden=false;
 $('entraP').textContent=codice?'Sei stato invitato. Scegli con quale email e password entrare.':'Entra con la tua email e la tua password.';$('entraB').textContent=codice?'Crea l\'accesso':'Entra';$('pwH').hidden=!codice;$('entraH').hidden=!!codice;$('pw').autocomplete=codice?'new-password':'current-password'}
const ERR={invito:'Questo invito è scaduto o è già stato usato. Fattene mandare un altro.',email:'Controlla l\'email.',password:'Password troppo semplice: almeno 10 caratteri, non una parola comune.',email_usata:'Questa email ha già un accesso.'};
$('ef').onsubmit=async e=>{e.preventDefault();if($('entraB').disabled)return;const email=$('email').value.trim(),password=$('pw').value;$('entraE').textContent='';$('entraB').disabled=true;
 try{if(codice){const r=await fetch(CFG.url+'/functions/v1/invito',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify({codice,email,password})});if(!r.ok){const j=await r.json().catch(()=>({}));$('entraE').textContent=ERR[j.errore]||'Non riuscito. Riprova tra poco.';return}codice=null}
  const{error}=await sb.auth.signInWithPassword({email,password});if(error){entra();$('entraE').textContent=error.code==='invalid_credentials'?'Email o password non corrette.':'Non riesco a collegarmi. Riprova tra poco.';return}
  await avvia()}catch{$('entraE').textContent='Non riesco a collegarmi. Riprova tra poco.'}finally{$('entraB').disabled=false}};
function parti(m){io=m.io;fam=m.fam;MOD=m.mod||[];cfg(m.cfg);caricato=null;$('pw').value='';$('entra').hidden=true;document.querySelector('main').hidden=document.querySelector('nav').hidden=false;disegnaFam();frequenti();form();vista()}
function cfg(c){C=c;ALTRE=C.altreCat||[];CAT=C.cat?[...C.cat,...ALTRE]:[...C.dentro,...C.fuori].map(x=>x[0]);CHI=C.chi;SUGG=C.sugg;scelte()}
const fuori=()=>{io=null;msg('');try{localStorage.removeItem('spese-casa:memoria')}catch{}entra()};
// Se il telefono è già entrato una volta, l'app parte subito con quello che ricorda e verifica l'accesso dopo.
async function avvia(){const m=codice?null:leggi('memoria',null);if(m)parti(m);
 const{data:{session},error}=await sb.auth.getSession();
 if(!session||codice){if(!codice&&error?.name==='AuthRetryableFetchError'){if(!m)msg('Non riesco a collegarmi. Controlla la connessione e riapri l\'app.');return}fuori();return}
 let c,f;try{c=await vuole(sb.from('impostazioni').select('cfg'));f=await vuole(sb.from('famiglia').select().order('creato_il'))}catch{if(!m)msg('Non riesco a collegarmi. Controlla la connessione e riapri l\'app.');return}
 if(!c.length){await sb.auth.signOut({scope:'local'});fuori();$('entraE').textContent='Questo accesso non fa parte della famiglia.';return}
 const u=session.user.id;if(m&&m.io===u){fam=f;disegnaFam();if(JSON.stringify(c[0].cfg)!==JSON.stringify(C)){cfg(c[0].cfg);form()}disegna()}else parti({io:u,cfg:c[0].cfg,fam:f});ricorda()}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
avvia();
}
