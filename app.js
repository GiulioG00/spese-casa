if(top!==self)throw document.documentElement.remove();
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let C,DENTRO,FUORI,CAT,CHI,SUGG,RIF;const MODO=['Carta','Contanti','Addebito o bonifico','PayPal'];
const SCALA={1:1,2:1,3:1.33,4:1.63,5:1.9},MM=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const p2=n=>String(n).padStart(2,'0'),oggi=()=>{const d=new Date;return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const it=(c,d=0)=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'})+' €';
function cent(s){s=String(s).replace(/[€\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d{1,2})?$/.test(s)?Math.round(+s*100):null}
const persDef=k=>(C.persone.find(x=>k<x[0])||[0,C.personePoi])[1];
let S={v:'aggiungi',f:{cat:'',chi:'',modo:'',id:null,anno:null,dataT:false,chiT:false},anno:+oggi().slice(0,4),mese:oggi().slice(0,7)};
let RR=[],prel={},pers={},fam=[],io=null,tt,busy=false,giro=0;
const sb=supabase.createClient(CFG.url,CFG.key);
const righe=()=>RR;
const quota=k=>1/SCALA[pers[k.slice(5)]||persDef(k)];
const parte=r=>r.chi===CHI[0]?r.cent:r.chi===CHI[1]?r.cent*quota(r.data.slice(0,7)):0;
const dentro=r=>DENTRO.some(x=>x[0]===r.cat),somma=(a,f)=>a.reduce((s,r)=>s+f(r),0);

function scelte(){for(const[id,l]of[['cat',CAT],['chi',CHI],['modo',MODO]]){$(id).innerHTML=l.map(x=>`<button type="button" data-x="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('');
 $(id).onclick=e=>{const x=e.target.dataset.x;if(!x)return;S.f[id]=x;if(id==='chi')S.f.chiT=true;if(id==='cat'&&!S.f.chiT)S.f.chi=SUGG[x]||'';form()}}
 $('chiH').textContent=C.chiHint;$('titR').textContent=C.titolo;$('altriT').textContent=C.altri;$('vociH').textContent=C.vociHint}
$('nav').innerHTML=[['aggiungi','Aggiungi'],['elenco','Elenco'],['riepilogo','Riepilogo'],['contanti','Contanti']].map(x=>`<button data-v="${x[0]}">${x[1]}</button>`).join('');
$('nav').onclick=e=>{if(e.target.dataset.v){S.v=e.target.dataset.v;vista();scrollTo(0,0)}};
$('prel').innerHTML=MM.map((m,i)=>`<div class="p"><label for="pr${i}" style="margin:0">${m}<small id="ps${i}"></small></label><input id="pr${i}" inputmode="decimal" placeholder="0" data-i="${i}"></div>`).join('');
$('pers').innerHTML=MM.map((m,i)=>`<div class="p"><label for="pe${i}" style="margin:0">${m}</label><select id="pe${i}" data-i="${i}">${[2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></div>`).join('');

function form(){for(const id of['cat','chi','modo'])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.x===S.f[id]);
 const m=!!S.f.id;$('tit').textContent=m?'Correggi la spesa':'Nuova spesa';$('salva').textContent=m?'Salva la correzione':'Salva la spesa';$('mod').hidden=!m;$('dataH').hidden=m}
function pulisci(){$('importo').value=$('nota').value='';$('rimb').checked=false;$('data').value=oggi();$('err').textContent='';S.f={cat:'',chi:'',modo:S.f.modo,id:null,anno:null,dataT:false,chiT:false};form()}
$('data').value=oggi();$('data').oninput=()=>S.f.dataT=true;
function toast(t,f){clearTimeout(tt);$('toastT').textContent=t;$('toastB').hidden=!f;$('toastB').onclick=()=>{$('toast').hidden=true;f()};$('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,7000)}
function msg(t){$('stato').hidden=!t;$('statoT').textContent=t||''}
async function fa(p){try{const{error,data}=await p();if(error)throw error;if(Array.isArray(data)&&!data.length)throw{code:'vuoto'};await carica();return true}catch(e){$('err').textContent=e.code==='vuoto'?'Non salvata: la spesa non c\'è più, forse qualcuno l\'ha eliminata.':'Non salvata: manca il collegamento. Riprova tra poco.';toast('Modifica non salvata');carica();return false}}
$('f').onsubmit=async e=>{e.preventDefault();if(busy)return;const c=cent($('importo').value),f=S.f,d=!f.id&&!f.dataT?oggi():$('data').value;
 const er=!c?'Scrivi un importo, per esempio 12,50.':!f.cat?'Scegli che cosa avete comprato.':!f.chi?'Scegli per chi è la spesa.':!f.modo?'Scegli come è stata pagata.':!/^20\d\d-\d\d-\d\d$/.test(d)?'Controlla la data.':'';
 $('err').textContent=er;if(er)return;
 busy=true;$('salva').disabled=true;const r={data:d,cent:$('rimb').checked?-c:c,cat:f.cat,chi:f.chi,modo:f.modo,nota:$('nota').value.trim()};
 const era=f.id,id=era||S.f.nuovo||(S.f.nuovo=crypto.randomUUID());
 const ok=await fa(()=>era?sb.from('spese').update(r).eq('id',era).select('id'):sb.from('spese').upsert({...r,id},{onConflict:'id'}).select('id'));
 busy=false;$('salva').disabled=false;if(!ok)return;pulisci();
 if(era){S.v='elenco';S.mese=d.slice(0,7);S.anno=+d.slice(0,4);vista();toast('Correzione salvata')}else{scrollTo(0,0);toast('Salvata: '+it(r.cent,2)+', '+r.cat,()=>fa(()=>sb.from('spese').delete().eq('id',id).select('id')))}};
$('annulla').onclick=()=>{pulisci();S.v='elenco';vista()};
$('elimina').onclick=async()=>{const{id}=S.f,r=righe().find(x=>x.id===id);if(busy||!r)return;busy=true;const ok=await fa(()=>sb.from('spese').delete().eq('id',id).select('id'));busy=false;if(!ok)return;pulisci();S.v='elenco';vista();toast('Spesa eliminata',()=>fa(()=>sb.from('spese').insert(r).select('id')))};
$('lista').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;const r=righe().find(x=>x.id===b.dataset.id);if(!r)return;
 S.f={cat:r.cat,chi:r.chi,modo:r.modo,id:r.id,anno:r.data.slice(0,4),dataT:true,chiT:true};$('importo').value=(Math.abs(r.cent)/100).toFixed(2).replace('.',',');$('rimb').checked=r.cent<0;$('data').value=r.data;$('nota').value=r.nota||'';$('err').textContent='';form();S.v='aggiungi';vista();scrollTo(0,0)};
document.addEventListener('click',e=>{const{m,a}=e.target.dataset||{};if(m){let[y,n]=S.mese.split('-').map(Number);n+=+m;if(n<1){n=12;y--}if(n>12){n=1;y++}S.mese=y+'-'+p2(n);S.anno=y;vista()}if(a){S.anno+=+a;S.mese=S.anno+S.mese.slice(4);vista()}});
$('cerca').oninput=()=>disegna();
$('prel').onchange=async e=>{const i=+e.target.dataset.i,v=e.target.value.trim(),c=v?cent(v):0;if(c===null){toast('Importo non chiaro: scrivi per esempio 250');return}const mese=S.anno+'-'+p2(i+1)+'-01';await fa(()=>c?sb.from('prelievi').upsert({mese,cent:c}):sb.from('prelievi').delete().eq('mese',mese))};
$('pers').onchange=e=>fa(()=>sb.from('persone').upsert({mese:S.anno+'-'+p2(+e.target.dataset.i+1)+'-01',n:+e.target.value}));

function disegna(){document.querySelectorAll('.anno').forEach(x=>x.textContent=S.anno);const R=righe();
 if(S.v==='elenco'){const[y,n]=S.mese.split('-'),q=$('cerca').value.trim().toLowerCase(),all=R.filter(r=>r.data.startsWith(S.mese)),l=all.filter(r=>!q||[r.cat,r.chi,r.modo,r.nota].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.data.localeCompare(a.data)||b.creato_il.localeCompare(a.creato_il));
  $('mese').textContent=MM[n-1]+' '+y;$('meseT').textContent=all.length?all.length+(all.length===1?' spesa':' spese')+', '+it(somma(all,r=>r.cent),2)+' in tutto':(pronto===S.anno?'Nessuna spesa in questo mese':'Carico le spese');
  $('lista').innerHTML=l.map(r=>`<button class="row" data-id="${esc(r.id)}"><span>${esc(r.cat)}</span><b>${it(r.cent,2)}</b><small>${+r.data.slice(8)} ${MM[r.data.slice(5,7)-1]}, ${esc(r.chi)}, ${esc(r.modo)}${nome(r.autore)}${r.nota?'. '+esc(r.nota):''}</small></button>`).join('')||`<p class="hint">${pronto!==S.anno?'Un momento.':q?'Nessuna spesa trovata.':'Le spese che aggiungi compaiono qui. Toccandone una la correggi o la elimini.'}</p>`}
 if(S.v==='riepilogo'){const G=R.filter(dentro),K=MM.map((_,i)=>S.anno+'-'+p2(i+1)),M=K.map(k=>somma(G.filter(r=>r.data.startsWith(k)),parte)),T=M.reduce((a,b)=>a+b,0),mx=Math.max(...M,RIF*100/12);
  const ch=K.map((k,i)=>k<oggi().slice(0,7)&&R.some(r=>r.data.startsWith(k))?i:-1).filter(i=>i>=0),rit=ch.length>2?ch.reduce((s,i)=>s+M[i],0)/ch.length*12:null;
  $('tot').textContent=it(T);$('barra').style.width=Math.max(0,Math.min(100,T/RIF))+'%';
  $('ritmo').textContent='su un riferimento di '+it(RIF*100)+'. '+(rit===null?'Il ritmo annuo compare dopo tre mesi chiusi con spese.':'A questo ritmo l\'anno chiude a '+it(rit)+', '+it(Math.abs(rit-RIF*100))+(rit>RIF*100?' sopra.':' sotto.'));
  $('mesi').innerHTML=M.map((v,i)=>`<div class="m"><span>${MM[i].slice(0,3)}</span><span class="t"><i style="width:${Math.max(0,v/mx*100)}%"></i></span><span>${it(v)}</span></div>`).join('')+'<p class="hint">Il riferimento equivale a '+it(RIF*100/12)+' al mese.</p>';
  $('voci').innerHTML=DENTRO.map(([c,s])=>[c,s,somma(G.filter(r=>r.cat===c),parte)]).sort((a,b)=>b[2]-a[2]).map(([c,s,v])=>`<div class="c"><span>${esc(c)}</span><span><b>${it(v)}</b></span><small>${s?'stima annua '+it(s*100):'finora pagata soprattutto in contanti, senza stima'}</small></div>`).join('');
  const com=somma(G.filter(r=>r.chi===CHI[1]),r=>r.cent-parte(r));
  $('figli').innerHTML=[...CHI.slice(2).map(n=>[n,somma(R.filter(r=>r.chi===n),r=>r.cent)]),['Loro parte delle spese comuni',com]].map(([c,v])=>`<div class="c"><span>${esc(c)}</span><span><b>${it(v)}</b></span></div>`).join('');
  $('fuori').innerHTML=FUORI.map(([c,s])=>`<div class="c"><span>${esc(c)}</span><span><b>${it(somma(R.filter(r=>r.cat===c),r=>r.cent))}</b></span>${s?`<small>stima annua ${it(s*100)}</small>`:''}</div>`).join('');
  K.forEach((k,i)=>{const e=$('pe'+i);if(document.activeElement!==e)e.value=pers[p2(i+1)]||persDef(k)})}
 if(S.v==='contanti'){let P=0,Q=0;MM.forEach((_,i)=>{const k=p2(i+1),p=prel[k]||0,c=somma(R.filter(r=>r.modo==='Contanti'&&r.data.startsWith(S.anno+'-'+k)),r=>r.cent),e=$('pr'+i);if(p){P+=p;Q+=c}
   if(document.activeElement!==e)e.value=p?(p/100).toLocaleString('it-IT',{useGrouping:false}):'';$('ps'+i).textContent=p||c?it(c)+' segnati'+(p?', mancano '+it(Math.max(0,p-c)):''):''});
  $('conT').textContent=P?it(Q)+' segnati su '+it(P)+' prelevati ('+Math.round(Q/P*100)+'%)':'Nessun prelievo segnato quest\'anno'}}
function vista(){for(const b of $('nav').children){const s=b.dataset.v===S.v;$('v-'+b.dataset.v).hidden=!s;b.setAttribute('aria-pressed',s)}if(caricato!==S.anno){RR=[];prel={};pers={};carica()}disegna()}
let caricato=null,pronto=null;const nome=u=>{const f=fam.find(x=>x.user_id===u);return f?', segnata da '+esc(f.nome):''};
const vuole=async q=>{const{data,error}=await q;if(error)throw error;return data};
async function carica(){const Y=S.anno,g=++giro;caricato=Y;try{const da=Y+'-01-01',al=Y+'-12-31',T=[];
  const[p,n]=await Promise.all([vuole(sb.from('prelievi').select().gte('mese',da).lte('mese',al)),vuole(sb.from('persone').select().gte('mese',da).lte('mese',al))]);
  for(let i=0;;i+=1000){const x=await vuole(sb.from('spese').select().gte('data',da).lte('data',al).order('data').order('id').range(i,i+999));T.push(...x);if(x.length<1000)break}
  if(g!==giro)return;RR=T;pronto=Y;prel=Object.fromEntries(p.map(x=>[x.mese.slice(5,7),x.cent]));pers=Object.fromEntries(n.map(x=>[x.mese.slice(5,7),x.n]));msg('');disegna()
 }catch(e){if(g===giro)msg('Non riesco a leggere il registro: controlla la connessione. Le cifre possono non essere aggiornate.')}}
setInterval(()=>{if(io&&!document.hidden)carica()},60000);document.addEventListener('visibilitychange',()=>{if(io&&!document.hidden)carica()});
function disegnaFam(){$('fam').innerHTML=fam.map(f=>`<div class="c"><span>${esc(f.nome)}</span><span>${f.admin?'gestisce gli inviti':''}</span></div>`).join('');$('invB').hidden=!fam.some(f=>f.user_id===io&&f.admin)}
$('invG').onclick=async()=>{const n=$('invN').value.trim();if(!n){toast('Scrivi il nome della persona');return}const{data,error}=await sb.rpc('crea_invito',{p_nome:n});if(error){toast('Invito non creato');return}$('invL').textContent=location.origin+location.pathname+'#invito='+data;$('invR').hidden=false;$('invN').value=''};
$('invC').onclick=()=>navigator.clipboard.writeText($('invL').textContent).then(()=>toast('Link copiato'),()=>toast('Copia il link a mano'));
$('esci').onclick=async()=>{await sb.auth.signOut({scope:'local'});location.reload()};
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
async function avvia(){const{data:{session}}=await sb.auth.getSession();if(!session||codice){entra();return}
 let c;try{c=await vuole(sb.from('impostazioni').select('cfg'));fam=await vuole(sb.from('famiglia').select().order('creato_il'))}catch{msg('Non riesco a collegarmi. Controlla la connessione e riapri l\'app.');return}
 if(!c.length){await sb.auth.signOut({scope:'local'});entra();$('entraE').textContent='Questo accesso non fa parte della famiglia.';return}
 io=session.user.id;C=c[0].cfg;DENTRO=C.dentro;FUORI=C.fuori;CAT=[...DENTRO,...FUORI].map(x=>x[0]);CHI=C.chi;SUGG=C.sugg;RIF=C.rif;
 $('pw').value='';$('entra').hidden=true;document.querySelector('main').hidden=document.querySelector('nav').hidden=false;scelte();disegnaFam();form();vista()}
avvia();
}
