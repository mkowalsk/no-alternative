{
const $=s=>document.querySelector(s),CLE='deluge-v1';
let choix=null,S=null,passe=[],vu=null,vitesse=700,minuteur=null,conf={n:3,climat:false,s:[{r:0,p:''},{r:2,p:''},{r:2,p:''},{r:2,p:''},{r:2,p:''}]};
const nom=j=>j==null?'':S.J[j].nom;

function accueil(){
  $('#accueil').innerHTML=`<h1>Après nous le déluge</h1><p>Un pays, de 2 à 5 partis, 4 législatures. Réformez, promettez, gouvernez, et tâchez que la facture arrive chez quelqu'un d'autre.</p>
  <label>Nombre de partis <select id="c-n">${[2,3,4,5].map(n=>`<option ${n===conf.n?'selected':''}>${n}</option>`).join('')}</select></label>
  <div class="sieges">${conf.s.slice(0,conf.n).map((s,i)=>`<div class="siege"><b>Siège ${i+1}</b><select id="c-r${i}" aria-label="Qui joue le siège ${i+1}"><option value="0">Humain</option><option value="2" ${+s.r===2?'selected':''}>Robot facile</option><option value="3" ${+s.r===3?'selected':''}>Robot moyen</option><option value="1" ${+s.r===1?'selected':''}>Robot difficile</option></select><select id="c-p${i}" aria-label="Parti du siège ${i+1}"><option value="">Parti au hasard</option>${PARTIS.map((p,k)=>k<5||conf.climat?`<option value="${k}" ${s.p===''+k?'selected':''} ${conf.s.slice(0,conf.n).some((o,q)=>q!==i&&o.p===''+k)?'disabled':''}>${p[0]} (${p[1].split(' (')[0]})</option>`:'').join('')}</select></div>`).join('')}</div>
  <p><label><input type="checkbox" id="c-c" ${conf.climat?'checked':''}> Module climat (déconseillé pour la première partie)</label></p>
  <button class="fort" id="c-go">Commencer</button> <a class="lien" href="#regles">Lire les règles</a>`}
function sauve(){try{localStorage.setItem(CLE,JSON.stringify({S,passe:passe.slice(-15),conf,vitesse}))}catch{}}
const humains=()=>S.J.filter(p=>!p.robot);
function regard(){const h=humains(),q=S.attente;if(q.j!=null&&!S.J[q.j].robot)return h.length>1&&vu!==q.j?null:q.j;return h.length===1?h[0].i:null}

// ---- Bilan pas à pas : ce qu'on ferait à la table, pion par pion
let etape=0,etapeT=0;
const enBilan=()=>['bilan','fin'].includes(S.attente.type)&&S.bil;
const RANGS=[['chantiers','Chantiers','Les chantiers livrés et leurs primes.',1],['merites','Mérites','+1 point par mérite ▲ sur un indicateur dans le vert.',1],['fautes','Fautes','−1 point par faute ▼ sur un indicateur dans le rouge.',-1],['promesses','Promesses','−2 points par promesse non tenue.',1],['services','Services publics','+1 point par service public payé.',1]];
function etapes(){const b=S.bil,l=RANGS.map(([k,n,x,s])=>({n,x,d:b.J.map(j=>s*(j[k]||0))})).filter(e=>e.d.some(Boolean));
  l.push({n:'Élection',x:b.vainqueur==null?'Le Marais l’emporte : personne ne gouvernera.':b.finale?`${nom(b.vainqueur)} : dernière élection gagnée, +${REGLE.elec} points.${b.egal?' '+b.egal:''}`:`${nom(b.vainqueur)} : élection gagnée, +${REGLE.elec} points et prochain gouvernement${b.coh!=null?`, en cohabitation avec ${nom(b.coh)}`:''}.${b.egal?' '+b.egal:''}`,d:S.J.map(p=>b.vainqueur===p.i?REGLE.elec:0),el:1});
  if(b.finale)l.push({n:'Bête politique',x:b.prime?.length?`${nom(b.prime[0])} : le plus d’élections gagnées, +${REGLE.prime} points.`:'Plusieurs partis sont à égalité pour le nombre d’élections gagnées : personne n’a la prime.',d:S.J.map(p=>b.prime?.includes(p.i)?REGLE.prime:0)});
  if(b.finale)l.push({n:'Étoiles',x:'Chacun ajoute les ★ de ses réformes.',d:b.J.map(j=>j.cartes||0)});return l}
// Ce que montre le plateau : l'état courant avec sa projection, ou l'étape du bilan
function vuePts(ap){if(!enBilan())return S.J.map(p=>p.pts);const l=etapes(),k=S.attente.type==='fin'?l.length:etape;return S.J.map(p=>S.bil.pts[p.i]-l.slice(k).reduce((a,e)=>a+e.d[p.i],0))}
function central(ap){const b=enBilan()?S.bil:ap.bil,l=enBilan()?etapes():null,fait=l&&(S.attente.type==='fin'||l.slice(0,etape).some(e=>e.el)),pts=vuePts(),av=b===S.bil&&!fait,gov=av?b.gov:S.gov,coh=av?b.coh0:S.coh;
  return hemicycle({J:S.J.map(p=>({k:p.parti,pts:pts[p.i],v:b.V[p.i],g:b.gr.map((g,q)=>g.a===p.i?q:-1).filter(q=>q>=0)})),marais:b.marais,gov:gov!=null?S.J[gov].parti:null,coh:coh!=null?S.J[coh].parti:null})}
// Vainqueurs des élections déjà votées (celle du bilan en cours n'apparaît qu'à son étape)
function gagnants(){const l=[...(S.elus||S.J.flatMap(p=>Array(p.elu||0).fill(p.i)))],cache=S.attente.type==='bilan'&&S.bil&&!etapes().slice(0,etape).some(e=>e.el);
  return l.slice(0,cache?S.t-1:4).map(j=>j==null?null:S.J[j].parti)}
// Le plateau de jeu : ce qui serait posé sur la table, et rien d'autre
function plateau(ap){const cours=S.t>1&&['draft','budget','arbitrage'].includes(S.attente.type),num=cours?S.t-2:S.t-1,e=EVENEMENTS[S.ev[num]],b=enBilan()&&S.bil.mer?S.bil:null,I=b?b.I:S.I;
  const ind=i=>i in I?vueInd(i,I[i],S.J.flatMap(p=>[(b?b.mer[p.i]:p.mer).includes(i)?[p.parti,1]:0,(b?b.fau[p.i]:p.fau).includes(i)?[p.parti,0]:0]).filter(Boolean)):'';
  return`<div class="plateau"><div class="cote g">${pisteLeg(S.t,gagnants())}<div class="annonce"><h3>${e?cours?'Crise à résoudre':'Prochaine crise':'Crises'}</h3>${e?`<div data-crise="${S.ev[num]}">${vueCrise(e)}</div>`:'<p class="vide">Plus de crise à venir : c’est la dernière législature.</p>'}${dosCrise(EVENEMENTS.length-Math.min(S.ev.length,num+1))}</div>${ind('cl')&&ind('cl')+'<p class="pt">Baisse de 1 chaque fois que la Croissance monte.</p>'}</div>
  <div class="roule">${central(ap)}</div>
  <div class="cote d"><h3>L’état du pays</h3>${ind('cr')}${ind('co')}${ind('de')}${ind('inf')}</div>
  <div class="bas-p"><h3>Place publique : les électeurs</h3>${placePublique(enBilan()?S.bil.gr:groupes(S),S.J.map(p=>p.parti),S.climat)}</div></div>`}
// Repères propres à la version en ligne, hors du plateau
function reperes(ap){const q=S.attente,ou={draft:0,budget:0,arbitrage:0,action:1,bilan:2,fin:3}[q.type]+(q.type==='bilan'&&etapes().slice(0,etape).some(e=>e.el)?1:0),n=Math.min(ACTIONS,Math.floor(S.k/S.n)+1);
  return`<div class="reperes"><div class="ph">${[q.type==='draft'?`Draft (carte ${q.tour} sur ${GARDE})`:'Ouverture',ou===1?`Actions (${n} sur ${ACTIONS})`:'Actions','Bilan','Élection'].map((x,i)=>`<span class="${i===ou?'on':i<ou?'fait':''}">${x}</span>`).join('')}</div><ul class="coups" aria-label="Derniers coups">${S.log.slice(-3).reverse().map(l=>`<li>${l.j!=null?pion(S.J[l.j].parti)+' ':''}${l.txt}</li>`).join('')}</ul><button id="neuve">Nouvelle partie</button>${ap?'<p class="pt"> <b>Tuile jaune</b> : le parti qui gouverne. <b class="fau">−1</b> : voix perdue par une faute ou l’usure du pouvoir.</p>':''}</div>`}
const pastille=j=>jeton(S.J[j].parti);
let dos=new Set(),quitter=false,hautAvant=null;
// « au Bon Sens », « du Comité », « des Lendemains »
const a_=n=>('à '+n).replace(/^à Le /,'au ').replace(/^à Les /,'aux '),de_=n=>('de '+n).replace(/^de Le /,'du ').replace(/^de Les /,'des ');
const moyen=x=>x?sg(x):'0';
// Carte de parti : la face active, ou l'autre côté si on la retourne
function carteParti(p){const d=PARTIS[p.parti],vuDos=dos.has(p.i),second=vuDos!==p.flip;
  return`<div class="cparti ${vuDos?'verso':''}" style="--c:${COUL[p.parti]}"><div class="pt">${vuDos?(p.flip?'Ancien pouvoir, perdu':'Dos de la carte : pouvoir après le tournant'):'Pouvoir actif'}</div><b>${d[second?5:3]}</b><p>${d[second?6:4]}</p>${vuDos&&!p.flip?'<p class="pt">Prendre le tournant : payez 2 crédits, et 2 voix assurées au lieu de 3.</p>':''}<button data-dos="${p.i}">${vuDos?'Voir la face':'Voir le dos'}</button></div>`}
function tapis(p,ap,grand){const b=ap?.bil.J[p.i],q=S.attente,g=S.gov===p.i,R=enJeu(p).map(x=>({x,c:CARTES[x.c]}));
  const T=l=>l.map(({x,c})=>tuile(c,{etoile:c.t==='R'?etoile(S,p,c):0,revenu:c.t==='R'?revenu(S,x):0,chantier:c.ch&&S.t<=x.t,paye:c.svc&&b?!(b.impayes&&b.services===0):null})).join('');
  const sv=R.filter(r=>r.c.svc),au=R.filter(r=>r.c.t==='R'&&!r.c.svc),me=R.filter(r=>r.c.t==='M');
  const det=b?[['mérites',b.merites],['fautes',-b.fautes],['élection',ap.bil.vainqueur===p.i?REGLE.elec:0],['services',b.services],['promesses',b.promesses],...(ap.bil.finale?[['bête politique',ap.bil.prime?.includes(p.i)?REGLE.prime:0],['★',b.cartes]]:[])].filter(x=>x[1]):[];
  const dp=b?ap.bil.pts[p.i]-p.pts:0,v=(ap?ap.bil:S.bil)?.V[p.i];
  return`<section class="tapis ${grand?'grand':''} ${q.j===p.i?'actif':''}" style="--c:${COUL[p.parti]}"><div class="h">${pion(p.parti)}<h2>${p.nom}</h2>${grand?'<span class="pt">Votre tableau</span>':''}${g?'<span class="gouv">Gouverne</span>':''}<span class="pt" style="margin-left:auto">${pl(p.main.length,'carte')} en main</span></div>
  <div class="cpt"><div><span class="lib">Points</span><strong>${vuePts()[p.i]}</strong>${b?`<span class="${dp<0?'fau':'mer'}">${moyen(dp)} au bilan</span><small>${det.map(([n,x])=>`${n} ${sg(x)}`).join(', ')||'rien à compter'}</small>`:''}</div>
  <div><span class="lib">Crédits</span><strong>${p.cr}</strong>${pieces(p.cr)}${b?`<span class="${b.revenu<0?'fau':'mer'}">${moyen(b.revenu)} au bilan</span><small>Croissance ${ap.bil.I.cr}${b.cartes$?`, cartes +${b.cartes$}`:''}${b.interets?`, intérêts −${b.interets}`:''}${b.sobre?`, cartes gardées +${b.sobre}`:''}${b.entretien?`, entretien −${b.entretien}`:''}${ap.bil.greve?', grève':''}</small>`:''}</div>
  <div><span class="lib">Voix</span><strong>${v?v.total:'–'}</strong>${v?`<small>${pl(v.base,'assurée')}${[['cartes',v.cartes],['groupes',v.groupes],['fautes',-v.fautes],['usure',-v.usure]].filter(x=>x[1]).map(([n,x])=>`, ${n} ${sg(x)}`).join('')}</small>`:''}</div>
  <div><span class="lib">Étoiles</span><strong class="or">★ ${etoiles(S,p)}</strong><small>points ajoutés à la fin de la partie</small></div></div>
  <div class="zones">${carteParti(p)}<div class="zone"><h3>Services publics</h3><p class="pt">Rapportent des points à chaque bilan.</p>${T(sv)||'<p class="vide">Aucun</p>'}</div><div class="zone"><h3>Autres réformes</h3><p class="pt">Restent jusqu’à la fin.</p>${T(au)||'<p class="vide">Aucune</p>'}</div><div class="zone"><h3>Mesures de ce tour</h3><p class="pt">Défaussées après l’élection.</p>${T(me)||'<p class="vide">Aucune</p>'}${p.pro.length?p.pro.map(x=>`<p class="${tenu(S,x)?'mer':'fau'}">Promesse : ${cond(x)}. ${tenu(S,x)?'Tenue pour l’instant':'Non tenue : −2 points'}</p>`).join(''):''}</div></div></section>`}
const B=(a,t,ok=true,cl='')=>`<button data-a='${JSON.stringify(a)}' class="${cl}" ${ok?'':'disabled'}>${t}</button>`;
function barre(){const q=S.attente,p=q.j!=null?S.J[q.j]:null,u=passe.length?'<button id="annule">Annuler</button>':'';
  if(quitter)return`<div class="act"><p>Commencer une nouvelle partie ? Celle-ci sera perdue.</p><button class="clair" id="neuve-oui">Nouvelle partie</button><button id="neuve-non">Continuer celle-ci</button></div>`;
  if(choix?.tournant){const d=PARTIS[p.parti];return`<div class="act"><p>Prendre le tournant ? Vous payez 2 crédits, vous n’aurez plus que 2 voix assurées au lieu de 3, et « ${d[3]} » est remplacé par « ${d[5]} » : ${d[6]}</p>${B({type:'tournant',ok:1},'Prendre le tournant')}<button id="renonce">Retour</button></div>`}
  if(choix)return`<div class="act"><p>Quelle faute effacer ?</p>${choix.f.map(f=>B({...choix.a,f},nomI(f)+(crise(f,S.I[f])?' (en crise)':''))).join('')}<button id="renonce">Retour</button></div>`;
  if(q.type==='fin')return`<div class="act"><p>Partie terminée.</p><button id="resultat">Voir le résultat</button><button id="neuve">Nouvelle partie</button></div>`;
  if(q.type==='bilan'){const l=etapes(),e=l[etape-1],x=l[etape],nb=d=>S.J.filter(p=>d[p.i]).map(p=>`<span class="mvt">${pion(p.parti)} ${sg(d[p.i])}</span>`).join(' ');
    return`<div class="act bilan"><p><b>${e?e.n:`Bilan de la législature ${S.t}`}</b>${e?`${e.x} ${nb(e.d)}`:`${S.bil.cri.length?'En crise : '+S.bil.cri.map(nomI).join(', ')+'.':'Aucune crise. Quelqu’un a dû se tromper.'}${S.bil.greve?' Grève : les réformes ne rapportent pas de crédits.':''}`}</p>${x?`<button class="clair" id="compte">Suivant : ${x.n}</button>${etape<l.length-1?'<button id="toutcompte">Tout compter</button>':''}`:`<button class="clair" id="suite">${S.bil.finale?'Voir le résultat':'Législature suivante'}</button>`}</div>`}
  if(!p||p.robot)return`<div class="act"><p>${p.nom} réfléchit…</p></div>`;
  if(q.type==='budget')return`<div class="act"><p>${p.nom}, choisissez votre budget.</p>${B({b:'relance'},'Relance : Croissance +1, Dette +1')}${B({b:'rigueur'},'Rigueur : Dette −1, Cohésion −1')}${u}</div>`;
  if(q.type==='arbitrage'){const e=EVENEMENTS[S.ev[S.t-2]];return`<div class="act"><p>${e[0]}. ${p.nom}, choisissez la réponse${S.coh===p.i?' (cohabitation)':''}.</p>${[0,1].map(r=>B({r},`${'AB'[r]}. ${e[2+r][0]} : ${effets(e[2+r][1])}`)).join('')}${u}</div>`}
  if(q.type==='draft'){const reste=S.paq[p.i].length-1,v=nom(voisin(S,p.i));return`<div class="act"><p>${p.nom}, gardez une carte de ce paquet. ${q.plus?'C’est votre carte en plus (Congrès permanent).':q.tour<GARDE?`Les ${reste} autres passent ${a_(v)}.`:p.pouv==='conq'&&!p.flip?`Vous garderez ensuite une carte de plus (Congrès permanent).`:reste>1?`Les ${reste} dernières seront défaussées.`:'La dernière sera défaussée.'}<span class="avoir">${pl(p.cr,'crédit')} ${pieces(p.cr)}</span></p></div>`}
  const n=ACTIONS-Math.floor(S.k/S.n);
  return`<div class="act"><p>${p.nom}, il vous reste ${pl(n,'action')}. Jouez une carte, ou :<span class="avoir">${pl(p.cr,'crédit')} ${pieces(p.cr)}</span></p>${B({type:'fonds'},`Lever des fonds +${gainFonds(p)}`)}${p.flip?'':B({type:'tournant'},S.t<2?'Tournant (dès la 2e législature)':p.cr<2?'Tournant (il faut 2 crédits)':'Tournant…',possible(S,p,{type:'tournant'}))}${u}</div>`}
function rendu(){
  const on=!!S;$('#accueil').hidden=on;$('#partie').hidden=!on;if(!on){accueil();$('#voile').innerHTML='';return}
  S.J.forEach(p=>p.nom=PARTIS[p.parti][0]); // parties enregistrées avant un changement de nom
  const q=S.attente,r=regard(),p=r!=null?S.J[r]:null,moi=p&&q.j===r,jl=document.querySelector('#journal ol')?.scrollTop,ap=['bilan','fin'].includes(q.type)?null:apercu(S),adv=S.J.filter(x=>x!==p);
  const haut=q.type==='draft',paquet=haut&&moi?`<section class="paquet"><h2>${q.plus?'Une carte de plus':`Paquet ${q.tour} sur ${GARDE}`}</h2><p class="pt">${q.tour>1&&!q.plus?`Reçu ${de_(nom(voisin(S,p.i,-1)))}. `:''}${q.tour<GARDE?'Gardez-en une, le reste continue son chemin.':'Gardez-en une, le reste part à la défausse.'}</p><div class="cartes">${S.paq[p.i].map((id,m)=>vueCarte(id,cout(S,p,id),B({m},'Garder'))).join('')}</div></section>`:'';
  if(q.type==='bilan'&&etapeT!==S.t){etapeT=S.t;etape=0}
  const lieux={},crisePosee=$('#partie [data-crise]')?.dataset.crise,gauche=$('.roule')?.scrollLeft;document.querySelectorAll('#partie [data-pion]').forEach(e=>lieux[e.dataset.pion]=[+e.dataset.x,+e.dataset.y]);const assis=new Set([...document.querySelectorAll('#partie [data-siege]')].map(e=>e.dataset.siege));
  const mainVue=p?`<section><h2>Votre main</h2><div class="cartes">${[...p.main].sort((a,b)=>CARTES[a].c.localeCompare(CARTES[b].c)||a-b).map(id=>{const k=cout(S,p,id),a={type:'joue',c:id};return vueCarte(id,k,moi&&q.type==='action'?B(a,possible(S,p,a)?'Jouer':'Trop chère',possible(S,p,a)):'')}).join('')||'<p>Main vide.</p>'}</div></section>`:'';
  if(haut!==hautAvant){hautAvant=haut;scrollTo(0,0)}
  $('#partie').innerHTML=(haut?reperes(ap)+barre()+paquet+mainVue+plateau(ap):plateau(ap)+reperes(ap)+barre()+(q.type==='bilan'?`<details class="bloc" id="detail" ${detail?'open':''}><summary>Voir tout le calcul</summary>${vueBilan()}</details>`:'')+mainVue)+`${p?tapis(p,ap,true):''}
  <section><h2>${p?'Les autres partis':'Les partis'}</h2><div class="advs">${adv.map(x=>tapis(x,ap,false)).join('')}</div></section>
  <section class="bloc" id="journal"><h3>Journal</h3><ol>${S.log.slice(-60).reverse().map(l=>`<li>${l.j!=null?`<b>${nom(l.j)}</b> `:''}${l.txt}</li>`).join('')}</ol></section>
  <section><label>Vitesse des robots <select id="vit">${[[1500,'Lente'],[700,'Normale'],[120,'Rapide']].map(([v,t])=>`<option value="${v}" ${v===vitesse?'selected':''}>${t}</option>`).join('')}</select></label> <button id="copie">Copier le journal</button></section>`;
  if(gauche)$('.roule').scrollLeft=gauche;anime(lieux,assis,crisePosee);
  if(jl)document.querySelector('#journal ol').scrollTop=jl;
  $('#voile').innerHTML=q.type==='fin'&&!S.vuFin?`<div class="voile" role="dialog" aria-label="Résultat"><div>${vueFin()}</div></div>`:q.j!=null&&!S.J[q.j].robot&&r==null?`<div class="voile"><div><h2>Au tour ${de_(nom(q.j))}</h2><p>Les autres joueurs regardent ailleurs.</p><button class="fort" id="devoile">Voir ma main</button></div></div>`:'';
  $('#voile').hidden=vue!=='plateau';
  $('#voile button')?.focus({preventScroll:true});sauve();robots()}
let detail=false;
function anime(lieux,assis,crisePosee){if(!Object.keys(lieux).length||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const cr=$('#partie [data-crise]');if(cr&&cr.dataset.crise!==crisePosee)cr.animate([{transform:'translateY(70px) rotateY(180deg)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:'ease-out'});
  document.querySelectorAll('#partie [data-pion]').forEach(e=>{const o=lieux[e.dataset.pion];if(!o)return;const dx=o[0]-e.dataset.x,dy=o[1]-e.dataset.y;if(Math.abs(dx)+Math.abs(dy)>1)e.firstElementChild.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:Math.min(700,vitesse+200),easing:'ease-in-out'})});
  document.querySelectorAll('#partie [data-siege]').forEach(e=>{if(!assis.has(e.dataset.siege))e.firstElementChild.animate([{transform:'scale(0)'},{transform:'scale(1.35)',offset:.6},{transform:'none'}],{duration:Math.min(500,vitesse+150)})})}
function vueBilan(){const b=S.bil,z=x=>x===0?'0':sg(x);
  return`<div class="scroll"><table class="large"><thead><tr><th>Points</th><th>Chantiers</th><th>Mérites</th><th>Fautes</th><th>Promesses</th><th>Services publics</th><th>Élection</th>${b.finale?'<th>Bête politique</th><th>★</th>':''}<th>Total</th><th>Crédits</th></tr></thead><tbody>${S.J.map(p=>{const x=b.J[p.i];return`<tr><td>${pastille(p.i)}</td><td>${z(x.chantiers||0)}</td><td>${z(x.merites)}</td><td>${z(-x.fautes)}</td><td>${z(x.promesses)}</td><td>${z(x.services)}</td><td>${b.vainqueur===p.i?sg(REGLE.elec):'0'}</td>${b.finale?`<td>${b.prime?.includes(p.i)?sg(REGLE.prime):'0'}</td><td>${z(x.cartes)}</td>`:''}<td><b>${b.pts[p.i]}</b></td><td>${z(x.revenu)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="scroll"><table class="large"><thead><tr><th>Voix</th><th>Base</th><th>Cartes</th><th>Groupes</th><th>Fautes</th><th>Usure</th><th>Total</th></tr></thead><tbody>${S.J.map(p=>{const v=b.V[p.i];return`<tr><td>${pastille(p.i)}</td><td>${v.base}</td><td>${z(v.cartes)}</td><td>${z(v.groupes)}</td><td>${z(-v.fautes)}</td><td>${z(-v.usure)}</td><td><b>${v.total}</b></td></tr>`}).join('')}${b.marais!=null?`<tr><td>Le Marais</td><td colspan="5">3 + ${pl(b.cri.length,'crise')}</td><td><b>${b.marais}</b></td></tr>`:''}</tbody></table></div>`}
function vueFin(){const o=[...S.J].sort((a,b)=>b.pts-a.pts),g=o.filter(p=>p.pts===o[0].pts);
  return`<h2>${g.map(p=>p.nom).join(' et ')} : l’Histoire vous retiendra</h2><table><thead><tr><th>Parti</th><th>Élections gagnées</th><th>Points</th></tr></thead><tbody>${o.map(p=>`<tr><td>${pastille(p.i)}${p.robot?' robot '+['facile','moyen','difficile'][p.niv??(p.facile?0:2)]:''}</td><td>${(p.elu||0)}</td><td><b>${p.pts}</b></td></tr>`).join('')}</tbody></table><button class="fort" id="neuve">Nouvelle partie</button> <button id="ferme">Revoir le plateau</button>`}
function robots(){clearTimeout(minuteur);const q=S?.attente;if(vue==='plateau'&&!quitter&&q?.j!=null&&S.J[q.j].robot)minuteur=setTimeout(()=>{do appliquer(S,robot(S));while(S.attente.type==='draft'&&S.J[S.attente.j].robot);rendu()},q.type==='draft'?0:vitesse)}
function coup(a){if(a.type==='tournant'&&!a.ok){choix={tournant:1};return rendu()}const f=S.attente.type==='action'&&!a.f?choixFaute(S,S.J[S.attente.j],a):[];if(f.length>1){choix={a,f};return rendu()}choix=null;passe.push(JSON.stringify(S));if(passe.length>40)passe.shift();const j=S.attente.j,seance=S.attente.type==='draft';appliquer(S,a);if(seance)passe=[];if(S.attente.j!==j)vu=null;rendu()}

let vue='plateau';
function route(){const h=location.hash.slice(1);vue=['regles','cartes'].includes(h)?h:'plateau';
  for(const v of['plateau','regles','cartes'])$('#v-'+v).hidden=v!==vue;
  document.querySelectorAll('header nav a').forEach(a=>a.getAttribute('href')==='#'+vue?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(vue==='cartes'&&!$('#v-cartes').innerHTML)$('#v-cartes').innerHTML='<h1 style="font-size:40px;margin-bottom:14px">Toutes les cartes</h1>'+Object.entries(COURANTS).map(([k,[n]])=>`<section><h2>${n}${k==='eco'?' (module climat)':''}</h2><div class="cartes">${CARTES.filter(c=>c.c===k).map(c=>vueCarte(c.id)).join('')}</div></section>`).join('');
  $('#voile').hidden=vue!=='plateau';scrollTo(0,0);if(S)robots()}
document.addEventListener('click',e=>{const s=e.target.closest('[data-vers]');if(s){document.getElementById(s.dataset.vers).scrollIntoView();return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.dos){const i=+b.dataset.dos;dos.has(i)?dos.delete(i):dos.add(i);const y=scrollY;rendu();scrollTo(0,y);return}
  if(b.dataset.a)return coup(JSON.parse(b.dataset.a));
  switch(b.id){
    case'memo-ouvre':$('#memo').showModal();return;case'memo-ferme':$('#memo').close();return;
    case'c-go':S=nouvelle({climat:conf.climat,sieges:conf.s.slice(0,conf.n).map(s=>({robot:!!+s.r,niv:[2,2,0,1][+s.r],parti:s.p===''?null:+s.p}))});passe=[];vu=null;etapeT=0;break;
    case'renonce':choix=null;break;
    case'annule':choix=null;S=JSON.parse(passe.pop());etapeT=0;vu=S.attente.j;break;
    case'devoile':vu=S.attente.j;break;
    case'compte':etape++;break;case'toutcompte':etape=etapes().length;break;
    case'suite':appliquer(S,{});vu=null;break;
    case'ferme':S.vuFin=true;break;case'resultat':S.vuFin=false;break;
    case'neuve-non':quitter=false;break;
    case'neuve':if(S.attente.type!=='fin'){quitter=true;rendu();$('.act').scrollIntoView({block:'nearest'});$('#neuve-non').focus();return}
    case'neuve-oui':quitter=false;choix=null;S=null;passe=[];clearTimeout(minuteur);try{localStorage.removeItem(CLE)}catch{}break;
    case'copie':navigator.clipboard?.writeText(S.log.map(l=>(l.j!=null?nom(l.j)+' ':'')+l.txt).join('\n')).then(()=>b.textContent='Journal copié',()=>b.textContent='Copie refusée');return;
    default:return}
  rendu()});
document.addEventListener('change',e=>{const t=e.target,m=t.id.match(/^c-([rp])(\d)$/);
  if(t.id==='vit'){vitesse=+t.value;sauve();robots();return}
  if(t.id==='c-n')conf.n=+t.value;else if(t.id==='c-c'){conf.climat=t.checked;if(!t.checked)conf.s.forEach(s=>{if(s.p==='5')s.p=''})}else if(m)conf.s[m[2]][m[1]]=m[1]==='r'?+t.value:t.value;else return;
  const pris=new Set();conf.s.slice(0,conf.n).forEach(s=>{if(s.p!==''&&pris.has(s.p))s.p='';pris.add(s.p)});accueil();document.getElementById(t.id)?.focus()});
addEventListener('hashchange',route);
document.addEventListener('toggle',e=>{if(e.target.id==='detail')detail=e.target.open},true);
try{const d=JSON.parse(localStorage.getItem(CLE));if(d){S=d.S;const vieux=S?.marche;if(S)migre(S);passe=vieux?[]:d.passe||[];conf=d.conf;vitesse=d.vitesse}}catch{}
route();rendu();
}
