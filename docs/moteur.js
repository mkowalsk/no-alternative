// Moteur du jeu, sans affichage. L'état S est du JSON pur : sauvegarde et annulation se font par copie.
if(typeof require!=='undefined'&&typeof CARTES==='undefined')Object.assign(globalThis,require('./cartes.js'));
const TOURS=4,ACTIONS=4,GARDE=4; // un paquet : une carte par courant (5, ou 6 avec le climat)
const REGLE={sob:2,tour:{pts:1,max:2,cr:-2,seuil:3},gache:.25,flou:18,elec:3,prime:2,wv:[.25,.45,.7]};
const crise=(i,v)=>IND[i][1]>0?v<=2:v>=5, bien=(i,v)=>IND[i][1]>0?v>=5:v<=2;
const carte=id=>CARTES[id];
function alea(S){S.seed=(S.seed+0x6D2B79F5)|0;let t=Math.imul(S.seed^S.seed>>>15,1|S.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function melange(S,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(alea(S)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const note=(S,j,txt)=>{if(!S.essai)S.log.push({t:S.t,j,txt})};
const nomI=i=>IND[i][0];

function nouvelle({sieges,climat=false,seed}){
  const n=sieges.length,S={n,climat,seed:seed??(Math.random()*2**31|0),t:0,gov:null,coh:null,tina:null,primes:[],log:[],hist:[],I:{},def:[],attente:null};
  for(const i in IND)if(climat||i!=='cl')S.I[i]=IND[i][2];
  S.pioche=[];CARTES.forEach(c=>{if(climat||c.c!=='eco')for(let k=0;k<(n>=4?2:c.q);k++)S.pioche.push(c.id)});melange(S,S.pioche);
  const pris=new Set(sieges.map(s=>s.parti).filter(x=>x!=null)),libres=melange(S,PARTIS.map((_,i)=>i).filter(i=>(climat||i<5)&&!pris.has(i)));
  const cs=Object.keys(COURANTS).filter(c=>climat||c!=='eco');
  S.J=sieges.map((s,i)=>{const parti=s.parti??libres.pop();return{i,robot:!!s.robot,facile:!!s.facile,niv:s.niv??(s.facile?0:2),parti,pouv:PARTIS[parti][2],nom:PARTIS[parti][0],pts:10,cr:8,main:[],tab:[],enc:[],mer:[],fau:[],pro:[],v:0,base:3,flip:false,flags:[],mand:0,nmand:0,
    gout:[...cs,null][Math.floor(alea(S)*(cs.length+1))],wv:REGLE.wv[Math.floor(alea(S)*3)],virage:2+Math.floor(alea(S)*4)}});
  S.ev=melange(S,EVENEMENTS.map((_,i)=>i)).slice(0,TOURS-1);
  debutTour(S);return S}
// Une pile par courant (rangées ensemble dans S.pioche). Pile vide : on mélange la défausse de ce courant ; à défaut, une carte d'une autre pile.
function tire(S,c){const du=x=>carte(x).c===c;let k=S.pioche.findLastIndex(du);
  if(k<0&&S.def.some(du)){S.pioche.push(...melange(S,S.def.filter(du)));S.def=S.def.filter(x=>!du(x));k=S.pioche.length-1}
  if(k<0){if(!S.pioche.length){S.pioche=melange(S,S.def);S.def=[]}k=S.pioche.length-1}
  return k<0?null:S.pioche.splice(k,1)[0]}
const courantsPaquet=S=>Object.keys(COURANTS).filter(c=>S.climat||c!=='eco');
function donne(S,p,k,q){while(k-->0){const c=tire(S,q);if(c!=null)p.main.push(c)}}
const plus=(a,x)=>{if(!a.includes(x))a.push(x)}, moins=(a,x)=>{const k=a.indexOf(x);if(k>=0)a.splice(k,1)};
function bouge(S,p,i,d,cube=true){
  if(!(i in S.I))return;
  const o=S.I[i],v=Math.max(1,Math.min(6,o+d));if(v===o)return;
  S.I[i]=v;if(i==='cr'&&v>o)bouge(S,p,'cl',-1); // module climat : la Croissance pollue
  if(!p)return;
  const bon=(v-o)*IND[i][1]>0;
  if(bon&&crise(i,o)&&!crise(i,v)&&!S.primes.includes(i)&&!p.fau.includes(i)){S.primes.push(i);p.pts+=2;note(S,p.i,`sort ${nomI(i)} de la crise : +2 points`)}
  if(!cube)return;if(bon)return plus(p.mer,i);
  if(p.pouv==='plan'&&!p.flip&&(!p.flags.includes('E')||p.flags.includes('E+'))){plus(p.flags,'E');plus(p.flags,'E+');return} // Planification : première carte (ou budget) qui dégrade
  plus(p.fau,i)}
function cout(S,p,id){const c=carte(id);let k=c.k+(S.I.inf>=5?1:0);
  if(S.tina!=null&&S.tina!==p.i&&c.c!=='lib')k++;
  return Math.max(0,k)}
const tenu=(S,[i,s])=>IND[i][1]>0?S.I[i]>=s:S.I[i]<=s;
const fautesEffacables=(S,p,criseSeule)=>[...p.fau].sort((a,b)=>crise(b,S.I[b])-crise(a,S.I[a])).filter(i=>!criseSeule||crise(i,S.I[i]));
const retireFaute=(S,p,criseSeule,choix)=>{const f=fautesEffacables(S,p,criseSeule),i=f.includes(choix)?choix:f[0];if(!i)return false;moins(p.fau,i);note(S,p.i,`efface sa faute sur ${nomI(i)}`);return true};
// Courant visé après le tournant (dos de la carte de parti)
const cible=p=>PARTIS[p.parti][7];
// Fautes entre lesquelles l'action a oblige à choisir (vide si aucune)
const choixFaute=(S,p,a)=>{if(a.type!=='joue')return[];const c=carte(a.c);return['efface','bouc'].includes(c.sp)?fautesEffacables(S,p,c.sp==='bouc'):[]};
function joue(S,p,id,f){moins(p.flags,'E+');
  const c=carte(id);p.cr-=cout(S,p,id);p.main.splice(p.main.indexOf(id),1);
  note(S,p.i,`joue « ${c.n} »`);S.derniere={j:p.i,c:id};
  if(S.tina!=null&&S.tina!==p.i)S.tina=null;
  const prem=!p.flags.includes(c.t);plus(p.flags,c.t);
  if(prem&&c.t==='M'&&p.pouv==='meet'&&!p.flip)p.cr+=1;
  if(prem&&c.t==='R'&&p.pouv==='bourse'&&!p.flip)p.cr+=1;
  if(p.flip&&c.c===cible(p)){const k=p.flags.filter(x=>x==='T').length;if(k<REGLE.tour.max){p.flags.push('T');p.pts+=REGLE.tour.pts;note(S,p.i,`suit sa nouvelle ligne : +${REGLE.tour.pts} point`)}}
  let ind=c.ind||{};if(c.si)ind=S.I[c.si[0]]>=c.si[1]?c.si[2]:c.si[3];
  for(const i in ind)bouge(S,p,i,ind[i]);
  p.cr+=c.now||0;p.v+=c.v||0;if(c.pro)p.pro.push(c.pro);
  if(c.sp==='tina')S.tina=p.i;
  if(c.sp==='avant')p.cr+=Math.min(4,p.tab.length);
  if(c.sp==='efface')retireFaute(S,p,false,f);
  if(c.sp==='bouc'&&retireFaute(S,p,true,f))bouge(S,p,'co',-1,false);
  if(c.sp==='pioche1'||c.sp==='pioche2')donne(S,p,+c.sp[6],c.c);
  p.enc.push({c:id,t:S.t})}
const revenu=(S,x)=>{const c=carte(x.c);if(c.ch&&S.t<=x.t)return 0;return(c.inc||0)+(c.ch?.inc||0)+(c.pat?Math.min(3,S.t-x.t+1):0)};
const enJeu=p=>[...p.tab,...p.enc];
const interets=S=>S.I.de>=5?2:S.I.de===4?1:0;
// Étoiles d'une réforme de p, si la partie s'arrêtait maintenant
const compte=(p,q)=>q==='elu'?p.elu||0:enJeu(p).filter(x=>{const c=carte(x.c);return q==='svc'?c.svc:c.t==='R'&&c.c===q}).length;
const etoile=(S,p,c)=>(c.vp||0)+(c.par?Math.min(c.par[2],c.par[1]*compte(p,c.par[0])):0)+(c.vpsi&&tenu(S,c.vpsi)?c.vpsi[2]:0);
const etoiles=(S,p)=>enJeu(p).reduce((a,x)=>a+etoile(S,p,carte(x.c)),0);
// Le bilan tel qu'il serait si la législature s'arrêtait maintenant. Tout y est public.
function apercu(S){const g=JSON.parse(JSON.stringify({...S,log:[],hist:[],bil:null}));g.essai=true;bilan(g);return g}
function groupes(S){return GROUPES.map(([,cs,w])=>{const k=S.J.map(p=>p.enc.filter(x=>cs.includes(carte(x.c).c)).length),m=Math.max(...k);
  let a=m&&k.filter(x=>x===m).length===1?k.indexOf(m):null,refus=false;if(a!=null&&a===S.gov&&crise(w,S.I[w])){a=null;refus=true}return{a,k,refus}})}
function voix(S,p,gr=groupes(S)){
  const cartes=Math.min(3,p.v+enJeu(p).filter(x=>carte(x.c).sp==='tele').length),g=gr.filter(x=>x.a===p.i).length,
    fau=p.fau.filter(i=>crise(i,S.I[i])).length,us=S.gov===p.i?Math.max(0,p.mand-(enJeu(p).some(x=>carte(x.c).sp==='usure')?1:0)):0;
  return{base:p.base,cartes,groupes:g,fautes:fau,usure:us,total:Math.max(0,p.base+cartes+g-fau-us)}}

function debutTour(S){
  S.t++;S.primes=[];S.tina=null;S.derniere=null;S.dep=(S.t-1)%S.n;S.k=0;
  S.J.forEach(p=>{p.v=0;p.flags=[];p.pro=[]});
  note(S,null,`Législature ${S.t}`);
  ouvreDraft(S)}
// Draft : chacun reçoit un paquet, en garde 1 carte et passe le reste au voisin, jusqu'à en avoir gardé 4. Le reste est défaussé. La dernière est défaussée.
function ouvreDraft(S){
  S.paq=S.J.map(p=>{const a=[];for(const q of courantsPaquet(S)){const c=tire(S,q);if(c!=null)a.push(c)}return a});S.dk=0;draftSuivant(S)}
// Voisin à qui j passe son paquet : à gauche aux législatures impaires, à droite aux paires
const voisin=(S,j,d=1)=>(j+(S.t%2?d:-d)+S.n)%S.n;
function draftSuivant(S){
  if(S.dk&&S.dk%S.n===0&&S.dk<GARDE*S.n){const o=S.paq;S.paq=o.map((_,j)=>o[voisin(S,j,-1)])}
  if(S.dk<GARDE*S.n){S.attente={type:'draft',j:(S.dep+S.dk)%S.n,tour:Math.floor(S.dk/S.n)+1};return}
  // Congrès permanent : une carte de plus, au choix s'il en reste deux (module climat)
  const cg=S.dk===GARDE*S.n?S.J.find(p=>p.pouv==='conq'&&!p.flip):null;
  if(cg&&S.paq[cg.i].length>1){S.attente={type:'draft',j:cg.i,tour:GARDE,plus:true};return}
  if(cg)cg.main.push(...S.paq[cg.i].splice(0));
  S.J.forEach((p,j)=>S.def.push(...S.paq[j]));S.paq=[];note(S,null,`Draft terminé : ${GARDE} cartes chacun`);
  if(S.t===1)return actionSuivante(S);
  if(S.gov!=null)S.attente={type:'budget',j:S.gov};else crisExt(S)}
// Parties enregistrées du temps du marché
function migre(S){if(!S.marche)return S;S.def.push(...S.marche);delete S.marche;delete S.file;
  if(S.attente.type==='draft')ouvreDraft(S);else if(S.attente.type==='pioche'){S.k++;actionSuivante(S)}return S}
function crisExt(S){if(S.gov==null)repond(S,0);else S.attente={type:'arbitrage',j:S.coh??S.gov}}
function repond(S,r){
  const e=EVENEMENTS[S.ev[S.t-2]],[nom,ef]=e[2+r];note(S,S.gov==null?null:(S.coh??S.gov),`${e[0]} : « ${nom} »`);
  for(const i in ef)if(i==='gov'){if(S.gov!=null)S.J[S.gov].pts+=ef[i]}else bouge(S,null,i,ef[i]);
  actionSuivante(S)}
function actionSuivante(S){S.attente=S.k<ACTIONS*S.n?{type:'action',j:(S.dep+S.k)%S.n}:null;if(!S.attente)bilan(S)}
const gainFonds=p=>p.pouv==='res'&&!p.flip?3:2;
function possible(S,p,a){switch(a.type){
  case'fonds':return true;
  case'tournant':return!p.flip&&S.t>=2&&p.cr>=-REGLE.tour.cr;case'joue':return p.main.includes(a.c)&&cout(S,p,a.c)<=p.cr;}return false}
function faire(S,p,a){switch(a.type){
  case'fonds':p.cr+=gainFonds(p);note(S,p.i,`lève des fonds : +${gainFonds(p)} crédits`);break;
  case'joue':joue(S,p,a.c,a.f);break;
  case'tournant':p.flip=true;p.base--;p.cr+=REGLE.tour.cr;note(S,p.i,`prend le tournant : « ${PARTIS[p.parti][5]} »`);break;
}}
function appliquer(S,a){
  const q=S.attente,p=S.J[q.j];
  if(q.type==='budget'){const b=a.b==='relance'?{cr:1,de:1}:{de:-1,co:-1};note(S,p.i,`gouverne par la ${a.b}`);for(const i in b)bouge(S,p,i,b[i]);moins(p.flags,'E+');return crisExt(S)}
  if(q.type==='arbitrage')return repond(S,a.r);
  if(q.type==='draft'){p.main.push(...S.paq[q.j].splice(a.m,1));S.dk++;return draftSuivant(S)}
  if(q.type==='bilan'){if(S.t<TOURS)debutTour(S);else S.attente={type:'fin'};return}
  if(q.type!=='action'||!possible(S,p,a))return;
  const libre=a.type==='tournant';faire(S,p,a);if(libre)return;S.k++;actionSuivante(S)}

function bilan(S){
  const chant=S.J.map(p=>p.pts);
  S.J.forEach(p=>p.tab.forEach(x=>{const h=carte(x.c).ch;if(h&&S.t===x.t+1){for(const i in h.ind||{})bouge(S,p,i,h.ind[i]);p.pts+=h.pt||0;note(S,p.i,`livre le chantier « ${carte(x.c).n} »`)}}));
  const cri=Object.keys(S.I).filter(i=>crise(i,S.I[i])),greve=cri.includes('co'),B={t:S.t,I:{...S.I},cri,greve,gov:S.gov,coh0:S.coh,J:[]};
  if(S.gov!=null)cri.forEach(i=>plus(S.J[S.gov].fau,i));
  B.mer=S.J.map(p=>[...p.mer]);B.fau=S.J.map(p=>[...p.fau]);
  S.J.forEach(p=>{moins(p.flags,'E+');const b={merites:p.mer.filter(i=>bien(i,S.I[i])).length,fautes:p.fau.filter(i=>cri.includes(i)).length,gouv:0,promesses:-2*p.pro.filter(x=>!tenu(S,x)).length,services:0,chantiers:p.pts-chant[p.i]};
    let r=0;const int=interets(S);b.impayes=0;b.entretien=0;
    enJeu(p).forEach(x=>{const c=carte(x.c);if(c.t!=='R')return;if(!greve||c.imm)r+=revenu(S,x)});
    b.cartes$=r;b.interets=int;b.sobre=p.pouv==='sob'&&!p.flip?Math.min(REGLE.sob,p.main.length):0;r=Math.max(0,r+S.I.cr-int)+b.sobre;
    enJeu(p).forEach(x=>{const c=carte(x.c);if(!c.svc)return;if(p.cr+r>=(c.up||0)){r-=c.up||0;b.entretien+=c.up||0;b.services+=c.svc}else b.impayes++});
    p.cr+=r;b.revenu=r;p.pts+=b.merites-b.fautes+b.gouv+b.promesses+b.services;B.J.push(b)});
  const gr=groupes(S),V=S.J.map(p=>voix(S,p,gr)),rang=p=>(p.i-S.dep+S.n)%S.n;
  B.V=V;B.gr=gr;
  const o=[...S.J].sort((a,b)=>V[b.i].total-V[a.i].total||(a.i===S.gov)-(b.i===S.gov)||a.pts-b.pts||rang(b)-rang(a)),w=o[0];
  B.marais=S.n===2&&S.t<TOURS?3+cri.length:null;B.vainqueur=w.i;B.finale=S.t===TOURS;
  // égalité en tête : dire ce qui a départagé
  const x=o[1];B.egal=V[w.i].total!==V[x.i].total?'':'Égalité de voix : '+(x.i===S.gov?'le parti qui gouvernait passe derrière.':w.pts!==x.pts?'le parti qui a le moins de points passe devant.':'celui qui jouait après l’autre passe devant.');
  if(B.finale){w.elu=(w.elu||0)+1;w.pts+=REGLE.elec;note(S,w.i,`remporte la dernière élection : +${REGLE.elec} points`)}
  else if(B.marais!=null&&B.marais>=V[w.i].total){B.vainqueur=null;S.gov=S.coh=null;note(S,null,'Le Marais l’emporte : gouvernement technique')}
  else{S.gov=w.i;S.coh=V[w.i].total-V[o[1].i].total<=1?o[1].i:null;w.nmand++;w.elu=(w.elu||0)+1;w.pts+=REGLE.elec;note(S,w.i,`gagne l’élection (+${REGLE.elec} points) et gouverne`+(S.coh!=null?`, en cohabitation avec ${o[1].nom}`:''))}
  S.elus=[...(S.elus||[])];S.elus[S.t-1]=B.vainqueur; // qui a gagné l'élection de chaque législature
  B.coh=S.coh;S.J.forEach(p=>p.mand=S.gov===p.i&&!B.finale?p.mand+1:0);
  // les marqueurs ne valent que pour la législature : on les retire tous
  S.J.forEach(p=>{p.mer=[];p.fau=[];
    p.enc.forEach(x=>carte(x.c).t==='R'?p.tab.push(x):S.def.push(x.c));p.enc=[]});
  // prime de fin de partie : le parti qui a gagné le plus d'élections, s'il est seul en tête
  if(B.finale){const m=Math.max(...S.J.map(p=>p.elu||0)),l=S.J.filter(p=>(p.elu||0)===m);B.prime=l.length===1?l.map(p=>p.i):[];B.prime.forEach(i=>{S.J[i].pts+=REGLE.prime;if(REGLE.prime)note(S,i,`est la bête politique (le plus d’élections gagnées) : +${REGLE.prime} points`)})}
  if(B.finale)S.J.forEach((p,k)=>{const x=etoiles(S,p);p.pts+=x;B.J[k].cartes=x});
  B.pts=S.J.map(p=>p.pts);S.bil=B;S.hist.push({I:B.I,pts:B.pts,V:V.map(v=>v.total),gov:B.vainqueur});S.attente={type:'bilan'}}

// ---- Robots : un coup d'avance, évaluation grossière
function copieEssai(S){return{...S,essai:true,I:{...S.I},primes:[...S.primes],log:[],pioche:S.pioche.slice(-4),def:[],J:S.J.map(p=>({...p,main:[...p.main],tab:p.tab,enc:[...p.enc],mer:[...p.mer],fau:[...p.fau],pro:[...p.pro],flags:[...p.flags]}))}}
function valeur(S,p){
  const R=TOURS-S.t,z=p.biais||{},w=(R?(z.voix??p.wv):z.voix!=null?Math.min(1.5,z.voix):1)*(REGLE.elec+REGLE.prime/2)/4;let x=p.pts+(z.cr??.25)*p.cr*(R?1:.05)+(R?.3*Math.min(p.main.length,6):0);
  p.mer.forEach(i=>x+=(z.mer??1)*(bien(i,S.I[i])?1:crise(i,S.I[i])?.1:.35));
  p.fau.forEach(i=>x-=(crise(i,S.I[i])?1+.6*w:.35));
  x+=w*Math.min(3,p.v);p.pro.forEach(q=>x-=tenu(S,q)?.3:2);
  enJeu(p).forEach(e=>{const c=carte(e.c);if(c.t==='R'){x+=etoile(S,p,c)+(c.par?(c.par[0]==='elu'?.4*c.par[1]:.5)*R:0)+(c.svc||0)*(R+1)*(z.svc??1.7)+(z.inc??.7)*(revenu(S,{c:e.c,t:Math.min(e.t,S.t-1)})-(c.up||0))*R;
    if(c.sp==='usure'||c.sp==='tele')x+=.5*R;if(c.ch&&S.t<=e.t&&R)x+=1.2+(c.ch.pt||0)}if(p.gout&&c.c===p.gout)x+=z.gout??.35});
  x+=.6*w*groupes(S).filter(g=>g.a===p.i).length;
  if(S.gov===p.i)x-=Object.keys(S.I).filter(i=>crise(i,S.I[i])&&!p.fau.includes(i)).length;
  return x}
function essai(S,j,f){const g=copieEssai(S),p=g.J[j];f(g,p);let v=valeur(g,p);S.J.forEach(o=>{if(o.i!==j)v-=.25*(g.J[o.i].pts-o.pts)/(S.n-1)});return v}
// Ce que vaut une carte pour p : l'effet de la jouer maintenant, moins son prix
function interet(S,p,id){const k=cout(S,p,id);return essai(S,p.i,(g,r)=>{r.main.push(id);r.cr+=k;joue(g,r,id);r.cr-=k})-.05*k}
// Niveaux : 0 facile (joue au hasard, sans calculer), 1 moyen (calcule mal), 2 difficile
const niv=p=>p.niv??(p.facile?0:2);
function robot(S){
  const q=S.attente,p=S.J[q.j],meilleur=(l,f)=>l.map(a=>[f(a),a]).sort((a,b)=>b[0]-a[0])[0][1];
  if(niv(p)===0){const auHasard=l=>l[Math.floor(alea(S)*l.length)];
    if(q.type==='budget')return{b:auHasard(['relance','rigueur'])};if(q.type==='arbitrage')return{r:auHasard([0,1])};
    if(q.type==='draft')return{m:Math.floor(alea(S)*S.paq[q.j].length)};
    const l=[...new Set(p.main)].map(c=>({type:'joue',c})).filter(a=>possible(S,p,a));return!l.length||alea(S)<REGLE.gache?{type:'fonds'}:auHasard(l)}
  if(q.type==='budget')return meilleur([{b:'relance'},{b:'rigueur'}],a=>essai(S,p.i,(g,r)=>{const b=a.b==='relance'?{cr:1,de:1}:{de:-1,co:-1};for(const i in b)bouge(g,r,i,b[i])}));
  if(q.type==='arbitrage'){const e=EVENEMENTS[S.ev[S.t-2]];return meilleur([{r:0},{r:1}],a=>{const ef=e[2+a.r][1];return essai(S,p.i,g=>{for(const i in ef)if(i!=='gov')bouge(g,null,i,ef[i])})+(ef.gov||0)*(p.i===S.gov?1:-.4)})}
  if(q.type==='draft')return S.paq[q.j].length?{m:meilleur(S.paq[q.j].map((c,m)=>({c,m})),a=>interet(S,p,a.c)+(!p.flip&&S.t>=(p.biais?.virage??2)&&carte(a.c).c===cible(p)?.6*REGLE.tour.pts:0)+alea(S)*(niv(p)===1?REGLE.flou:.5)).m}:{m:0};
  // Tournant : à la date imposée (essais), sinon dès que la main contient assez de cartes du nouveau courant
  if(!p.flip&&S.t>=2){const v=p.biais?.virage,k=p.main.filter(c=>carte(c).c===cible(p)&&cout(S,p,c)<=p.cr+REGLE.tour.cr).length;if(p.cr>=-REGLE.tour.cr&&(v?S.t===v:k>=REGLE.tour.seuil&&S.k<S.n))return{type:'tournant'}}
  const l=[{type:'fonds'},...[...new Set(p.main)].map(c=>({type:'joue',c}))].filter(a=>possible(S,p,a));
  return meilleur(l,a=>essai(S,p.i,(g,r)=>faire(g,r,a))+alea(S)*(niv(p)===1?REGLE.flou:.5))}
if(typeof module!=='undefined')module.exports={cible,migre,voisin,REGLE,interet,etoile,etoiles,apercu,interets,enJeu,valeur,gainFonds,nomI,carte,faire,possible,choixFaute,nouvelle,appliquer,robot,voix,groupes,crise,bien,cout,TOURS};
