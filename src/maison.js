/* Produits du quotidien, hors recettes : nom | rayon | façon d'acheter (au singulier, au pluriel) | autres façons de le dire.
   Sans quantité dite, on note un paquet : « ajoute des graines de café » donne un sac de 1 kg. */
const MAISON=`Café en grains|Épicerie|sac de 1 kg|sacs de 1 kg|graines de café,grains de café,café en graines,café
Café moulu|Épicerie|paquet|paquets|café moulu
Thé|Épicerie|boîte|boîtes|sachets de thé
Sel|Épicerie|boîte|boîtes|
Poivre|Épicerie|pot|pots|
Huile de tournesol|Épicerie|bouteille|bouteilles|huile de friture
Ketchup|Épicerie|flacon|flacons|
Mayonnaise|Épicerie|pot|pots|
Confiture|Épicerie|pot|pots|
Miel|Épicerie|pot|pots|
Pâte à tartiner|Épicerie|pot|pots|nutella
Céréales|Épicerie|paquet|paquets|
Biscuits|Épicerie|paquet|paquets|gâteaux
Chips|Épicerie|paquet|paquets|
Petits pois|Épicerie|boîte|boîtes|
Compote|Épicerie|paquet|paquets|compotes
Eau|Boissons|pack|packs|bouteilles d'eau,pack d'eau
Jus d'orange|Boissons|bouteille|bouteilles|jus de fruit
Sirop|Boissons|bouteille|bouteilles|
Coca|Boissons|bouteille|bouteilles|
Bière|Boissons|pack|packs|
Vin|Boissons|bouteille|bouteilles|
Pizza|Surgelés|pizza|pizzas|
Glace|Surgelés|boîte|boîtes|glaces
Lessive|Maison et hygiène|bidon|bidons|
Adoucissant|Maison et hygiène|bidon|bidons|
Papier toilette|Maison et hygiène|paquet|paquets|papier wc,pq
Essuie-tout|Maison et hygiène|paquet|paquets|essuie tout,sopalin
Liquide vaisselle|Maison et hygiène|flacon|flacons|produit vaisselle,produit à vaisselle
Pastilles lave-vaisselle|Maison et hygiène|boîte|boîtes|tablettes lave vaisselle,produit lave vaisselle
Éponges|Maison et hygiène|paquet|paquets|
Sacs poubelle|Maison et hygiène|rouleau|rouleaux|
Eau de Javel|Maison et hygiène|bouteille|bouteilles|javel
Nettoyant ménager|Maison et hygiène|flacon|flacons|produit ménager,produit pour le sol,nettoyant
Papier aluminium|Maison et hygiène|rouleau|rouleaux|aluminium
Film alimentaire|Maison et hygiène|rouleau|rouleaux|
Papier cuisson|Maison et hygiène|rouleau|rouleaux|
Mouchoirs|Maison et hygiène|paquet|paquets|
Savon|Maison et hygiène|flacon|flacons|
Gel douche|Maison et hygiène|flacon|flacons|
Shampooing|Maison et hygiène|flacon|flacons|shampoing
Dentifrice|Maison et hygiène|tube|tubes|
Brosses à dents|Maison et hygiène|paquet|paquets|
Déodorant|Maison et hygiène|flacon|flacons|dé odorant
Rasoirs|Maison et hygiène|paquet|paquets|
Coton|Maison et hygiène|paquet|paquets|
Lingettes|Maison et hygiène|paquet|paquets|
Croquettes|Maison et hygiène|sac|sacs|
Litière|Maison et hygiène|sac|sacs|
Piles|Maison et hygiène|paquet|paquets|
Ampoules|Maison et hygiène|boîte|boîtes|`.split('\n').map(l=>{const[n,r,a,b,d]=l.split('|');return{n,r,a,b,d:d?d.split(','):[]}});
const MAIS={},DEFAUT={};MAISON.forEach(x=>{const i=fid(x.n);MAIS[i]={name:x.n,rayon:x.r};DEFAUT[i]=x});
/* Autres façons de dire les aliments du choix, et mots que le moteur vocal entend à la place d'un mot qu'il ne connaît pas */
const AUTRES={'Crème fraîche':'crème','Fromage râpé':'râpé,gruyère,emmental,gruyère râpé','Pommes de terre':'patates','Bœuf haché':'viande hachée','Steaks hachés':'steak haché','Thon en boîte':'thon','Fromage de chèvre':'chèvre','Huile d’olive':'huile','Bouillon cube':'bouillon,cubes de bouillon','Brocoli':'broc colis','Mozzarella':'mozart et là','Feta':'fêta','Tortillas':'tort il y a','Curry':'curie','Courge':'courges,potiron','Tomates pelées':'tomates pelés','Pois chiches':'pois chiche','Bœuf à mijoter':'bœuf à mijoté,bœuf','Légumes surgelés':'légumes','Frites surgelées':'frites','Poisson pané surgelé':'poisson pané','Poisson blanc':'poisson','Pain de mie':'pain de mie','Haricots rouges':'haricots rouges','Yaourts':'yaourt','Saucisses':'saucisse','Pâtes':'spaghetti'};
