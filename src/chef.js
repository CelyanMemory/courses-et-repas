/* Le chef : il marche dans sa cuisine, écoute (sur l'appareil, sans bip), répond à voix haute et tient à jour aliments, courses et repas */
const ou=t=>' '+norm(t).replace(/[^a-z0-9]+/g,' ').trim()+' ',rac=w=>w.length>3?w.replace(/[sx]$/,''):w;
const NB={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,douze:12};
const enListe=id=>Object.entries(items).filter(([,x])=>!x.done&&fid(x.name)===id),liste2=(l,m='et')=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' '+m+' '+l.at(-1),bas=s=>s?s[0].toLowerCase()+s.slice(1):'';
function dico(){const D=new Map(),a=(t,id)=>{const k=ou(t).trim().split(' ').map(rac).join(' ');if(k&&!D.has(k))D.set(k,id)};
  Object.entries(allFoods()).forEach(([i,x])=>a(x.name,i));Object.entries(AUTRES).forEach(([n,l])=>l.split(',').forEach(t=>a(t,fid(n))));MAISON.forEach(x=>x.d.forEach(t=>a(t,fid(x.n))));
  Object.values(items).forEach(x=>a(x.name,fid(x.name)));return D}
const nomDe=id=>allFoods()[id]?.name||Object.values(items).find(x=>fid(x.name)===id)?.name||id;
const CMD=new RegExp(['(?<retire>\\b(?:enleve[rz]?|enlevez|retire[rz]?|supprime[rz]?|raye[rz]?|pas besoin|(?:veux|veut|faut) (?:pas|plus))\\b)','(?<vide>(?<!en )\\bplus (?:de|d|du|aucune?)\\b|\\bpas (?:de|d)\\b|\\bmanque(?:nt)?\\b|\\b(?:fini|termine) (?:le|la|les|l)\\b)','(?<ajoute>\\b(?:r?ajoute[rz]?|achete[rz]?|veux|veut|voudrais|faut|faudrait|besoin|prends|prendre|note[rz]?|mets|mettre)\\b)','(?<ai>\\b(?:j ai|on a|y a|reste|restent|avons|voila|trouve)\\b)'].join('|'),'g');
/* Lit une phrase : chaque produit prend l'action du dernier verbe dit avant lui */
function lirePhrase(t){const s=ou(t),D=dico(),T=[],re=/\S+/g;let m;while(m=re.exec(s))T.push({w:m[0],r:rac(m[0]),p:m.index});
  const V=[...s.matchAll(CMD)].map(x=>({p:x.index,f:x.index+x[0].length,a:Object.keys(x.groups).find(k=>x.groups[k])})),P=[];
  for(let i=0;i<T.length;i++)for(let n=Math.min(5,T.length-i);n;n--){const id=D.get(T.slice(i,i+n).map(x=>x.r).join(' '));if(!id||(T[i].w==='mais'&&!/^(du|de|le|d)$/.test(T[i-1]?.w||'')))continue;
    const av=T.slice(Math.max(0,i-4),i).map(x=>x.w).join(' ')+' ',q=/(?:^| )(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze) (?:(kilos?|kg|grammes?|g|litres?|l|tranches?|paquets?|sacs?|sachets?|boites?|bouteilles?|pots?|packs?|bidons?|rouleaux?|flacons?|tubes?|barquettes?|plaquettes?|boules?|tetes?) (?:de |d |du )?)?$/.exec(av);
    P.push({id,p:T[i].p,f:T[i+n-1].p+T[i+n-1].w.length,n:q?NB[q[1]]||+q[1]:0,u:q?.[2]||'',a:V.filter(v=>v.f<=T[i].p).at(-1)?.a||''});i+=n-1;break}
  const fin=/\b(?:est|sont|c est) (?:fini|finis|finies?|termine|terminee?s?|vides?)\b/.exec(s);if(fin)P.forEach(x=>{if(x.p<fin.index)x.a='vide'});
  return{s,P,V}}
/* Ce qui suit un verbe et n'est pas un produit connu */
function inconnus({s,P,V}){if(!V.length)return[];let t=s;[...P,...V].sort((a,b)=>b.p-a.p).forEach(x=>{t=t.slice(0,x.p)+' , '+t.slice(x.f)});
  return t.slice(Math.min(...V.map(v=>v.p))).split(/,|\b(?:du|de|des|de la|d|un|une|le|la|les|l|et|puis|aussi|avec|a|au|moi|me|nous|encore|ca|dans|sur|liste|courses|aux?|unk|s il|te|vous|plait|paquets?|boites?|sacs?|bouteilles?|plus|pas|ai|il|on|n|y|j|je|ne|deux|trois|quatre|six)\b/).map(x=>x.trim()).filter(x=>x.length>2&&x.split(' ').length<4)}
function quantite({id,n,u}){const p=PAQ[id],g=/^(kilo|kg)/.test(u)?1000:/^g/.test(u)?1:0;if(g)return n*g+' g';if(/^(litre|l$)/.test(u))return p?.u==='cl'?n*100+' cl':n+' l';if(/^tranche/.test(u))return n+' tranche'+(n>1?'s':'');
  const nu=!u&&n<2?0:n;if(DEFAUT[id])return String(nu||1);if(!nu)return'';if(p&&(u||p.u))return(nu*p.t+' '+p.u).trim();return u?nu+' '+u:String(nu)}
/* Comme lot(), mais rend aussi les aliments dans leur état d'avant */
let defaire=null,guide=false;
function geste(f){const af={...foods},it={...items},d=lot(f),mf=[...new Set([...Object.keys(af),...Object.keys(foods)])].filter(k=>foods[k]!==af[k]);const u=()=>{d();Object.keys(it).filter(k=>!items[k]).forEach(k=>put('items',k,it[k]));mf.forEach(k=>put('foods',k,af[k]||null))};defaire=u;return u}
const oter=id=>enListe(id).forEach(([k])=>put('items',k,null));
const avoir=(id,nom)=>{if(allFoods()[id])setFood(id,true);else addFood(nom||nomDe(id));oter(id)};
const marquer=(id,x)=>{if(allFoods()[id])setFood(id,false);if(!enListe(id).length)addItem(nomDe(id),x?quantite(x):DEFAUT[id]?'1':'',allFoods()[id]?.rayon)};

const SC=$('scene'),CH=$('chef'),FB=$('fab');let rappelK='';
let mode='',attente=null,courant=null,dernier='',dernierT=0,retires=new Set(),idees=[],ideeSlot='',dejaDit=[],oreille=null,veut=false,muet=false,parle=0,coupe=0,pauseD=false,tour=0;
/* Promenade : positions en unités de la scène (sa hauteur en fait 9,6) */
const unite=()=>SC.clientHeight/9.6,POT=2.6;let cx=-3,pasT=0;
const posture=c=>{CH.className=c+(CH.dataset.g?' g':'')};
function aller(x,suite){const d=Math.abs(x-cx),ms=Math.max(300,d*430);if(d<.3)return suite();CH.dataset.g=x<cx?'1':'';posture('walk');CH.style.transition=`transform ${ms}ms linear`;cx=x;CH.style.transform=`translateX(${x*unite()}px)`;clearTimeout(pasT);pasT=setTimeout(()=>{CH.dataset.g='';suite()},ms)}
const calme=matchMedia('(prefers-reduced-motion:reduce)');
function flaner(){clearTimeout(pasT);if(!SC.clientHeight){pasT=setTimeout(flaner,1500);return}if(veut||mode||calme.matches)return posture('idle');if(document.hidden){pasT=setTimeout(flaner,3000);return}
  const l=Math.max(2,Math.min(13,SC.clientWidth/unite()/2-2.4));if(Math.random()<.4)aller(POT,()=>{posture('cook');pasT=setTimeout(flaner,7000+Math.random()*6000)});else aller((Math.random()*2-1)*l,()=>{posture('idle');pasT=setTimeout(flaner,2500+Math.random()*4500)})}
const poser=()=>{CH.style.transition='none';CH.style.transform=`translateX(${cx*unite()}px)`};addEventListener('resize',poser);
const venir=()=>{clearTimeout(pasT);if(!SC.clientHeight)return;if(Math.abs(cx)>4||cx>-.5)aller(-2.6,()=>posture(parle?'talk':'idle'));else posture(parle?'talk':'idle')};

/* Parole */
const voixFr=()=>{const l=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^fr/i.test(v.lang)),f=l.filter(v=>/fr[-_]FR/i.test(v.lang));return(f.length?f:l).find(v=>/thomas|henri|paul|claude|nicolas|daniel|homme|\bmale|frd|frb|vlf/i.test(v.name))||f[0]||l[0]};
const U20='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' '),D10=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
const lettres=n=>{if(n<20)return U20[n];if(n<100){const d=Math.floor(n/10),u=d===7||d===9?n-d*10+10:n%10;return D10[d]+(u?(u===1||u===11)&&d<8?' et '+U20[u]:' '+U20[u]:d===8?'s':'')}if(n<1000){const c=Math.floor(n/100),s=n%100;return(c>1?U20[c]+' ':'')+'cent'+(s?' '+lettres(s):'')}if(n<1e4){const m=Math.floor(n/1000),s=n%1000;return(m>1?U20[m]+' ':'')+'mille'+(s?' '+lettres(s):'')}return String(n)};
const oral=t=>t.replace(/\(environ [^)]*\)/g,'').replace(/(^|[,:;] |et )1 (kg|boîte|bouteille|plaquette|barquette|tête|boule|bûche)/g,(_,a,b)=>a+(b==='kg'?'un kilo':'une '+b)).replace(/(\d+) ?kg\b/g,(_,n)=>n==='1'?'un kilo':n+' kilos').replace(/(\d) ?g\b/g,'$1 grammes').replace(/(\d) ?cl\b/g,'$1 centilitres').replace(/ ?°C\b/g,' degrés').replace(/c\. à s\./g,'cuillères à soupe').replace(/c\. à c\./g,'cuillères à café').replace(/(\d+),5/g,'$1 et demi').replace(/\d+/g,n=>lettres(+n)).replace(/[«»"]/g,' ').replace(/\s*[(:]\s*/g,', ').replace(/\)/g,'').replace(/\s+([,.])/g,'$1').replace(/\s+/g,' ').trim();
/* La voix du chef (voix/chef/parole.js) est faite sur l'appareil. En attendant qu'elle soit téléchargée, ou si elle échoue, c'est la voix de l'appareil qui parle */
const VC={w:null,n:0,pret:false,hs:false,mem:new Map(),att:new Map(),el:new Audio(),fin:null},SILENCE='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQgAAAAAAAAAAAAAAA==';
function voixOn(){if(VC.w||VC.hs)return VC.w;try{VC.w=new Worker('voix/chef/parole.js');VC.w.onerror=e=>{e.preventDefault?.();VC.hs=true;VC.pret=false;VC.att.forEach(f=>f(null));VC.att.clear()};
    VC.w.onmessage=({data:d})=>{if(d.pret){VC.pret=true;return}if(d.err&&d.t===undefined&&d.i===undefined){VC.hs=true;return}if(d.wav){VC.mem.set(d.t,d.wav);if(VC.mem.size>40)VC.mem.delete(VC.mem.keys().next().value)}const f=VC.att.get(d.i);VC.att.delete(d.i);f?.(d.wav||null)};VC.w.postMessage({chauffe:1,n:0,prep:1})}catch{VC.hs=true}return VC.w}
let numV=0;const fabriquer=(t,prep)=>VC.mem.has(t)?Promise.resolve(VC.mem.get(t)):new Promise(ok=>{const i=++numV;VC.att.set(i,ok);VC.w.postMessage({t,i,n:VC.n,prep})});
const phrases=t=>(oral(t).match(/[^.!?;]+[.!?;]*/g)||[]).map(x=>x.trim()).filter(x=>/\p{L}/u.test(x)).flatMap(x=>{if(x.length<130)return[x];const o=[];x.split(/(?<=,)\s/).forEach(p=>{if(o.length&&(o.at(-1)+' '+p).length<110)o[o.length-1]+=' '+p;else o.push(p)});return o});
const preparer=t=>{if(VC.pret)phrases(t).forEach(x=>fabriquer(x,1))};
function taire(){VC.n++;VC.w?.postMessage({stop:1,n:VC.n});VC.el.onended=VC.el.onerror=null;VC.el.pause();window.speechSynthesis?.cancel();const f=VC.fin;VC.fin=null;f?.()}
const debloquer=()=>{voixOn();try{if(VC.el.paused){VC.el.src=SILENCE;VC.el.play().catch(()=>{})}}catch{}};
const appareil=t=>new Promise(ok=>{if(!window.speechSynthesis)return setTimeout(ok,900);const u=new SpeechSynthesisUtterance(t),v=voixFr();u.lang='fr-FR';if(v)u.voice=v;u.pitch=.85;u.rate=1;u.onend=u.onerror=ok;speechSynthesis.speak(u);setTimeout(ok,2500+t.length*110)});
function prononcer(t){const n=VC.n,L=phrases(t);return new Promise(ok=>{VC.fin=ok;(async()=>{
    if(VC.pret){const S=L.map(x=>fabriquer(x));for(let i=0;i<L.length;i++){const b=await Promise.race([S[i],new Promise(r=>setTimeout(r,i?15000:9000))]);if(n!==VC.n)return;
        const lu=b&&await new Promise(r=>{const e=VC.el,url=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));e.src=url;const f=v=>{URL.revokeObjectURL(url);r(v)};e.onended=()=>f(true);e.onerror=()=>f(false);e.play().catch(()=>f(false))});if(n!==VC.n)return;
        if(!lu){await appareil(L.slice(i).join(' '));break}}}
    else await appareil(L.join(' '));if(n===VC.n){VC.fin=null;ok()}})()})}
function dire(t,o={}){bulle('');FB.classList.remove('q');$('cdit').textContent=t;taire();const k=parle=++tour;if(!o.ouvert)muet=true;if(!CH.classList.contains('walk'))posture('talk');
  return new Promise(ok=>{let fait=false;const fin=()=>{if(fait)return;fait=true;if(k===parle){parle=0;if(!CH.classList.contains('walk'))posture('idle');setTimeout(()=>{if(!parle)muet=false},o.ouvert?0:350)}ok()};
    if(o.muet)return fin();prononcer(t).then(fin)})}
function bulle(t){$('bulle').textContent=t;$('bulle').hidden=!t}
function choixPuces(){}
const DEBUT=[['Que faire à manger ?','idée'],['Dire ce que j\'ai dans le placard','placard'],['Préparer ma liste','prépare ma liste']];

/* Écoute : le moteur vocal de l'appareil, avec les mots de la cuisine et de la maison */
function grammaire(){const F=`j'ai|on a|il y a|il reste|il y a aussi|il n'y a plus de|je n'ai plus de|on n'a plus de|mais plus de|pas de|ajoute|ajoute ça|rajoute|enlève|enlève ça|retire|supprime|je veux|je voudrais|il faut|il me faut|il manque|on a besoin de|achète|qu'est-ce que je peux faire à manger|qu'est-ce qu'on peut faire à manger|qu'est-ce qu'on mange ce soir|qu'est-ce qu'on mange à midi|qu'est-ce qu'on mange demain midi|qu'est-ce qu'on mange demain soir|une idée de repas|une idée de repas sans viande|une idée de repas avec du poisson|proposez moi un repas|un repas rapide|autre chose|une autre idée|une autre recette|prépare ma liste|lis ma liste|ma liste de courses|vide la liste|la première|la deuxième|la troisième|mets la première ce soir|mets la deuxième demain midi|mets la troisième demain soir|ce soir|à midi|demain midi|demain soir|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|midi|soir|sois intelligent|sois intelligent pour les courses|réfléchis aux courses|aide moi à réfléchir|ouvre le planning|montre le planning|ouvre les courses|montre la liste de courses|ouvre mes recettes|ouvre mes aliments|ouvre l'assistant|fais le point sur le placard|fais le point sur les ingrédients|on fait le point|on ouvre le placard|dans le placard|dans le frigo|qu'est-ce que j'ai|on a fini de manger|le repas est fait|comment on fait|la recette|on commence la recette|change le repas|annule|attends|continue|suivant|répète|stop|c'est bon merci|c'est bon|c'est tout|merci|au revoir|oui|oui d'accord|non|non merci|rien|il reste de tout|tout|est fini|est vide|sont finis|et|un|une|deux|trois|quatre|cinq|six|dix|un kilo de|deux kilos de|un litre de|un paquet de|deux paquets de|un sac de|deux sacs de|une boîte de|deux boîtes de|une bouteille de|deux bouteilles de|un pot de|du|de la|des|de|le|la|les|l'`.split('|');
  const N=[...Object.values(allFoods()).map(x=>x.name),...Object.values(AUTRES).flatMap(x=>x.split(',')),...MAISON.flatMap(x=>x.d),...Object.values(items).map(x=>x.name)].map(x=>x.toLowerCase().replace(/’/g,"'").replace(/-/g,' ').replace(/[^a-zà-ÿœ' ]/g,' ').trim()).filter(Boolean);
  const G=new Set(F);N.forEach(n=>{const pl=/[sx]$/.test(n.split(' ')[0])&&!/^(riz|maïs|jus|pois$)/.test(n);G.add(n);(pl?['des ','les ']:['du ','de la ','le ','la ']).forEach(a=>G.add(a+n));G.add('plus de '+n)});return JSON.stringify([...G,'[unk]'])}
function sourd(){const e=oreille;oreille=null;clearTimeout(silence);if(e){e.flux?.getTracks().forEach(t=>t.stop());e.noeud?.disconnect();try{e.rec?.remove()}catch{}e.ctx?.close().catch(()=>{})}etatMic()}
const etatMic=()=>{const on=!!(oreille?.pret||G?.pret);window.__occupe=veut;const q=(b,moi)=>{b.classList.toggle('ecoute',moi&&on);b.classList.toggle('attend',moi&&veut&&!on)},chef=veut&&!G,gem=veut&&!!G;$('cmic').textContent=!chef?'Parler avec le chef':on?'Terminer':'Le chef arrive…';$('gmic').textContent=!gem?'Parler avec Gemini':on?'Terminer':'Gemini arrive…';
  q($('cmic'),chef);q(FB,chef);q($('gmic'),gem);q($('fabg'),gem);SC.classList.toggle('ecoute',on);FB.setAttribute('aria-label',chef?'Terminer la conversation avec le chef':'Parler avec le chef');$('fabg').setAttribute('aria-label',gem?'Terminer la conversation avec Gemini':'Parler avec Gemini')};
let silence;const veiller=()=>{clearTimeout(silence);silence=setTimeout(()=>{if(veut&&!parle&&mode!=='debrief')finir(true)},90000)};
async function tendre(){if(!veut||G||oreille||P||document.hidden)return;const e=oreille={},fini=()=>oreille!==e;etatMic();
  try{e.ctx=new(window.AudioContext||window.webkitAudioContext)();const f=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(fini()){f.getTracks().forEach(t=>t.stop());return}e.flux=f;
    const m=await moteur();if(fini())return;await e.ctx.resume();const k=e.rec=new m.KaldiRecognizer(e.ctx.sampleRate,grammaire());k.setWords(true);let tampon=[];
    k.on('partialresult',x=>{const t=x.result.partial||'';if(fini()||!t)return;if(mode==='debrief'&&/enlève|retire|supprime|ajoute|rajoute|stop|attends/.test(t)){if(!coupe){coupe=Date.now();taire()}}if(!muet&&!parle||coupe)$('cvous').textContent='« '+t.replace(/\[unk\]/g,'…')+' »'});
    k.on('result',x=>{const t=(x.result.text||'').trim(),B=tampon;tampon=[];if(fini()||!t)return;veiller();
      if(/\[unk\]/.test(t)&&lirePhrase(t).V.length&&mode!=='debrief'&&!attente){const r=new m.KaldiRecognizer(e.ctx.sampleRate);let vu=false;r.on('result',y=>{if(vu||fini())return;vu=true;const l=(y.result.text||'').trim();try{r.remove()}catch{}entendre(t.replace(/\[unk\]/g,' ').trim(),lirePhrase(l))});B.forEach(b=>r.acceptWaveform(b));r.retrieveFinalResult();return}
      entendre(t.replace(/\[unk\]/g,' ').trim())});
    const src=e.ctx.createMediaStreamSource(f),n=e.noeud=e.ctx.createScriptProcessor(4096,1,1);n.onaudioprocess=x=>{if(fini()||muet)return;const b=x.inputBuffer;try{k.acceptWaveform(b)}catch{}const c=e.ctx.createBuffer(1,b.length,b.sampleRate);c.copyToChannel(b.getChannelData(0),0);tampon.push(c);if(tampon.length>140)tampon.shift()};src.connect(n);n.connect(e.ctx.destination);
    e.pret=true;etatMic();veiller()}
  catch(x){if(fini())return;veut=false;sourd();toast(x?.name==='NotAllowedError'||x?.name==='NotFoundError'?"Le chef ne vous entend pas : autorisez le micro pour cette appli.":"Le chef n'arrive pas à écouter. La première fois, il faut Internet.")}}
function ouvrir(t,choix){venir();const d=t?dire(t,{choix}):Promise.resolve();return d}
function parlerAuChef(e){if(G?.parole&&e?.currentTarget===CH){G.couper();G.muetJ=true;G.libreA=0;return}if(veut){const g=!!G;finir(true);if(!g||e?.currentTarget===CH)return}const k=rappelK;rappelK='';k&&meals[k]?lancer('bilan',k,meals[k]):lancer('libre')}
const gemPret=()=>{if($('pmic').hidden)toast('Il faut un micro pour parler avec Gemini.');else if(!cleGem())toast('Collez d\'abord la clé Gemini dans l\'onglet Assistant.');else if(!gemOK())toast('Gemini n\'est pas disponible pour le moment. Parlez avec le chef.');else return true;return false};
function parlerAGemini(){if(veut){const g=!!G;finir(true);if(g)return}if(gemPret())appeler('libre')}
function finir(doux){veut=false;mode='';guide=false;attente=null;coupe=0;raccrocher();sourd();taire();parle=0;muet=false;$('cvous').textContent='';flaner()}

/* Repas */
const JS=J.map(x=>x.toLowerCase());
function creneau(s){const[n0,s0]=nextMeal(),d=new Date();let n=n0,q=s0;const j=JS.findIndex(x=>s.includes(' '+x+' '));if(j>=0){n=(j-((d.getDay()+6)%7)+7)%7;q='soir'}if(/ demain /.test(s)){n=1;q='soir'}if(/ (ce )?soir /.test(s)){q='soir';if(j<0&&!/ demain /.test(s))n=0}if(/ midi /.test(s)){q='midi';if(j<0&&!/ demain /.test(s))n=d.getHours()<14?0:1}return iso(plus(d,n))+'_'+q}
const quand=id=>{const[d,s]=id.split('_'),t=iso(new Date());return d===t?(s==='soir'?'ce soir':'à midi'):d===iso(plus(new Date(),1))?'demain '+s:dayname(d).toLowerCase()+' '+s};
const manquants=m=>(m.ingredients||[]).filter(manque);
async function idee(s,F=[]){const neuf=/ autre | change /.test(s);if(!neuf)dejaDit=[];if(!neuf||/ (soir|midi|demain) /.test(s))ideeSlot=creneau(s);
  const v=/ sans viande | vegetar/.test(s)?'sans':/ poisson /.test(s)?'poisson':/ viande /.test(s)?'viande':'',o=choix({max:999,deja:dejaDit,...(v?{viande:v}:{}),...(/ rapide| vite /.test(s)?{tim:'20'}:{})}),avec=r=>F.every(f=>r.ingredients.some(x=>fid(x.nom)===f)),neufs=l=>l.filter(r=>avec(r)&&!dejaDit.includes(r.titre));
  const A=neufs(proposer({...o,strict:true})).slice(0,3),L=[...A,...neufs(proposer(o)).filter(r=>!A.some(a=>a.titre===r.titre))].slice(0,3);idees=L;dejaDit.push(...L.map(r=>r.titre));
  if(!L.length){idees=[];return dire(neuf?'Je n\'ai plus d\'autre idée avec ces choix.':'Je ne trouve pas de recette avec ces choix.')}
  attente={t:'idee'};const mq=r=>{const m=manquants(r);return m.length?` (il manque : ${liste2(m.slice(0,3).map(x=>bas(x.nom)))}${m.length>3?' et d\'autres choses':''})`:''};
  const debut=A.length===L.length?'Avec ce que vous avez : ':A.length?'Je vous propose : ':foodNames(true).length?'Rien de complet avec vos aliments, mais en faisant quelques courses : ':'Je ne connais pas encore vos aliments. En attendant : ';
  return dire(debut+liste2(L.map(r=>r.titre+mq(r)),'ou')+`. Laquelle je mets pour ${quand(ideeSlot)} ?`,{choix:[...L.map((r,i)=>[r.titre,['la première','la deuxième','la troisième'][i]]),['Une autre idée','une autre idée']]})}
function choisir(s){const i=/ premiere? /.test(s)?0:/ deuxieme | seconde? /.test(s)?1:/ troisieme | derniere? /.test(s)?2:/ (oui|d accord|celle la|ca marche) /.test(s)&&idees.length===1?0:idees.findIndex(r=>{const w=ou(r.titre).trim().split(' ').filter(x=>x.length>3),n=w.filter(x=>s.split(' ').map(rac).includes(rac(x))).length;return n&&n>=Math.min(2,w.length)});return idees[i]?i:-1}
function prendre(i,s){const r=idees[i];if(/ (soir|midi|demain) /.test(s)||JS.some(j=>s.includes(' '+j+' ')))ideeSlot=creneau(s);const vieux=meals[ideeSlot]?.title,m=manquants(r);attente=null;
  const u=geste(()=>place(ideeSlot,frais(r),+$('ppl').value||2,true));toast('Repas ajouté',u);const gd=guide;guide=false;if(gd)attente={t:'cuisine',k:ideeSlot};return dire(`Très bon choix ! ${r.titre}, c'est noté pour ${quand(ideeSlot)}${vieux&&vieux!==r.titre?', à la place de '+vieux:''}.`+(m.length?` J'ajoute aux courses : ${liste2(m.map(x=>bas(x.nom)))}.`:'')+(gd?' La recette est enregistrée dans vos recettes. On la fait tout de suite, pas à pas ?':''))}
/* Un article enlevé des courses mais prévu dans un repas : soit il y en a à la maison, soit le repas change */
const touches=()=>{const nk=nextKey();return Object.keys(meals).filter(k=>k>=nk&&manquants(meals[k]).some(x=>retires.has(fid(x.nom)))).sort()};
function verifierRepas(){retires=new Set([...retires].filter(i=>!enListe(i).length&&!allFoods()[i]?.on));const B=touches();if(!B.length){retires.clear();return null}
  const n=[...retires].filter(i=>B.some(k=>meals[k].ingredients.some(x=>fid(x.nom)===i))).map(i=>bas(nomDe(i)));attente={t:'maison'};return dire(`Enlevé : ${liste2(n)}. Mais c'était prévu pour : ${liste2(B.slice(0,3).map(k=>meals[k].title+', '+quand(k)))}. Vous en avez déjà à la maison ?`,{choix:[['Oui, j\'en ai','oui'],['Non, change le repas','non']]})}
function changerRepas(){const B=touches(),nk=nextKey(),have=[...new Set([...foodNames(true),...restants().map(x=>x.name)])],M=menuSemaine(B.length,choix({have,strict:true,deja:Object.keys(meals).filter(k=>k>=nk).map(k=>meals[k].title)}));retires.clear();
  if(!M.length)return dire('Je n\'ai pas trouvé de repas de remplacement avec vos aliments. Je laisse le planning comme il est.');
  const u=geste(()=>M.forEach((r,i)=>place(B[i],r,+$('ppl').value||2,false)));toast('Repas mis à jour',u);return dire('J\'ai changé le planning : '+liste2(M.map((r,i)=>r.titre+' '+quand(B[i])))+'.'+(M.length<B.length?' Le reste demande encore des courses.':''))}
/* Après un repas : qu'est-ce qui est terminé ? */
let bilans={};
const dernierRepas=()=>{const nk=nextKey(),h=iso(plus(new Date(),-1));return Object.keys(meals).filter(k=>k<nk&&k>=h&&meals[k].ingredients?.length).sort().at(-1)};
const noterBilan=k=>{if(!k)return;bilans={...Object.fromEntries(Object.entries(bilans).slice(-12)),[k]:1};setting('bilan',{fait:bilans})};
function bilan(k,m=meals[k],o={}){const I=(m?.ingredients||[]).filter(x=>!/^(sel|poivre|eau)\b/.test(norm(x.nom))).map(x=>fid(x.nom));if(!I.length)return dire('Je ne connais pas les ingrédients de ce repas. Dites-moi ce qui est terminé, et je le mets aux courses.');mode='';attente={t:'bilan',k,I};
  return dire(`Après ${m.title||m.titre}, est-ce qu'un de ces aliments est terminé : ${liste2(I.map(i=>bas(nomDe(i))),'ou')} ?`,{...o,choix:[...I.map(i=>['Plus de '+bas(nomDe(i)),'plus de '+nomDe(i)]),['Il reste de tout','il reste de tout']]})}
function rappel(){if(!ready||veut||mode||attente||P||document.querySelector('dialog[open]'))return;const k=dernierRepas();if(!k||bilans[k]||rappelK===k)return;rappelK=k;bulle('J\'ai une question sur le dernier repas. Touchez-moi !');FB.classList.add('q')}

/* La liste dictée article par article ; on peut le couper à tout moment */
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
async function debrief(){tab('list');mode='debrief';attente=null;retires.clear();pauseD=false;coupe=0;venir();const lus=new Set(),moi=debrief.n=(debrief.n||0)+1,la=()=>mode==='debrief'&&debrief.n===moi;
  const ordre=()=>parRayon(restants()).flatMap(x=>x[1]).filter(x=>!lus.has(fid(x.name)));const n=restants().length;
  await dire(n?`Votre liste a ${n} article${n>1?'s':''}. Coupez-moi pour dire « ajoute » ou « enlève ».`:'La liste est vide. Dites-moi ce qu\'il vous faut.',{ouvert:true});
  while(la()){while(la()&&(coupe||pauseD)){if(coupe&&Date.now()-coupe>6000)coupe=0;await attendre(150)}if(!la())return;
    const x=ordre()[0];if(!x)break;courant=fid(x.name);lus.add(courant);debrief.lus=lus;const y=ordre()[0];if(y)setTimeout(()=>la()&&preparer(ligne(y).replace(' : ',', ')+'.'),50);await dire(ligne(x).replace(' : ',', ')+'.',{ouvert:true});if(!coupe)await attendre(1300)}
  if(!la())return;courant=null;await apresListe()}
async function apresListe(){mode='';const nk=nextKey(),M=new Map();toBuy().forEach(([i])=>{if(!retires.has(i))M.set(i,nomDe(i))});Object.keys(meals).filter(k=>k>=nk).forEach(k=>manquants(meals[k]).forEach(x=>{const i=fid(x.nom);if(!enListe(i).length&&!retires.has(i))M.set(i,x.nom)}));
  const v=verifierRepas();if(v){attente.apres=true;return v}
  if(M.size){attente={t:'manque',I:[...M]};return dire(`Il vous manque aussi, d'après vos repas et vos aliments : ${liste2([...M.values()].slice(0,8).map(bas))}${M.size>8?', et '+(M.size-8)+' autres':''}. Je les ajoute ?`,{choix:[['Oui, ajoute','oui'],['Non','non']]})}
  return bilanListe()}
const bilanListe=()=>{const n=restants().length;dernier='ajoute';dernierT=Date.now();return dire(n?`Et zou ! La liste est prête, avec ${n} article${n>1?'s':''}. Il vous faut autre chose ?`:'La liste est vide. Il vous faut quelque chose ?',{choix:[['Non, c\'est tout','c\'est tout']]})};

/* Pages de l'appli, que le chef peut afficher sans arrêter la conversation */
const NOMS={assistant:'Assistant',plan:'Planning',list:'Courses',recettes:'Mes recettes',aliments:'Mes aliments'};
const pageDe=p=>/planning|semaine|repas prevu/.test(p)?'plan':/course|liste/.test(p)?'list':/recette/.test(p)?'recettes':/aliment|ingredient|placard|frigo/.test(p)?'aliments':/assistant|accueil|cuisine/.test(p)?'assistant':'';
function allerPage(v,jour){document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(v==='plan'){const d=jour?from(jour):new Date();week=plus(d,-((d.getDay()+6)%7));draw()}tab(v)}
const parRayonAliments=on=>Object.fromEntries(R.map(r=>[r,Object.values(allFoods()).filter(x=>x.on===on&&(R.includes(x.rayon)?x.rayon:'Divers')===r).map(x=>x.name)]).filter(x=>x[1].length));
function pointPlacard(){const E=Object.entries(parRayonAliments(true));allerPage('aliments');mode='placard';return dire(E.length?'Voici ce que j\'ai de noté. '+E.map(([r,l])=>r+' : '+liste2(l.map(bas))).join('. ')+'. Qu\'est-ce qui a changé ?':'Je n\'ai rien de noté. Dites-moi ce qu\'il y a dans le placard.')}
/* Une idée de repas demandée en parlant : Gemini prend la main s'il est disponible */
function penser(t,s,F){if(!gemOK()||guide)return idee(s,F);finir(true);return lancer('idee','',t)}
/* Comprendre et agir */
const oui=s=>/ (oui|ouais|d accord|vas y|ok|bien sur|volontiers) /.test(s),non=s=>/ (non|rien|aucun|aucune|pas la peine) /.test(s)||/ reste de tout /.test(s);
function agir(Ps){const fait={ai:[],vide:[],ajoute:[],retire:[]},deja=[],absent=[];
  const u=geste(()=>Ps.forEach(x=>{const n=bas(nomDe(x.id));if(x.a==='ai'){avoir(x.id);fait.ai.push(n)}else if(x.a==='vide'){marquer(x.id,x);fait.vide.push(n)}
    else if(x.a==='ajoute'){const q=quantite(x),la=enListe(x.id).length;if(la&&!x.n){deja.push(n);return}addItem(nomDe(x.id),q,allFoods()[x.id]?.rayon);retires.delete(x.id);debrief.lus?.add(x.id);const a=achat(nomDe(x.id),q);fait.ajoute.push(n+(a?', '+a:''))}
    else if(x.a==='retire'){if(!enListe(x.id).length){absent.push(n);return}oter(x.id);retires.add(x.id);fait.retire.push(n)}}));
  const maj=t=>grand(t),t=[fait.ai.length&&maj(liste2(fait.ai))+' : noté dans vos aliments.',fait.vide.length&&`Plus de ${liste2(fait.vide)} : c'est dans les courses.`,fait.ajoute.length&&maj(liste2(fait.ajoute))+' : ajouté.',fait.retire.length&&maj(liste2(fait.retire))+' : enlevé.',deja.length&&maj(liste2(deja))+' : déjà dans la liste.',absent.length&&maj(liste2(absent))+" : ce n'est pas dans la liste."].filter(Boolean).join(' ');
  if(Object.values(fait).some(l=>l.length))toast('Mis à jour',u);return t}
async function entendre(t,libre){if(!t||!ready||P)return;$('cvous').textContent='« '+t+' »';const L=lirePhrase(t),{s,V}=L;let Ps=L.P;const enD=mode==='debrief';
  if(enD){if(/ (stop|attends|pause) /.test(s)&&!Ps.length){pauseD=true;coupe=0;return dire('J\'attends. Dites « continue ».',{ouvert:true})}if(/ (continue|suivant|suite|vas y) /.test(s)&&!Ps.length){pauseD=false;coupe=0;return}
    if(/ (c est bon|c est tout|merci|au revoir) /.test(s)&&!Ps.length){coupe=0;courant=null;taire();debrief.n++;return apresListe()}
    Ps=Ps.filter(x=>x.a);if(!Ps.length&&courant&&V.some(v=>v.a==='retire'))Ps=[{id:courant,a:'retire',n:0,u:''}];if(!Ps.length){coupe=0;return}
    Ps=Ps.map(x=>x.a==='ai'?{...x,ai:1}:x);Ps.filter(x=>x.ai).forEach(x=>retires.delete(x.id));const r=agir(Ps);coupe=Date.now()+60000;await dire(r,{ouvert:true});coupe=0;return}
  if(/ (intelligente?|reflechis|reflechir|malin|gemini|gemeaux) /.test(s)&&!Ps.length){if(!gemOK())return dire('Gemini n\'est pas disponible pour le moment. Je peux préparer la liste avec vous.');finir(true);return lancer(document.body.dataset.tab==='list'||/ (courses|liste) /.test(s)?'courses':'manger')}
  // Réponse à une question posée
  if(attente){const a=attente;
    if(a.t==='idee'){if(/ autre /.test(s))return idee(s);const i=choisir(s);if(i>=0)return prendre(i,s);if(non(s)){attente=null;return dire('D\'accord, je laisse le planning.')}if(oui(s))return dire('Laquelle ? La première, la deuxième ou la troisième ?',{garde:true})}
    if(a.t==='bilan'){const l=/ tout (est )?(fini|vide|termine)/.test(s)?a.I.map(id=>({id})):Ps.filter(x=>x.a!=='ai'&&x.a!=='retire');if(l.length){const r=agir(l.map(x=>({n:0,u:'',...x,a:'vide'})));a.I=a.I.filter(i=>!l.some(x=>x.id===i));noterBilan(a.k);return dire(r+(a.I.length?' Autre chose ?':''),{choix:a.I.length?[...a.I.map(i=>['Plus de '+bas(nomDe(i)),'plus de '+nomDe(i)]),['Non, c\'est tout','non']]:[]})}
      if(non(s)||/ c est (bon|tout) /.test(s)){attente=null;noterBilan(a.k);return dire('Très bien, je garde tout dans vos aliments.').then(()=>{if(!veut)finir(true)})}if(oui(s))return dire('Lequel ?',{garde:true})}
    if(a.t==='maison'){if(oui(s)){attente=null;geste(()=>retires.forEach(i=>avoir(i)));retires.clear();await dire('Parfait, je les note dans vos aliments.');return a.apres?apresListe():undefined}if(non(s)){attente=null;await changerRepas();return a.apres?apresListe():undefined}if(Ps.length&&Ps.every(x=>x.a==='ai')){attente=null;const r=agir(Ps);await dire(r);return verifierRepas()||(a.apres?apresListe():undefined)}}
    if(a.t==='manque'){if(oui(s)){attente=null;toast('Courses mises à jour',geste(()=>a.I.forEach(([i,n])=>{const q=Object.keys(meals).filter(k=>k>=nextKey()).flatMap(k=>manquants(meals[k])).filter(x=>fid(x.nom)===i);if(q.length)q.forEach(x=>addItem(x.nom,x.quantite,x.rayon));else addItem(n,DEFAUT[i]?'1':'',allFoods()[i]?.rayon)})));await dire('C\'est ajouté.');return bilanListe()}if(non(s)){attente=null;return bilanListe()}}
    if(a.t==='cuisine'){attente=null;if(oui(s)){finir(true);cur=a.k;suiteVoix=true;return A.pas({dataset:{src:'m'}})}if(non(s))return dire('D\'accord, elle vous attend dans le planning. Autre chose ?')}
    if(a.t==='nouveau'){if(oui(s)){attente=null;return dire(nouveau(a.n,a.a))}if(non(s)){attente=null;return dire('D\'accord, je ne note rien.')}}
    if(a.t==='vider'){attente=null;if(oui(s)){toast('Liste vidée',geste(()=>Object.keys(items).forEach(k=>put('items',k,null))));return dire('La liste est vidée.')}return dire('Je garde la liste.')}
    if(a.t==='quoi'&&V.length&&!Ps.length){attente=null;return repondre(a.P.map(x=>({...x,a:V.at(-1).a})))}
    attente=null}
  if(/ annule /.test(s)){if(defaire){defaire();defaire=null;return dire('C\'est annulé.')}return dire('Il n\'y a rien à annuler.')}
  if(/ (vide|efface|videz) (toute )?(la|ma|les) (liste|courses)/.test(s)){attente={t:'vider'};return dire('Je vide toute la liste de courses ?',{choix:[['Oui, vide-la','oui'],['Non','non']]})}
  if(/ (ouvre|ouvrir|montre|montrer|affiche|afficher|va sur|aller sur|voir) /.test(s)&&!Ps.length&&!/ (placard|frigo) /.test(s)){const v=pageDe(s);if(v){allerPage(v);return dire(NOMS[v]+', c\'est affiché. Autre chose ?')}}
  if(/ (prepare|preparer|preparez|dicte|lis|relis|lire|debrief)\b.*(liste|courses)| ma liste /.test(s)&&!Ps.length)return debrief();
  if(/ (le point|un point|recapitule|resume) /.test(s)&&!/ courses? /.test(s)||/ qu est ce qu (il y a|on a) dans /.test(s))return pointPlacard();
  if(/ (fini|finis) de manger | repas est (fait|fini|termine) | on a mange | bien mange /.test(s)){const k=dernierRepas();return k?bilan(k):dire('Je ne vois pas de repas prévu récemment. Dites-moi ce qui est terminé.')}
  if(/ (idee|idees|propose[rz]?|proposez|faire a manger|faire avec|cuisiner|cuisine|autre (idee|recette|repas)|change[rz]? le repas|quoi manger|repas (sans|avec|rapide)) /.test(s))return penser(t,s,Ps.map(x=>x.id));
  if(/ (on mange|au menu|prevu|je mange|mange quoi) /.test(s)){const k=creneau(s);return meals[k]?dire(`${grand(quand(k))}, c'est ${meals[k].title}.`+(manquants(meals[k]).length?` Il manque : ${liste2(manquants(meals[k]).map(x=>bas(x.nom)))}.`:' Vous avez tout ce qu\'il faut.'),{choix:meals[k].etapes?.length?[['Faire la recette pas à pas','la recette'],['Une autre idée','une idée']]:[]}):penser(t,s,[])}
  if(/ (recette|comment on fait|comment faire|pas a pas|etapes) /.test(s)){const k=creneau(s);if(!meals[k]?.etapes?.length)return dire(`Il n'y a pas de recette prévue ${quand(k)}.`);finir(true);cur=k;suiteVoix=true;return A.pas({dataset:{src:'m'}})}
  if(Ps.length){const rec=Date.now()-dernierT<25000?dernier:'';Ps=Ps.map(x=>({...x,a:x.a||(mode==='placard'?'ai':rec==='vide'&&x.n?'ajoute':rec)}));if(Ps.some(x=>!x.a)){attente={t:'quoi',P:Ps};return dire(`${grand(liste2(Ps.map(x=>bas(nomDe(x.id)))))} : je l'ajoute aux courses, ou vous en avez ?`,{choix:[['Ajoute aux courses','ajoute'],['J\'en ai','j\'ai']]})}
    const N=libre?inconnus(libre):[];return repondre(Ps,N)}
  const N=inconnus(libre||L);if(V.length&&N.length)return repondre([],N,(libre?.V.length?libre.V:V).at(-1).a);
  if(/ (placard|frigo|inventaire) /.test(s)){mode='placard';return dire('Ouvrez le placard et dites-moi ce que vous voyez. Je note au fur et à mesure.',{choix:[['C\'est tout','c\'est tout']]})}
  if(/ (qu est ce que j ai|qu est ce qu on a|mes aliments) /.test(s)){const F=Object.values(allFoods()).filter(x=>x.on).map(x=>bas(x.name));return dire(F.length?'Vous avez '+liste2(F)+'.':'Je n\'ai rien de noté pour l\'instant. Ouvrez le placard et dites-moi ce qu\'il y a.')}
  if(guide&&mode==='placard'&&/ (merci|c est tout|c est bon|non|rien|stop|fini) /.test(s)){mode='';return idee(' ')}
  if(/ (merci|c est tout|c est bon|au revoir|stop|non) /.test(s)){const pl=mode==='placard';mode='';await dire(pl?'C\'est noté. Vos aliments et vos courses sont à jour.':'Allez, à tout à l\'heure, et bon appétit !');return finir(true)}
  if(V.length&&!libre)return dire('Je n\'ai pas compris quel produit. Vous pouvez répéter ?',{garde:true});
  if(t.split(' ').length>1)return dire('Je n\'ai pas compris. Demandez-moi une idée de repas, ou dites « ajoute », « enlève » ou « j\'ai ».',{choix:DEBUT})}
function nouveau(n,a){n=grand(n);const id=fid(n);toast('Mis à jour',geste(()=>{if(a==='ai')avoir(id,n);else addItem(n,'')}));return n+(a==='ai'?' : noté dans vos aliments.':' : ajouté aux courses.')}
async function repondre(Ps,N=[],a){if(Ps.length){dernier=Ps.at(-1).a;dernierT=Date.now()}a=a||dernier||'ajoute';const r=Ps.length?agir(Ps):'';
  if(N.length&&a!=='retire'){const n=N[0];attente={t:'nouveau',n,a};return dire((r+` J'ai aussi entendu « ${n} ». Je le note ?`).trim(),{choix:[['Oui','oui'],['Non','non']]})}
  if(!r)return dire('Je n\'ai pas compris quel produit.');await dire(r);if(Ps.some(x=>x.a==='retire'))return verifierRepas()||undefined}

CH.addEventListener('click',parlerAuChef);$('cmic').addEventListener('click',parlerAuChef);
FB.addEventListener('click',parlerAuChef);$('gmic').addEventListener('click',parlerAGemini);$('fabg').addEventListener('click',parlerAGemini);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(veut)finir(true)}});
/* « Que faire à manger ? » : le chef demande d'abord ce qu'il y a dans le placard, puis propose */
A.ai=()=>{if($('pmic').hidden)return openAI(nextKey());tab('assistant');rappelK='';if(veut)finir(true);lancer('manger')};
function mangerIci(){if(!veut){veut=true;tendre()}etatMic();attente=null;mode='placard';guide=true;venir();const k=foodNames(true).length;
  dire(k?`Allez ! J'ai déjà ${k} aliment${k>1?'s':''} de noté${k>1?'s':''}. Qu'est-ce que vous avez d'autre dans le placard ? Quand c'est fini, dites « c'est tout ».`:'Allez ! Qu\'est-ce que vous avez dans le placard ? Dites-moi tout, et quand c\'est fini, dites « c\'est tout ».')}
/* Courses réfléchies par Gemini, à la demande */
A.malin=()=>{if(!gemPret())return;if(veut)finir(true);tab('list');lancer('courses')};
A.maliste=()=>{if($('pmic').hidden)return;if(veut)finir(true);lancer('liste')};
