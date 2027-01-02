# Assemble src/ en une seule page index.html, à la racine du dépôt (GitHub Pages)
import hashlib, json
from PIL import Image, ImageDraw
lire = lambda f: open('src/' + f, encoding='utf8').read()
page = lire('index.html')
for marque, f in (('/*DONNEES*/', 'donnees.js'), ('/*RECETTES*/', 'recettes.js'), ('/*PHOTOS*/', 'photos.js'), ('/*MAISON*/', 'maison.js'), ('/*CHEF*/', 'chef.js'), ('/*GEMINI*/', 'gemini.js')):
    assert page.count(marque) == 1, marque
    page = page.replace(marque, lire(f))
version = hashlib.sha256(page.encode()).hexdigest()[:10]
assert page.count('@VERSION@') == 1
open('index.html', 'w', encoding='utf8').write(page.replace('@VERSION@', version))
open('version.txt', 'w').write(version)
json.dump({'name': 'Courses et repas', 'short_name': 'Courses et repas', 'lang': 'fr', 'start_url': './', 'scope': './', 'display': 'standalone',
           'share_target': {'action': './', 'method': 'GET', 'params': {'title': 'titre', 'text': 'texte', 'url': 'lien'}},
           'background_color': '#ffd84d', 'theme_color': '#4a1740',
           'icons': [{'src': f'icon-{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': p} for s in (192, 512) for p in ('any', 'maskable')]},
          open('manifest.webmanifest', 'w', encoding='utf8'), ensure_ascii=False)
open('sw.js', 'w', encoding='utf8').write('''// Réseau d'abord ; copie de l'appli si hors connexion. Les données ne passent pas par ici.
const C='courses-et-repas';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;// Le moteur vocal (gros fichiers qui ne changent pas) : gardé sur l'appareil après le premier chargement
if(u.pathname.includes('/voix/')&&!u.pathname.includes('/voix/chef/')){e.respondWith(caches.open('courses-voix-1').then(async c=>{const d=await c.match(e.request);if(d)return d;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone()).catch(()=>{});return r}));return}
const k=e.request.mode==='navigate'?'./':e.request;
e.respondWith(fetch(e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache'}):e.request).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(k,x)))}return r}).catch(()=>caches.open(C).then(c=>c.match(k)).then(r=>r||Response.error())))});
''')
# Icône : une assiette et ses couverts
im = Image.new('RGB', (1024, 1024), '#4a1740'); d = ImageDraw.Draw(im)
d.ellipse((312, 312, 712, 712), fill='#ffd84d'); d.ellipse((392, 392, 632, 632), fill='#d4301c')
for x in (208, 236, 264): d.rounded_rectangle((x - 8, 320, x + 8, 460), 8, fill='#fff3d1')
d.rounded_rectangle((200, 440, 272, 490), 20, fill='#fff3d1'); d.rounded_rectangle((224, 480, 248, 704), 12, fill='#fff3d1')
d.ellipse((752, 320, 824, 520), fill='#fff3d1'); d.rounded_rectangle((776, 480, 800, 704), 12, fill='#fff3d1')
for s in (180, 192, 512): im.resize((s, s), Image.LANCZOS).save(f'icon-{s}.png')
