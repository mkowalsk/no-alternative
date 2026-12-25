// Texte des règles. Les cartes et les pistes sont dessinées par web/dessin.js ; l'exemple final est rejoué par web/moteur.js.
const M=require('./docs/moteur.js');Object.assign(globalThis,M);const D=require('./docs/dessin.js');
const id=n=>{const c=CARTES.find(c=>c.n===n);if(!c)throw Error(n);return c.id};
const C=(n,k)=>D.vueCarte(id(n),k), I=D.vueInd, J=D.jeton, LEN=0,PER=1,BON=2;
const fig=(t,h)=>`<figure class="fig"><figcaption>${t}</figcaption>${h}</figure>`;
const pas=(g,r,t)=>`<div class="pas"><div>${g}</div><div class="res">${r}<div class="txt">${t}</div></div></div>`;
const geste=(t,s='')=>`<div class="gest">${t}${s?`<span>${s}</span>`:''}</div>`;
const tab=(h,l,cl='')=>`<div class="scroll"><table class="${cl}"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const P=t=>`<p>${t}</p>`;

// ---- Exemple complet, rejoué par le moteur (sièges : 0 Ordre établi, 1 Lendemains, 2 Bon Sens)
const S=nouvelle({sieges:[{parti:PER},{parti:LEN},{parti:BON}],seed:1});
S.J.forEach(p=>{p.main=[];p.cr=12;p.pts=10});Object.assign(S.I,{cr:4,co:4,de:4,inf:4});
S.gov=0;S.J[0].mand=1;S.ev[0]=EVENEMENTS.findIndex(e=>e[0]==='Canicule');S.attente={type:'bilan'};
const photo=()=>({...S.I}),marq=i=>S.J.flatMap(p=>[p.mer.includes(i)?[p.parti,1]:0,p.fau.includes(i)?[p.parti,0]:0]).filter(Boolean);
const diff=a=>Object.keys(S.I).filter(i=>S.I[i]!==a[i]).map(i=>I(i,S.I[i],marq(i),a[i])).join('');
const vaut=(I,p)=>{if(JSON.stringify([S.I.cr,S.I.co,S.I.de,S.I.inf])!==JSON.stringify(I)||(p&&JSON.stringify(S.J.map(x=>x.pts))!==JSON.stringify(p)))throw Error('exemple faux '+JSON.stringify([S.I,S.J.map(x=>x.pts)]))};
const X={};let a=photo();
appliquer(S,{});while(S.attente.type==='draft')appliquer(S,{m:0});vaut([4,4,4,4]);a=photo();appliquer(S,{b:'relance'});X.r=diff(a);vaut([5,4,5,4]);a=photo();appliquer(S,{r:1});X.c=diff(a);vaut([4,2,5,4]);S.J.forEach(p=>p.main=[]);
const coup=(j,x)=>{const a=photo();if(S.attente.j!==j)throw Error('ordre');let k;if(typeof x==='string'){S.J[j].main.push(id(x));k=cout(S,S.J[j],id(x));appliquer(S,{type:'joue',c:id(x)})}else appliquer(S,x);return{k,d:S.k<12&&S.attente.type==='action'?diff(a):''}};
X.a=coup(1,'Pacte social');vaut([4,4,5,4],[10,12,10]);X.b=coup(2,'Prime aux vrais gens');vaut([4,4,5,5]);X.d=coup(0,'Monnaie forte');vaut([3,4,5,3],[12,12,10]);
X.e=coup(1,'Congés payés');vaut([3,5,5,3]);X.f=coup(2,'Zone franche');vaut([3,5,6,3]);X.g=coup(0,'Impôt sur les grandes fortunes');vaut([3,5,5,3]);
if([X.a.k,X.b.k,X.d.k,X.e.k,X.f.k,X.g.k].join()!=='2,1,3,3,2,2')throw Error('coûts');
for(let k=0;k<5;k++)coup([1,2,0][k%3],{type:'fonds'});
const avantBilan={mer:S.J.map(p=>[...p.mer]),fau:S.J.map(p=>[...p.fau])};coup(0,{type:'fonds'});vaut([3,5,5,3],[11,16,9]);
X.fin=Object.keys(S.I).map(i=>I(i,S.I[i],S.J.flatMap((p,k)=>[avantBilan.mer[k].includes(i)?[p.parti,1]:0,avantBilan.fau[k].includes(i)?[p.parti,0]:0]).filter(Boolean))).join('');
const B=S.bil,z=x=>x?(x>0?'+'+x:'−'+-x):'0',ord=[1,2,0];
if(B.V.map(v=>v.total).join()!=='1,8,4'||S.gov!==1||S.coh!=null||B.J.map(x=>x.revenu).join()!=='1,1,3')throw Error('élection');

const NOMC=c=>COURANTS[c][0];
module.exports=`
<h1>Règles du jeu</h1>
<p class="chapo">Chaque joueur dirige un parti politique. Tous les partis agissent sur le même pays, avec des cartes. Celui qui a le plus de points après 4 tours gagne.</p>
<nav class="somm">${[['r-idee','L’idée'],['r-plat','Le plateau'],['r-pays','Le pays'],['r-cubes','Mérites et fautes'],['r-carte','Les cartes'],['r-tour','Un tour de jeu'],['r-gouv','Gouverner'],['r-bilan','Bilan'],['r-elec','Élection'],['r-ex','Un tour en images'],['r-mots','Lexique des cartes'],['r-cas','Cas particuliers'],['r-partis','Partis'],['r-memo','Aide-mémoire']].map(([i,t])=>`<a data-vers="${i}">${t}</a>`).join('')}</nav>

<h2 id="r-idee">L’idée en une minute</h2>
<ul><li>Le pays est décrit par quatre indicateurs : <b>Croissance, Cohésion, Dette et Inflation</b>. Ils sont communs à tous les joueurs.</li>
<li>Vos cartes font monter ou descendre ces indicateurs. Le jeu retient <b>qui les a améliorés et qui les a dégradés</b>.</li>
<li>À la fin de chaque tour, ceux qui ont amélioré un indicateur qui va bien gagnent des points. Ceux qui ont dégradé un indicateur en crise en perdent.</li>
<li>Ensuite, on vote. Le parti qui a le plus de voix <b>gouverne</b> pendant le tour suivant, avec des avantages et des inconvénients.</li></ul>
<p>Un tour de jeu s’appelle une <b>législature</b>. Il y en a 4 par partie. Une partie devrait durer entre 60 et 90 minutes.</p>
<h3>Trois choses à compter</h3>
${tab(['','À quoi ça sert','Au départ'],[['<b>Points</b>','Le plus haut total gagne la partie. On peut descendre sous 0','10'],['<b>Crédits</b>','C’est votre argent. Il paie les cartes','8'],['<b>Voix</b>','Elles décident qui gagne l’élection. Un siège occupé de l’hémicycle vaut 1 voix. On repart presque de zéro après chaque élection','3 voix assurées par élection']])}

<h3>Comment gagner des points</h3>
<p>Il y a trois grandes sources. La plupart des parties en mélangent deux ou trois :</p>
<ul><li><b>Améliorer le pays.</b> Au bilan, un mérite dans le vert rapporte 1 point. Sortir un indicateur du rouge rapporte 2 points tout de suite.</li><li><b>Poser des services publics.</b> Chacun rapporte 1 point à chaque bilan. La plupart coûtent alors 1 crédit d’entretien.</li><li><b>Poser des réformes avec une étoile ★.</b> Leurs points s’ajoutent à la fin de la partie.</li></ul>
<p><b>Gagner une élection</b> compte aussi : chaque élection gagnée rapporte 3 points, et le parti qui en a gagné le plus en reçoit 2 de plus à la fin. Il vaut donc mieux ne pas négliger les électeurs.</p>

<h2 id="r-plat">Lire le plateau</h2>
<p>Le plateau est un hémicycle, comme une assemblée. On y suit les points, les voix et le gouvernement. Autour se trouvent les pistes du pays, la carte de crise et, en bas, les électeurs. Personne n’a de total à retenir : il suffit de regarder les pions.</p>
<div class="fig">${D.hemicycle({J:[{k:PER,pts:12,v:{base:3,cartes:0,groupes:1,fautes:0,usure:1,total:3},g:[2]},{k:LEN,pts:13,v:{base:3,cartes:2,groupes:2,fautes:0,usure:0,total:7},g:[1,4]},{k:BON,pts:9,v:{base:3,cartes:3,groupes:0,fautes:1,usure:0,total:5},g:[]}],gov:PER,coh:null})}</div>
<h3>La galerie : les points</h3>
<p>C’est la rangée de cases numérotées, tout autour. Chaque parti y a un pion, posé sur son total. Quand vous gagnez 1 point, votre pion avance d’une case. Ici, ${D.pion(LEN)} a 13 points. Si vous dépassez 49, repartez de 0 et ajoutez 50 à votre total. Si vous passez sous 0, laissez le pion sur 0 et notez combien de points il vous manque.</p>
<h3>Les sièges : les voix</h3>
<p>L’hémicycle a toujours cinq parts, appelées <b>travées</b>, toutes identiques. Chaque parti en occupe une. Les autres restent vides. Un siège occupé vaut 1 voix. On remplit trois rangs :</p>
${tab(['Rang','Ce qu’on y met','Quand'],[['<b>1. Près du centre</b>','Vos voix assurées : 3 sièges, ou 2 après le tournant','Toujours occupés'],['<b>2. Au milieu</b>','Les voix de vos cartes. Il n’y a que 3 sièges, donc 3 voix au maximum','Dès que vous jouez la carte'],['<b>3. Vers l’extérieur</b>','Les groupes d’électeurs qui votent pour vous. Leur jeton porte deux lettres, par exemple « Je » pour La Jeunesse','Dès que vous avez joué plus de cartes qu’il aime que chacun des autres. Il change de travée si un autre vous dépasse, et il s’en va en cas d’égalité']])}
<p>Un jeton rouge <b class="fau">−1</b> recouvre chaque voix perdue. On en perd de deux façons : une faute dans le rouge, ou l’usure du pouvoir quand on gouverne. La raison est écrite dans la travée. Vos voix sont vos sièges occupés, sans compter ceux qui portent un jeton −1.</p>
<p class="ex"><b>Sur l’image.</b> Les Lendemains ont 3 voix assurées, 2 voix de cartes et 2 groupes : 7 voix. Le Bon Sens a 3 voix assurées et 3 voix de cartes, mais une faute dans le rouge : 5 voix. L’Ordre établi gouverne et perd 1 voix d’usure : 3 voix.</p>
<h3>Le gouvernement</h3>
<p>On pose la <b>tuile jaune « Gouverne »</b> sur la travée du parti au gouvernement. En cas de cohabitation, on pose la tuile « Choisit la crise » sur celle du deuxième parti. Le palais, au centre, est un simple décor. Après l’élection, on vide les rangs 2 et 3 et on retire les jetons −1 : la campagne suivante repart des voix assurées.</p>
<h3>Les élections gagnées</h3>
<div class="fig"><div style="max-width:260px">${D.pisteLeg(3,[PER,LEN])}</div></div>
<p>Sous chaque législature, on pose le pion du parti qui a gagné son élection. Ici, L’Ordre établi a gagné la première et Les Lendemains la deuxième, donc Les Lendemains gouvernent pendant la troisième. Pour savoir combien d’élections vous avez gagnées, comptez vos pions. Chaque victoire rapporte <b>3 points</b> tout de suite. À la fin, celui qui a le plus de pions gagne encore 2 points. La carte « Culte du chef » en donne aussi selon ce nombre.</p>
<h3>La place publique : les électeurs</h3>
<p>En bas du plateau, chacun des cinq groupes d’électeurs a une case. C’est là que vous posez vos cubes quand vous jouez une carte. Celui qui a le plus de cubes dans une case gagne la voix de ce groupe. Tout est expliqué dans la partie <a data-vers="r-elec" style="cursor:pointer;text-decoration:underline">Élection</a>.</p>
<div class="fig">${D.placePublique([{a:2,k:[0,0,1],refus:false},{a:1,k:[1,2,0],refus:false},{a:0,k:[1,0,0],refus:false},{a:null,k:[0,0,0],refus:false},{a:1,k:[0,2,1],refus:false}],[PER,LEN,BON],false)}</div>
<p class="ex"><b>Sur l’image.</b> Les Lendemains ont 2 cubes chez les Classes moyennes et L’Ordre établi 1 : le jeton « Cl » est parti chez Les Lendemains. Personne n’a de cube chez Les Anciens, donc leur jeton « An » reste en place. En ligne, tout cela est automatique.</p>
<h3>La prochaine crise</h3>
<p>Les crises extérieures sont des cartes, avec leur propre pioche. Celle qui est posée face visible sur le plateau se produira au début de la législature suivante. Tout le monde peut donc s’y préparer.</p>
<div class="fig">${pas(D.vueCrise(EVENEMENTS.find(e=>e[0]==='Canicule')),'',P('La carte propose deux réponses, <b>A</b> et <b>B</b>. Le moment venu, le gouvernement en choisit une, et on applique ses effets.')+P('On défausse ensuite la carte, et on tire la suivante. À la dernière législature, on n’en tire plus.'))}</div>
<h3>Votre tableau</h3>
<p>Il est devant vous. Il montre vos crédits et vos étoiles, et rappelle vos points et vos voix avec le détail de chaque calcul. En dessous se trouvent votre carte de parti, vos services publics, vos autres réformes et vos mesures du tour. Le bouton « Voir le dos » retourne la carte de parti et montre le pouvoir que donne le tournant.</p>

<h2 id="r-pays">Le pays et ses indicateurs</h2>
<p>Chaque indicateur est une piste de 1 à 6. La case foncée montre sa valeur actuelle. Voici les quatre pistes au début de la partie :</p>
<div class="fig"><div class="inds" style="margin:0">${I('cr',3)}${I('co',4)}${I('de',3)}${I('inf',3)}</div></div>
<ul><li><b>Cases vertes</b> : l’indicateur va bien.</li><li><b>Cases rouges</b> : l’indicateur est en crise.</li><li><b>Cases grises</b> : ni l’un ni l’autre.</li></ul>
<p>Attention au sens. Pour la Croissance et la Cohésion, le vert est <b>en haut</b> (5 et 6). Pour la Dette et l’Inflation, le vert est <b>en bas</b> (1 et 2).</p>
<p>Dans ces règles, <b>améliorer</b> un indicateur veut dire le rapprocher du vert. Le <b>dégrader</b> veut dire le rapprocher du rouge. Faire baisser la Dette, c’est donc l’améliorer.</p>
<p><b>Un indicateur ne bouge jamais tout seul.</b> Trois choses peuvent le déplacer : une carte jouée, le budget du gouvernement ou une crise extérieure.</p>
<h3>Ce que provoque une crise</h3>
${tab(['Indicateur en crise','Conséquence pour tout le monde'],[['Croissance','Pas d’effet spécial. Mais votre revenu dépend de la Croissance, donc tout le monde gagne peu'],['Cohésion','<b>Grève</b> : au bilan, vos cartes ne rapportent pas de crédits'],['Dette','<b>Intérêts</b> : au bilan, chaque joueur reçoit 2 crédits de moins. Quand la Dette est à 4, c’est 1 crédit de moins'],['Inflation','<b>Prix en hausse</b> : chaque carte coûte 1 crédit de plus']])}

<h2 id="r-cubes">Mérites et fautes</h2>
<p>C’est la règle la plus importante du jeu.</p>
<p>Quand vous faites bouger un indicateur, vous posez dessus un marqueur à la couleur de votre parti. Il y en a deux sortes :</p>
<ul><li><span class="mer">▲</span> un <b>mérite</b>, si vous avez <b>amélioré</b> l’indicateur ;</li><li><span class="fau">▼</span> une <b>faute</b>, si vous l’avez <b>dégradé</b>.</li></ul>
<h3>À quoi servent ces marqueurs</h3>
<p>Sous chaque piste, il y a un emplacement pour les mérites et un pour les fautes. On y pose un pion à sa couleur.</p>
<p>Sur le moment, ils ne rapportent rien et ne coûtent rien. On les regarde <b>à la fin de la législature</b>, pendant le bilan. Leur effet dépend de la case où se trouve l’indicateur <b>à ce moment-là</b> :</p>
<div class="scroll"><table class="effet"><thead><tr><th>Votre marqueur</th><th class="b">Indicateur dans le vert</th><th class="g">Indicateur dans le gris</th><th class="m">Indicateur dans le rouge</th></tr></thead><tbody>
<tr><th><span class="mer">▲</span> Mérite</th><td class="b"><b>+1 point</b></td><td class="g">rien</td><td class="m">rien</td></tr>
<tr><th><span class="fau">▼</span> Faute</th><td class="b">rien</td><td class="g">rien</td><td class="m"><b>−1 point</b>et −1 voix à l’élection</td></tr></tbody></table></div>
<p>En résumé : un mérite paie si l’indicateur finit dans le vert, une faute coûte s’il finit dans le rouge.</p>

<h3>Exemple</h3>
<p>Vous dirigez ${J(LEN)}. Un adversaire dirige ${J(PER)}.</p>
<div class="fig">
${pas(C('Start-up nation'),I('cr',5,[[LEN,1]],4),P('<b>1. Vous jouez cette carte.</b> La Croissance passe de 4 à 5. Vous l’avez améliorée, donc vous posez un mérite <span class="mer">▲</span>. La case en pointillés montre la valeur d’avant.')+P('Le « +1 pt » affiché à côté est ce que le marqueur vous donnerait si le bilan avait lieu maintenant.'))}
${pas(C('Monnaie forte'),I('cr',4,[[LEN,1],[PER,0]],5),P('<b>2. Votre adversaire joue celle-ci.</b> La Croissance redescend de 5 à 4. Il l’a dégradée, donc il pose une faute <span class="fau">▼</span>. (Sa carte améliore aussi l’Inflation : il y pose un mérite.)')+P('Votre mérite reste en place, mais la Croissance n’est plus dans le vert. Pour l’instant, il ne rapporte rien.'))}
</div>
<p><b>3. Le bilan arrive.</b> D’autres cartes ont pu être jouées entre-temps. Selon la valeur finale de la Croissance :</p>
<div class="fig"><div class="trois"><div>${I('cr',5,[[LEN,1],[PER,0]])}${P('<b>Dans le vert.</b> Votre mérite vous rapporte 1 point. La faute de votre adversaire ne lui coûte rien.')}</div><div>${I('cr',4,[[LEN,1],[PER,0]])}${P('<b>Dans le gris.</b> Il ne se passe rien, ni pour vous ni pour lui.')}</div><div>${I('cr',2,[[LEN,1],[PER,0]])}${P('<b>Dans le rouge.</b> Votre mérite ne rapporte rien. Votre adversaire perd 1 point, et il aura 1 voix de moins à l’élection.')}</div></div></div>
<p>Vous avez donc intérêt à garder dans le vert les indicateurs où vous avez un mérite. Et à sortir du rouge ceux où vous avez une faute.</p>

<h3>Un marqueur ne compte que pour une législature</h3>
<p>Après l’élection, on retire <b>tous</b> les marqueurs du plateau, même ceux qui n’ont rien rapporté ni rien coûté. À la législature suivante, il faut de nouveau agir sur un indicateur pour y poser un mérite ou une faute.</p>
<h3>Quand ne pose-t-on pas de marqueur ?</h3>
<ul><li><b>Vous en avez déjà un du même type sur cet indicateur.</b> On a au maximum un mérite et une faute par indicateur.</li><li><b>L’indicateur n’a pas bougé.</b> S’il est déjà à 6, il ne peut plus monter. S’il est déjà à 1, il ne peut plus descendre.</li><li><b>Ce n’est pas vous qui l’avez fait bouger</b>, mais une crise extérieure.</li></ul>

<h3>La prime : +2 points tout de suite</h3>
<p>Si vous faites sortir un indicateur du rouge, vous gagnez <b>immédiatement 2 points</b>, en plus de votre mérite.</p>
<div class="fig">${pas(C('Impôt sur les grandes fortunes'),I('de',4,[[LEN,1]],5),P('La Dette était à 5, dans le rouge. Votre carte la fait passer à 4 : elle n’est plus en crise. Vous gagnez <b>2 points</b> et vous posez un mérite.'))}</div>
<p>Vous ne touchez pas cette prime dans deux cas :</p>
<ul><li>vous aviez déjà une <b>faute</b> sur cet indicateur. On ne récompense pas celui qui a contribué au problème ;</li><li>quelqu’un a déjà touché la prime pour cet indicateur pendant cette législature.</li></ul>

<h2 id="r-carte">Lire une carte</h2>
<div class="fig">${pas(C('Ruissellement'),'',`<ul style="margin:0;padding-left:20px"><li><b>${CARTES[id('Ruissellement')].k}</b> : son coût en crédits.</li><li><b>Libéral</b> : son courant politique. Il compte pour convaincre les électeurs.</li><li><b>Réforme</b> : la carte reste devant vous jusqu’à la fin de la partie. L’autre type, la <b>mesure</b>, est défaussé après l’élection.</li><li><b>Croissance +1</b>, en vert : la carte améliore l’indicateur. Vous posez un mérite.</li><li><b>Cohésion −1</b>, en rouge : la carte dégrade l’indicateur. Vous posez une faute.</li><li><b>Revenu +2</b> : elle vous rapporte 2 crédits à chaque bilan.</li><li><b>★ 1</b> : elle vaut 1 point à la fin de la partie.</li><li>La ligne en italique est un clin d’œil historique. Elle n’a pas d’effet.</li></ul>`)}</div>
<p>Vous pouvez jouer les cartes de <b>tous les courants</b>, quel que soit votre parti. Un parti de gauche peut privatiser. Les autres termes sont expliqués dans le <a data-vers="r-mots" style="cursor:pointer;text-decoration:underline">lexique des cartes</a>.</p>

<h2 id="r-tour">Un tour de jeu : la législature</h2>
<h3>Avant la première</h3>
<ol><li>Chaque joueur reçoit un parti, 10 points et 8 crédits. Il commence sans carte : il les choisira pendant le draft. Il pose son pion sur la case 10 de la galerie.</li><li>Chaque joueur prend une <b>travée</b> de l’hémicycle et y occupe ses 3 sièges assurés. Le plateau est le même de 2 à 5 joueurs. L’image du plateau en ligne range les partis de la gauche à la droite politique, mais la place n’a aucun effet sur le jeu.</li><li>On trie les cartes par courant et on forme <b>cinq pioches</b>, une par courant, face cachée. On les utilise toutes les cinq, même si un courant n’a pas son parti à la table.</li><li>On mélange les cartes de crise et on pose la première, face visible, sur le plateau. Elle se produira au début de la deuxième législature.</li><li>On tire au sort le premier joueur. Sur le plateau en ligne, c’est le siège 1. À chaque législature, on passe au joueur suivant.</li></ol>
<p>Pendant la première législature, aucun joueur ne gouverne. L’ouverture se réduit donc au draft.</p>
<h3>Étape 1. Ouverture</h3>
<ol><li><b>C’est le draft.</b> Chaque joueur choisit 4 cartes (voir ci-dessous).</li><li><b>Le gouvernement choisit son budget</b> (voir <i>Gouverner</i>).</li><li><b>La crise extérieure annoncée se produit.</b> Elle propose deux réponses, et le gouvernement en choisit une. Personne ne pose de marqueur et personne ne touche de prime. On la défausse, puis on tire la carte de la législature suivante.</li></ol>
<h3>Le draft : choisir ses cartes</h3>
<p>C’est votre seule façon régulière d’obtenir des cartes. Il a lieu à <b>chaque</b> législature, y compris la première. Tout le monde joue en même temps :</p>
<ol><li>Chaque joueur prend la première carte de <b>chacune des cinq pioches</b>. Il a donc un paquet de <b>5 cartes, une de chaque courant</b>. Il ne le montre pas.</li><li>Il en <b>garde une</b> dans sa main et passe les autres à son voisin.</li><li>Il reçoit le paquet de l’autre voisin, en garde une, et ainsi de suite.</li><li>On s’arrête quand chacun a gardé <b>4 cartes</b>. Il reste une carte par paquet : on la défausse.</li></ol>
<p>Chaque courant sort ainsi autant de fois que les autres, à chaque législature. Et quand un paquet vous arrive, les courants qui manquent vous disent ce que les autres ont gardé.</p>
<p>Les paquets passent au joueur suivant dans l’ordre du tour pendant les législatures 1 et 3, et au joueur précédent pendant les législatures 2 et 4.</p>
<p>Garder une carte est gratuit : vous ne payez que lorsque vous la jouez. Une carte que vous n’avez pas jouée reste dans votre main pour les législatures suivantes. Il n’y a pas de limite au nombre de cartes en main.</p>
<div class="fig"><figcaption>Votre premier paquet : une carte à garder, quatre à passer</figcaption><div class="cartes" style="grid-template-columns:repeat(5,minmax(0,1fr))">${['Ruissellement','Congés payés','Grand service du rail','Monnaie forte','Prime aux vrais gens'].map(n=>C(n)).join('')}</div></div>
<p class="ex"><b>Exemple.</b> Vous visez les services publics : vous gardez « Grand service du rail » et vous passez les quatre autres. Regardez aussi ce que vous donnez : si votre voisin est libéral, « Ruissellement » lui fera plaisir. À 2 ou 3 joueurs, votre premier paquet vous revient avant la fin du draft, avec les cartes dont personne n’a voulu.</p>
<h3>Étape 2. Actions</h3>
<p>Chacun fait <b>une action</b>, puis c’est au joueur suivant. On s’arrête quand tout le monde en a fait <b>4</b>. À chaque action, choisissez :</p>
${tab(['Action','Ce que vous faites'],[['<b>Jouer une carte</b>','Payez son coût, appliquez ses effets, puis posez vos cubes chez les électeurs (voir ci-dessous)'],['<b>Lever des fonds</b>','Recevez 2 crédits']])}
<p>Quelques cartes disent « Piochez ». Prenez alors les premières cartes de la pioche du même courant que cette carte. Quand une pioche est vide, on mélange les cartes défaussées de ce courant pour la refaire. S’il n’y en a aucune, prenez dans la pioche de votre choix.</p>
<h3>Jouer une carte, geste par geste</h3>
<div class="fig">${pas(C('Impôt sur les grandes fortunes'),I('de',2,[[LEN,1]],3),'<ol><li><b>Payez</b> 2 crédits.</li><li><b>Appliquez les effets.</b> La Dette passe de 3 à 2. Vous l’avez améliorée : posez un mérite ▲ dessus. Puis prenez 3 crédits.</li><li><b>Posez vos cubes.</b> C’est une carte de gauche étatique. Deux groupes aiment ce courant : « Ceux qui se lèvent tôt » et « La Jeunesse ». Posez un cube chez chacun.</li><li><b>Posez la carte</b> devant vous. C’est une mesure : elle sera défaussée après l’élection.</li></ol>')}</div>
<h3>Le tournant, une fois par partie</h3>
<p>Prendre le tournant, c’est changer de ligne politique. Au dos de votre carte de parti est écrit <b>un autre courant</b>. Après le tournant, ce sont les cartes de ce courant qui vous rapportent des points.</p>
<p>À partir de la deuxième législature, vous pouvez l’annoncer quand c’est à vous de jouer, avant votre action. Ce n’est pas une action :</p>
<ol><li>Payez <b>2 crédits</b>.</li><li>Retournez votre carte de parti. Votre premier pouvoir est perdu, le second le remplace jusqu’à la fin de la partie.</li><li>Retirez une de vos 3 voix assurées : vous n’en aurez plus que 2 à chaque élection.</li></ol>
<p>Ensuite, chaque carte du nouveau courant que vous jouez vous donne <b>1 point tout de suite</b>, deux fois par législature au maximum. Les cartes jouées avant le tournant ne comptent pas.</p>
<p class="ex"><b>Exemple.</b> Le Comité est de gauche étatique. Au dos de sa carte : « Perestroïka », avec les cartes libérales. À la deuxième législature, il a gardé trois cartes libérales pendant le draft. Il paie 2 crédits, retourne sa carte, puis joue « Ruissellement » : 1 point en plus des effets de la carte. Une deuxième carte libérale lui donnera encore 1 point, une troisième rien de plus. À la législature suivante, il pourra de nouveau gagner 2 points.</p>
<p><b>Quand le prendre ?</b> Tôt, il rapporte plus longtemps, mais il coûte 1 voix à chaque élection. Préparez-le pendant le draft : gardez plusieurs cartes du nouveau courant, puis prenez le tournant avant de les jouer. À la dernière législature, il est souvent trop tard : 2 points au maximum, pour 2 crédits et 1 voix. Vous pouvez aussi rester fidèle à votre ligne et ne jamais le prendre.</p>
<h3>Étape 3. Bilan, puis étape 4. Élection</h3><p>Elles sont expliquées plus bas.</p>

<h2 id="r-gouv">Gouverner</h2>
<p>Le parti qui gagne une élection gouverne pendant toute la législature suivante.</p>
<div class="deux"><div><h3>Avantages</h3><ul><li><b>Le budget.</b> En début de tour, il choisit entre :<br>la relance : Croissance +1, Dette +1 ;<br>la rigueur : Dette −1, Cohésion −1.<br>Il pose les marqueurs et peut toucher la prime, comme avec une carte.</li><li><b>La crise extérieure.</b> Il choisit la réponse.</li></ul></div>
<div><h3>Inconvénients</h3><ul><li><b>Il est responsable de tout.</b> Au bilan, il pose une faute sur <b>chaque</b> indicateur dans le rouge, même s’il n’y a pas touché.</li><li><b>Il s’use.</b> Il a 1 voix de moins à l’élection suivante. S’il gagne quand même, il en aura 2 de moins à celle d’après, puis 3.</li></ul></div></div>
<h3>La cohabitation</h3><p>Regardez l’écart de voix entre le premier et le deuxième de l’élection :</p>
${tab(['Écart','Qui choisit le budget ?','Qui choisit la réponse à la crise ?'],[['2 voix ou plus','Le premier','Le premier'],['0 ou 1 voix : <b>cohabitation</b>','Le premier','<b>Le deuxième</b>']])}
<p>Dans les deux cas, c’est le premier qui gouverne : il a les 3 points, l’usure et les fautes sur les indicateurs dans le rouge. Si des partis ont le même nombre de voix, la partie <a data-vers="r-egal" style="cursor:pointer;text-decoration:underline">Égalité de voix</a> dit qui est premier et qui est deuxième.</p>

<h2 id="r-bilan">Le bilan</h2>
<p>Quand tout le monde a fait ses 4 actions, on suit ces étapes dans l’ordre :</p>
<ol><li><b>Chantiers.</b> Les cartes « Chantier » jouées à la législature précédente produisent leur effet.</li><li><b>Responsabilité du gouvernement.</b> Il pose une faute sur chaque indicateur dans le rouge.</li><li><b>Points.</b> Chaque joueur compte :<br>+1 par mérite sur un indicateur dans le vert ;<br>−1 par faute sur un indicateur dans le rouge ;<br>−2 par promesse non tenue.</li><li><b>Crédits.</b> Chaque joueur reçoit son revenu.</li><li><b>Services publics.</b> Pour chacun de vos services, vous payez l’entretien et vous gagnez son point.</li></ol>
<p>On fait les étapes l’une après l’autre, pour tous les joueurs, et on avance les pions dans la galerie à chaque fois. En ligne, le bouton « Suivant » fait la même chose.</p>
<h3>Calculer son revenu</h3>
<p class="compte">la Croissance + le revenu de vos cartes − les intérêts de la Dette</p>
<p>Le résultat ne descend jamais sous 0. L’entretien des services publics se paie ensuite.</p>
<div class="fig">${pas(C('Ruissellement'),I('cr',4)+I('de',5),P('Vous avez cette carte devant vous. Elle rapporte 2.')+P('Croissance à 4. Dette à 5, donc 2 crédits d’intérêts.')+P('<b>4 + 2 − 2 = 4 crédits.</b>')+P('Si la Cohésion était dans le rouge, il y aurait grève et la carte ne rapporterait rien : 4 − 2 = 2 crédits.'))}</div>

<h2 id="r-elec">L’élection</h2>
<p>Elle a lieu juste après le bilan. Il n’y a presque rien à compter : les voix sont déjà sur les sièges de l’hémicycle. Voici d’où elles viennent :</p>
${tab(['D’où viennent les voix','Combien'],[['Voix assurées','3, ou 2 si vous avez pris le tournant'],['Vos cartes marquées « voix »','Leur total, mais 3 au maximum'],['Les groupes d’électeurs','+1 par groupe qui vote pour vous'],['Vos fautes','−1 par faute sur un indicateur dans le rouge'],['L’usure, si vous gouvernez','−1, puis −2, puis −3 si vous êtes réélu']])}
<p>Le total ne peut pas descendre sous 0. Le plus haut total gagne l’élection. <b>Le vainqueur gagne 3 points</b>, pose son pion sous la législature et gouvernera pendant la suivante.</p>
<h3 id="r-egal">Égalité de voix</h3>
<p>Il faut toujours un premier et un deuxième. Pour classer des partis à égalité, passez à la ligne suivante seulement si la précédente ne suffit pas :</p>
<ol><li>Le parti qui <b>gouvernait</b> passe derrière les autres.</li><li>Celui qui a le <b>moins de points</b> passe devant. Comptez les points après le bilan, avant les 3 points de l’élection.</li><li>Celui qui a joué <b>le plus tard</b> dans le tour passe devant.</li></ol>
<p>Le premier gouverne. Comme l’écart est de 0, il y a cohabitation : le deuxième choisira la réponse à la crise. On classe de la même façon deux partis à égalité pour la deuxième place.</p>
<p class="ex"><b>Exemple.</b> L’Ordre établi, qui gouvernait, Les Lendemains et Le Bon Sens ont tous les trois 5 voix. L’Ordre établi passe derrière. Les Lendemains ont 14 points et Le Bon Sens 11 : Le Bon Sens est premier et gouverne. Les Lendemains sont deuxièmes et choisiront la réponse à la crise.</p>
<h3>Les groupes d’électeurs</h3>
<p>Il y a cinq groupes. Chacun peut vous donner <b>1 voix</b>. Pour l’obtenir, il faut lui avoir joué plus de cartes qui lui plaisent que chacun de vos adversaires.</p>
<p><b>À chaque carte jouée, réforme ou mesure, regardez son courant et posez vos cubes :</b></p>
${tab(['Courant de la carte','Posez un cube chez'],Object.keys(COURANTS).map(c=>[`<b>${NOMC(c)}</b>${c==='eco'?' (module climat)':''}`,GROUPES.filter(g=>g[1].includes(c)).map(g=>g[0]).join(' et ')]))}
<p>Seul le courant compte. Les effets de la carte et votre parti ne changent rien aux cubes.</p>
<p><b>Ensuite, regardez chaque case où vous venez de poser un cube :</b></p>
<ul><li>Un parti a <b>plus</b> de cubes que chacun des autres : il prend le jeton du groupe et l’assied dans sa travée. C’est 1 voix.</li><li>Deux partis sont <b>à égalité</b> en tête : le jeton reste sur la place publique. Personne n’a cette voix.</li></ul>
<div class="fig"><figcaption>Exemple. Le Bon Sens a joué une carte sociale-démocrate, puis Les Lendemains « Impôt sur les grandes fortunes »</figcaption>${D.placePublique([{a:0,k:[1,0]},{a:1,k:[0,1]},{a:null,k:[0,0]},{a:null,k:[0,0]},{a:null,k:[1,1]}],[LEN,BON],false)}</div>
<p>Avec leur carte de gauche étatique, Les Lendemains ont posé deux cubes. Chez « Ceux qui se lèvent tôt », ils sont seuls : ils prennent le jeton et gagnent 1 voix. Chez « La Jeunesse », Le Bon Sens avait déjà un cube : égalité, personne n’a la voix. Le Bon Sens garde celle des Classes moyennes, où il est seul. Si Les Lendemains jouent une deuxième carte de gauche étatique, ils passent devant chez « La Jeunesse » et gagnent sa voix.</p>
<h3>Quand un groupe sanctionne le gouvernement</h3>
<p>Chaque groupe surveille un indicateur, écrit dans sa case. Si cet indicateur est dans le rouge au moment de l’élection, le groupe <b>ne donne pas sa voix au parti qui gouverne</b>, même si ce parti y a le plus de cubes. Voici ce que cela change :</p>
${tab(['Qui a le plus de cubes dans ce groupe ?','L’indicateur du groupe est dans le rouge'],[['Le parti qui gouverne','Il n’a pas cette voix. Personne d’autre ne la prend'],['Un autre parti','Rien ne change : il a la voix'],['Deux partis à égalité','Rien ne change : personne n’a la voix']])}
<p>Ce n’est qu’une voix en moins, par groupe concerné. Le gouvernement ne tombe pas et peut encore gagner l’élection. Mais cette perte s’ajoute à celle de sa faute : comme tout gouvernement, il a déjà une faute sur chaque indicateur dans le rouge, qui lui coûte 1 point et 1 voix.</p>
<p class="ex"><b>Exemple.</b> L’Ordre établi gouverne et a le plus de cubes chez Les Milieux autorisés, qui surveillent la Dette. La Dette est à 5, dans le rouge : L’Ordre établi n’a pas leur voix. Si Le Bon Sens avait eu le plus de cubes, il l’aurait eue, car il ne gouverne pas.</p>
${tab(['Groupe','Ne vote pas pour le gouvernement si'],GROUPES.map(([n,c,w])=>[n,IND[w][0]+' dans le rouge']))}
<p>Après l’élection, on retire tous les cubes et on ramène les jetons. Tout le monde repart de zéro.</p>
<h3>Juste après l’élection</h3>
<ol><li>On retire tous les marqueurs : mérites et fautes.</li><li>On défausse les mesures jouées. Les réformes restent en place.</li></ol>
<h3>Fin de la partie</h3>
<p>La partie s’arrête après la quatrième législature. La dernière élection se joue comme les autres : son vainqueur pose son pion et gagne 3 points. On ajoute alors les derniers points, dans cet ordre :</p>
<ol><li><b>Bête politique : +2 points</b> pour le parti qui a gagné le plus d’élections, la dernière comprise. Comptez vos pions sous les législatures. Il faut être seul en tête : en cas d’égalité, personne n’a ces points.</li><li><b>Étoiles :</b> chacun ajoute les ★ de ses réformes.</li></ol>
<p>Le plus haut total gagne. En cas d’égalité, la victoire est partagée.</p>
<p class="ex"><b>Exemple.</b> Le Bon Sens a gagné deux élections, Les Lendemains et L’Ordre établi une chacun : Le Bon Sens reçoit 2 points. Si Les Lendemains et Le Bon Sens en avaient gagné deux chacun, personne ne recevrait rien.</p>

<h2 id="r-ex">Un tour complet en images</h2>
<p>Trois joueurs, deuxième législature. ${J(PER)} gouverne. Chacun a 10 points et 12 crédits. Il n’y a encore aucun marqueur. Croissance 4, Cohésion 4, Dette 4, Inflation 4.</p>
<h3>Ouverture</h3><div class="fig">
${pas(geste('Draft','4 cartes chacun'),'',P('Les paquets tournent, et chaque joueur garde 4 cartes. Ils ont maintenant en main les cartes qu’ils vont jouer.'))}
${pas(geste('Budget','L’Ordre établi choisit la relance : Croissance +1, Dette +1'),X.r,P('L’Ordre établi pose un mérite sur la Croissance et une faute sur la Dette. La Dette est maintenant en crise.'))}
${pas(D.vueCrise(EVENEMENTS.find(e=>e[0]==='Canicule')),X.c,P('L’Ordre établi choisit la réponse B, « Conseiller de boire de l’eau ». ')+P('La Croissance baisse de 1 et la Cohésion de 2 : elle tombe dans le rouge. C’est une crise extérieure, donc personne ne pose de marqueur.'))}</div>
<h3>Actions</h3><div class="fig">
${pas(C('Pacte social',X.a.k),X.a.d,P(`${J(LEN)} joue en premier. La Croissance est à 4, donc la carte donne Cohésion +2.`)+P('La Cohésion sort du rouge : <b>prime de 2 points</b>. Plus un mérite, et 2 voix.'))}
${pas(C('Prime aux vrais gens',X.b.k),X.b.d,P(`${J(BON)} fait entrer l’Inflation dans le rouge et y pose une faute.`)+P('La carte donne 2 voix. Son pouvoir « Tribune » lui rend 1 crédit.'))}
${pas(C('Monnaie forte',X.d.k),X.d.d,P(`${J(PER)} paie 3 crédits au lieu de 2, parce que l’Inflation est en crise.`)+P('L’Inflation sort du rouge : <b>prime de 2 points</b> et un mérite. Mais la Croissance baisse : une faute. Il a maintenant un mérite et une faute sur la Croissance.'))}
${pas(C('Congés payés',X.e.k),X.e.d,P(`${J(LEN)} fait passer la Cohésion dans le vert. Il a déjà un mérite ici, donc il n’en pose pas d’autre. 1 voix de plus.`))}
${pas(C('Zone franche',X.f.k),X.f.d,P(`${J(BON)} joue une carte libérale : chacun peut jouer tous les courants. La Dette monte, il y pose une faute. La carte lui rapportera 2 crédits à chaque bilan.`))}
${pas(C('Impôt sur les grandes fortunes',X.g.k),X.g.d,P(`${J(PER)} fait baisser la Dette et pose un mérite. Elle reste dans le rouge, donc pas de prime.`))}
${pas(geste('Lever des fonds'),'',P('Chaque joueur utilise ses deux dernières actions pour lever des fonds. Les indicateurs ne bougent plus.'))}</div>
<h3>Bilan</h3><div class="fig"><figcaption>Le pays au moment du bilan</figcaption><div class="inds" style="margin:0">${X.fin}</div></div>
<p>La Cohésion est dans le vert, la Dette dans le rouge. Les marqueurs de la Croissance et de l’Inflation, dans le gris, ne font rien.</p>
${tab(['Parti','Avant le bilan','Mérites','Fautes','Après le bilan'],ord.map(j=>{const b=B.J[j];return[J(S.J[j].parti),B.pts[j]-(j===B.vainqueur?3:0)-b.merites+b.fautes,z(b.merites),z(-b.fautes),`<b>${B.pts[j]-(j===B.vainqueur?3:0)}</b>`]}))}
<p>Le Bon Sens a une faute sur l’Inflation, mais elle ne lui coûte rien : L’Ordre établi a sorti l’Inflation du rouge. Chacun reçoit ensuite 3 − 2 = <b>1 crédit</b>, et Le Bon Sens 2 de plus grâce à « Zone franche ».</p>
<h3>Élection</h3>
<p>Voici les cubes posés chez chaque groupe pendant cette législature. Chaque cube est une carte jouée qui lui plaît :</p>
<div class="fig">${D.placePublique(B.gr,S.J.map(p=>p.parti),false)}</div>
<p>Les Classes moyennes et La Jeunesse votent pour Les Lendemains. Chez les trois autres groupes, il y a égalité : personne n’a leur voix.</p>
${tab(['Parti','Assurées','Cartes','Groupes','Fautes','Usure','Total'],ord.map(j=>{const v=B.V[j];return[J(S.J[j].parti),v.base,z(v.cartes),z(v.groupes),z(-v.fautes),z(-v.usure),`<b>${v.total}</b>`]}))}
<div class="fig"><figcaption>L’hémicycle après l’élection</figcaption>${D.hemicycle({J:[0,1,2].map(j=>({k:S.J[j].parti,pts:B.pts[j],v:B.V[j],g:B.gr.map((g,q)=>g.a===j?q:-1).filter(q=>q>=0)})),gov:LEN,coh:null})}</div>
<p><b>Les Lendemains gagnent l’élection. Ils reçoivent 3 points, donc 16 en tout, et gouverneront la troisième législature.</b> Ils ont 4 voix d’avance sur Le Bon Sens, donc il n’y a pas de cohabitation.</p>
<p>On retire ensuite tous les marqueurs et tous les cubes. Les indicateurs, eux, restent où ils sont : la troisième législature commence avec une Dette à 5, donc toujours en crise.</p>

<h2 id="r-mots">Lexique des cartes</h2>
<dl><dt>Revenu +X</dt><dd>La carte rapporte X crédits à chaque bilan, dès celui de la législature où vous la jouez. En cas de grève, elle ne rapporte rien, sauf si elle indique « même en grève ».</dd>
<dt>Patine</dt><dd>Le revenu de la carte augmente avec le temps : 1 crédit au premier bilan, 2 au deuxième, puis 3.</dd>
<dt>Service public</dt><dd>À chaque bilan, la carte vous fait gagner 1 point, et vous payez son entretien : 1 crédit (sauf la « Sécurité sociale », qui n’en a pas). Le paiement est automatique, vous n’avez rien à faire. S’il ne vous reste aucun crédit, ce service ne rapporte pas de point cette fois-ci. Il reste en jeu et rapportera au bilan suivant.</dd></dl>
<div class="fig">${pas(C('Grand service du rail'),'<div>'+D.tuile(CARTES[id('Grand service du rail')],{paye:null})+'</div>',P('Vous jouez cette carte à la deuxième législature. Sur votre tableau, elle devient une tuile qui rappelle l’échange : 1 crédit contre 1 point.')+P('Elle compte aux bilans des législatures 2, 3 et 4. En tout, vous payez 3 crédits d’entretien et vous gagnez <b>3 points</b>.')+P('Jouée à la dernière législature, elle ne rapporterait que 1 point. Un service public se joue donc tôt.'))}</div><dl>
<dt>+X voix</dt><dd>Ces voix comptent uniquement pour la prochaine élection, même si la carte reste devant vous. Avec « à chaque élection », elles reviennent à toutes les élections. Vos cartes ne peuvent pas donner plus de 3 voix en tout.</dd>
<dt>Promesse</dt><dd>La condition est vérifiée au bilan de cette législature. Si elle n’est pas remplie, vous perdez 2 points.</dd></dl>
<div class="fig">${pas(C('Lisez sur mes lèvres'),I('de',5),P('Vous gagnez 3 voix. Mais au bilan, la Dette est à 5 alors qu’il fallait 4 ou moins : vous perdez 2 points.'))}</div>
<dl><dt>Si Croissance à 4 ou plus</dt><dd>On vérifie cette condition au moment où vous jouez la carte.</dd>
<dt>Chantier</dt><dd>L’effet arrive au bilan de la législature <b>suivante</b>. Vous posez alors les marqueurs et vous pouvez toucher la prime. Si le chantier donne un revenu, il est versé à partir de ce bilan-là. Un chantier joué pendant la dernière législature ne produit rien.</dd>
<dt>★ X</dt><dd>La carte vaut X points à la fin de la partie. Vous ne les comptez qu’une fois, tout à la fin.</dd>
<dt>★ ?</dt><dd>Le nombre de points dépend de ce que vous aurez fait. « Main invisible » donne 1 point par réforme libérale posée devant vous, elle comprise, avec un maximum de 4. On compte à la fin de la partie. Sur votre tableau, l’étoile affiche ce que la carte vaut pour l’instant.</dd>
<dt>Effacez une de vos fautes</dt><dd>Retirez une de vos fautes, sur l’indicateur de votre choix. Si vous n’en avez pas, les autres effets de la carte s’appliquent quand même.</dd>
<dt>Bouc émissaire</dt><dd>Retirez une de vos fautes sur un indicateur dans le rouge. La Cohésion baisse alors de 1, mais vous ne posez pas de faute. Si vous n’avez aucune faute à retirer, la Cohésion ne baisse pas.</dd>
<dt>L’usure vous coûte 1 voix de moins</dt><dd>Avoir deux cartes de ce type ne double pas l’effet.</dd>
<dt>Il n’y a pas d’alternative</dt><dd>La prochaine carte jouée par un adversaire coûte 1 crédit de plus, sauf si elle est libérale. L’effet s’arrête après cette carte, ou à la fin de la législature.</dd></dl>
<p>Avec toutes les réductions, le coût d’une carte ne descend jamais sous 0.</p>

<h2 id="r-cas">Cas particuliers</h2>
<h3>À 2 joueurs</h3>
<p>Un troisième parti, <b>le Marais</b>, se présente aux élections, sauf à la dernière. Personne ne le joue. Il occupe la travée du centre. Il a 3 voix, plus 1 voix par indicateur dans le rouge.</p>
<p>S’il a autant de voix que le meilleur joueur, ou plus, personne ne gouverne pendant la législature suivante. Il n’y a alors pas de budget. La crise extérieure reçoit la première des deux réponses.</p>
<p>Si c’est un joueur qui gagne, comparez seulement les voix des deux joueurs pour savoir s’il y a cohabitation. Le Marais ne choisit jamais rien.</p>
<h3>À 4 ou 5 joueurs</h3><p>Prenez deux exemplaires de chaque carte. À moins de 4, seules certaines cartes sont en double. Le plateau en ligne s’en occupe.</p>
<h3>Le module climat</h3>
<p>Jouez sans ce module la première fois. Il ajoute les cartes écologistes, le parti Les Circuits courts et un cinquième indicateur :</p>
<div class="fig">${I('cl',3)}</div>
<ul><li><b>Le Climat</b> commence à 3. Il se lit comme la Croissance : vert à 5 et 6, rouge à 1 et 2. Les mérites, les fautes et la prime marchent comme sur les autres pistes. Quand il est en crise, il n’a pas d’autre effet.</li><li><b>La Croissance pollue.</b> Chaque fois qu’elle monte, d’un cran ou de plusieurs, le Climat baisse de 1. Si c’est votre carte, votre chantier ou votre budget, vous y posez une faute. Si c’est une crise extérieure, personne n’en pose.</li><li><b>Une sixième pioche</b>, celle des cartes écologistes. Les paquets ont donc 6 cartes, toujours une de chaque courant. On en garde 4, et on défausse les deux qui restent.</li><li><b>Les électeurs.</b> Les cartes écologistes plaisent à La Jeunesse et aux Milieux autorisés.</li></ul>
<p class="ex"><b>Exemple.</b> La Croissance est à 3 et le Climat à 4. Vous jouez « Ruissellement » : la Croissance passe à 4, vous y posez un mérite. Le Climat passe à 3, vous y posez une faute. La Cohésion baisse aussi de 1, comme l’indique la carte.</p>

<h2 id="r-partis">Les partis</h2>
<p>Vous commencez avec le premier pouvoir. Le second le remplace si vous prenez le <a data-vers="r-tour" style="cursor:pointer;text-decoration:underline">tournant</a>.</p>
${tab(['Parti','Pouvoir de départ','Pouvoir après le tournant'],PARTIS.map(([a,b,,n1,t1,n2,t2])=>[`<b>${a}</b><br>${b}`,`<b>${n1}.</b> ${t1}`,`<b>${n2}.</b> ${t2}`]),'large')}

<h2 id="r-memo">Aide-mémoire</h2>
<p>L’essentiel sur une carte. En ligne, elle s’ouvre à tout moment avec le bouton « Aide-mémoire ».</p>
<!--MEMO-->
`.replace(/dome(\d)/g,'rdome$1').replace(/ ([:;!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
