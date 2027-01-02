/* Données de la famille : copie sur l'appareil, envoi et relève vers la base. L'accès se fait avec la clé contenue dans le lien. */
{
const BASE_URL='https://xvqpurttnjtzzhpohopx.supabase.co/rest/v1/rpc/',PUB='sb_publishable_TdZa078sSbKRpHmy3KxdfQ_LHVR38Y8';
const lis=k=>{try{return localStorage.getItem(k)}catch{return null}},ecris=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const h=/cle=([\w-]{20,100})/.exec(location.hash),cle=h?h[1]:lis('courses-cle');
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
// iPhone : sans manifeste, l'icône de l'écran d'accueil garde le lien complet. Ailleurs, la clé est retenue par l'appareil.
if(!ios){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
if(cle&&!h)history.replaceState(null,'','#cle='+cle);
if(h&&lis('courses-cle')!==cle){ecris('courses-cle',cle);ecris('courses-etat','')}
addEventListener('hashchange',()=>{if(/cle=/.test(location.hash))location.reload()});
let E={v:0,f:{},p:{}};try{E={...E,...JSON.parse(lis('courses-etat')||'{}')}}catch{}
const ecoutes=[],garde=()=>ecris('courses-etat',JSON.stringify(E));
let vu=E.v>0,enCours=false,refus=false,coupe=false;
const info=t=>{const n=document.getElementById('hors');if(!n)return;n.textContent=t||'';n.hidden=!t};
const ferme=t=>{document.body.innerHTML='<main style="max-width:520px;margin:12vh auto;text-align:center"><h1>Courses et repas</h1><p style="margin-top:14px;font-size:18px"></p></main>';document.querySelector('main p').textContent=t};
const rpc=async(f,b)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(BASE_URL+f,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify({cle,...b}),signal:c.signal,cache:'no-store'});
  if(!r.ok){let e={};try{e=await r.json()}catch{}throw Object.assign(new Error('refus'),{code:e.code,statut:r.status})}const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}};
const dit=()=>ecoutes.forEach(x=>x());
async function synchro(){if(enCours||refus||!cle)return;enCours=true;
  try{for(const[k,u]of Object.entries(E.p)){const[c,...i]=k.split('/');
      try{await rpc('ecrire',{c,i:i.join('/'),d:u.d})}catch(e){if(e.statut>=400&&e.statut<500&&e.code!=='42501'&&![408,429].includes(e.statut)){console.warn('Fiche refusée',k)}else throw e}
      if(E.p[k]&&E.p[k].n===u.n)delete E.p[k];garde()}
    const r=await rpc('lire',{depuis:E.v});let ch=!vu;
    r.f.forEach(([c,i,d])=>{const k=c+'/'+i;if(E.p[k])return;ch=true;if(d)E.f[k]=d;else delete E.f[k]});
    E.v=Math.max(E.v,r.v);vu=true;coupe=false;info('');if(ch){garde();dit()}}
  catch(e){if(e.code==='42501'){refus=true;ecoutes.length=0;ecris('courses-cle','');ecris('courses-etat','');ferme("Ce lien n'est plus valable. Demandez le nouveau lien de l'appli.")}
    else{coupe=true;info(vu?'Pas de connexion. Vous pouvez continuer, tout sera envoyé au retour du réseau.':'Pas de connexion. Vérifiez le Wi-Fi.')}}
  enCours=false;if(!coupe&&Object.keys(E.p).length)setTimeout(synchro,50)}
let num=Date.now();
const pose=(k,d)=>{if(d)E.f[k]=d;else delete E.f[k];E.p[k]={d:d||null,n:++num};garde();dit();synchro()};
const db={collection:c=>({onSnapshot(f){const g=()=>f({docs:Object.keys(E.f).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.slice(c.length+1),data:()=>E.f[k]})),metadata:{fromCache:!vu}});ecoutes.push(g);g()}}),
  doc:k=>({set:async d=>pose(k,d),delete:async()=>pose(k,null),onSnapshot(f){const g=()=>f({exists:!!E.f[k],data:()=>E.f[k]});ecoutes.push(g);g()}})};
window.__importer=async url=>{const r=await fetch('https://xvqpurttnjtzzhpohopx.supabase.co/functions/v1/importer',{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify({cle,url}),signal:AbortSignal.timeout(25000)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.erreur||'site');return d};
window.__db=db;window.__ouvert=!!cle;
if(cle){synchro();setInterval(()=>{if(!document.hidden)synchro()},5000);addEventListener('online',synchro);document.addEventListener('visibilitychange',()=>{if(!document.hidden)synchro()})}
else ferme("Cette appli est privée. Ouvrez-la avec le lien que vous avez reçu.");
// Mise à jour toute seule : si une nouvelle version est en ligne, la page se recharge dès que personne n'est en train de s'en servir
const VERSION='@VERSION@';let neuve=null,touche=0;['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{touche=Date.now()},true));
const libre=()=>!window.__occupe&&!document.querySelector('dialog[open]')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||'')&&Date.now()-touche>8000&&!Object.keys(E.p).length;
const maj=()=>{if(!neuve||!libre())return;try{if(sessionStorage.getItem('courses-maj')===neuve)return;sessionStorage.setItem('courses-maj',neuve)}catch{return}location.reload()};
const voir=async()=>{if(document.hidden)return;try{const r=await fetch('version.txt?'+Date.now(),{cache:'no-store'}),t=r.ok?(await r.text()).trim():'';neuve=/^[0-9a-f]{10}$/.test(t)&&t!==VERSION?t:null}catch{}maj()};
voir();setInterval(voir,120000);setInterval(maj,5000);document.addEventListener('visibilitychange',voir);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
