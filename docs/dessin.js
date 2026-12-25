// Dessin des cartes et des indicateurs, commun au plateau et aux règles.
if(typeof require!=='undefined'&&typeof CARTES==='undefined')Object.assign(globalThis,require('./cartes.js'),require('./moteur.js'));
const COUL=['#c2406b','#27508f','#4a4038','#a96f00','#a81e1e','#2f7d3b'];
const sg=n=>n>0?'+'+n:'−'+-n, pl=(n,m)=>n+' '+m+(Math.abs(n)>1?'s':'');
const effets=o=>Object.entries(o).filter(([i])=>i!=='gov').map(([i,d])=>`${nomI(i)} ${sg(d)}`).join(', ')+(o.gov?`Gouvernement ${sg(o.gov)} points`:'');
const cond=([i,s])=>`${nomI(i)} à ${s} ou ${IND[i][1]>0?'plus':'moins'}`;
const SP={tina:'La prochaine carte jouée par un adversaire pendant cette législature coûte 1 de plus si elle n’est pas libérale',pioche1:'Piochez 1 carte de ce courant',pioche2:'Piochez 2 cartes de ce courant',avant:'+1 crédit par réforme que vous avez posée lors des législatures précédentes (4 au plus)',efface:'Effacez une de vos fautes, au choix',bouc:'Bouc émissaire : effacez une de vos fautes sur un indicateur en crise. Si vous l’avez fait, Cohésion −1, sans faute pour vous',usure:'L’usure du pouvoir vous coûte 1 voix de moins',tele:'À chaque élection : +1 voix'};
const PAR={svc:'par service public posé devant vous',lib:'par réforme libérale posée devant vous, celle-ci comprise',con:'par réforme conservatrice posée devant vous, celle-ci comprise',elu:'par élection que vous avez gagnée depuis le début de la partie'};
function texte(c){const l=[];
  if(c.ind)for(const i in c.ind)l.push(`<span class="${c.ind[i]*IND[i][1]>0?'mer':'fau'}">${nomI(i)} ${sg(c.ind[i])}</span>`);
  if(c.si)l.push(`<span class="mer">${effets(c.si[3])}</span>, ou <span class="mer">${effets(c.si[2]).split(' ').pop()}</span> si ${cond(c.si)}`);
  if(c.now)l.push(`+${pl(c.now,'crédit')}`);if(c.v)l.push(`+${c.v} voix`);
  if(c.inc)l.push(`Revenu +${c.inc}${c.imm?', même en grève':''}`);if(c.pat)l.push('Patine : revenu +1, puis 2, puis 3');
  if(c.svc)l.push(`<b>Service public</b> : à chaque bilan, ${c.up?`payez ${pl(c.up,'crédit')} et gagnez`:'gagnez'} ${pl(c.svc,'point')}`);
  if(c.ch)l.push('Chantier : '+[c.ch.ind&&effets(c.ch.ind),c.ch.pt&&`${c.ch.pt} points`,c.ch.inc&&`revenu +${c.ch.inc}`].filter(Boolean).join(', '));
  if(c.pro)l.push(`Promesse : ${cond(c.pro)}, sinon −2 points`);if(c.sp)l.push(SP[c.sp]);if(c.vp)l.push(`<b>★ ${c.vp}</b> : ${pl(c.vp,'point')} à la fin de la partie`);
  if(c.par)l.push(`<b>★</b> À la fin de la partie, ${pl(c.par[1],'point')} ${PAR[c.par[0]]} (${c.par[2]} au maximum)`);
  if(c.vpsi)l.push(`<b>★</b> À la fin de la partie, ${pl(c.vpsi[2],'point')} si ${cond(c.vpsi)}`);
  return l.map(x=>`<div>${x}</div>`).join('')}
const vueCarte=(id,k,bas='')=>{const c=CARTES[id];return`<article class="carte" style="--c:${COURANTS[c.c][1]}"><div class="tete"><span class="cout" title="Coût">${k??c.k}</span><span>${c.n}</span></div><div class="corps">${c.vp?`<span class="et">★ ${c.vp}</span>`:c.par||c.vpsi?'<span class="et">★ ?</span>':''}<div class="pt">${COURANTS[c.c][0]}, ${c.t==='R'?'réforme':'mesure'}</div>${texte(c)}</div><small>${c.w}</small>${bas?`<div class="bas">${bas}</div>`:''}</article>`};

const jeton=k=>`<span class="puce" style="--c:${COUL[k]}">${PARTIS[k][0].replace(/^(Les? |La |L['’])/,'')}</span>`;
// marqs : [parti, 1 = mérite ou 0 = faute]. Le montant affiché est ce que chaque marqueur donnerait si le bilan avait lieu maintenant.
const rangMarq=(i,v,marqs,bon)=>{const l=marqs.filter(m=>!!m[1]===bon),x=bon?bien(i,v):crise(i,v);return`<div class="rm" title="${bon?'Mérites':'Fautes'}"><span class="${bon?'mer':'fau'}">${bon?'▲':'▼'}</span>${l.map(m=>pion(m[0])).join('')||'<i class="trou"></i>'}${l.length&&x?`<b class="${bon?'mer':'fau'}">${bon?'+1':'−1'} pt</b>`:''}</div>`};
const vueInd=(i,v,marqs=[],avant=null)=>`<div class="ind"><div class="h"><span>${nomI(i)}</span>${crise(i,v)?'<span class="fau">en crise</span>':bien(i,v)?'<span class="mer">va bien</span>':''}</div><div class="piste">${[1,2,3,4,5,6].map(k=>`<span class="${k===v?'ici':crise(i,k)?'m':bien(i,k)?'b':''}${k===avant&&k!==v?' avant':''}">${k}</span>`).join('')}</div><div class="marq">${rangMarq(i,v,marqs,true)}${rangMarq(i,v,marqs,false)}</div></div>`;

// ---- Pièces du plateau
const SIGLE=['Le','Or','Bo','Gr','Co','Ci'];
const pion=(k,cl='')=>`<span class="pion ${cl}" style="--c:${COUL[k]}" title="${PARTIS[k][0]}">${SIGLE[k]}</span>`;
// Le palais, au centre de l'hémicycle : un dessin imprimé, qui ne change jamais
const palais=dome=>`<g clip-path="url(#${dome})"><rect x="495" y="395" width="250" height="125" fill="#ffb08e"/><g transform="translate(300 403) scale(.8)"><circle cx="505" cy="36" r="20" fill="#ffd23f"/><path d="M200 110Q300 80 400 104T600 96V160H200Z" fill="#e88f73"/><rect x="270" y="86" width="260" height="60" fill="#f6e4db"/><rect x="430" y="86" width="100" height="60" fill="#e5cbbf"/>${[282,304,480,502].map(x=>`<rect x="${x}" y="98" width="12" height="24" fill="#0d5c75"/>`).join('')}<rect x="336" y="70" width="128" height="76" fill="#efd6ca"/>${[0,1,2,3,4,5].map(i=>`<rect x="${345+i*20}" y="78" width="10" height="42" fill="#fff"/>`).join('')}<path d="M328 74L400 42L472 74Z" fill="#fff"/><path d="M400 42L472 74H400Z" fill="#e5cbbf"/><rect x="398" y="12" width="3" height="32" fill="#0c2a36"/><path d="M401 12h34l-7 8 7 8h-34z" fill="#0d5c75"/><rect x="320" y="120" width="160" height="26" fill="#d9b9ab"/></g></g>`;
const SGROUPE=['Tô','Cl','Mi','An','Je'];
// Plateau unique : toujours 5 travées de 3 + 3 + 5 sièges. Selon le nombre de partis, on occupe celles-ci (à 2, le Marais prend le centre).
const TRAVEES=5,PLACES={2:[1,3],3:[1,2,3],4:[0,1,3,4],5:[0,1,2,3,4]},GAUCHE_DROITE=[4,5,0,3,1,2];
// L'hémicycle : une travée de sièges par parti (voix), une galerie de 50 cases tout autour (points), le palais au centre (gouvernement).
// d : {J:[{k parti, pts, v (voix), g (numéros des groupes)}], marais, gov (parti), coh (parti)}. Le jaune désigne le gouvernement, et rien d'autre.
let numDome=0;
function hemicycle(d){const dome='dome'+numDome++;
  const X=620,Y=520,CASES=50,pol=(r,t)=>[X-r*Math.cos(t),Y-r*Math.sin(t)],f=x=>x.toFixed(1),at=(r,t)=>pol(r,t).map(f).join(' ');
  const part=(r1,r2,a,b)=>`M${at(r1,a)}L${at(r2,a)}A${r2} ${r2} 0 0 1 ${at(r2,b)}L${at(r1,b)}A${r1} ${r1} 0 0 0 ${at(r1,a)}Z`;
  const ordre=d.J.map((_,q)=>q).sort((a,b)=>GAUCHE_DROITE.indexOf(d.J[a].k)-GAUCHE_DROITE.indexOf(d.J[b].k)),L=Math.PI/TRAVEES;
  const occ=[...d.J.map((j,q)=>({...j,q,place:PLACES[d.J.length][ordre.indexOf(q)],c:COUL[j.k],nom:PARTIS[j.k][0]})),...(d.marais!=null?[{q:d.J.length,place:2,marais:d.marais,c:'#5f6d72',nom:'Le Marais'}]:[])];
  const trav=Array.from({length:TRAVEES},(_,x)=>occ.find(w=>w.place===x)||{place:x,vide:true,c:'#8a979b'});
  const travees=trav.map(w=>{const a=w.place*L,b=a+L,chefT=!w.vide&&w.marais==null&&d.gov===w.k,cohT=!w.vide&&w.marais==null&&d.coh===w.k,rangs=[[158,3],[202,3],[246,5]],v=w.v||{},pris=w.vide?[0,0,0]:w.marais!=null?[3,Math.min(3,w.marais-3),Math.max(0,w.marais-6)]:[v.base,v.cartes,(w.g||[]).length],total=w.marais??v.total;
    let perdus=w.v?v.fautes+v.usure:0;const S=[],sj=chefT?' surj':'';
    rangs.forEach(([r,m],R)=>{const pas=Math.min(L*.9/m,32/r);for(let k=0;k<m;k++)S.push({R,k,p:pol(r,a+L/2+(k-(m-1)/2)*pas),plein:k<pris[R]})});
    S.forEach(s=>{if(s.plein&&perdus>0){s.perdu=true;perdus--}});
    const quoi=s=>!s.plein?(s.R===0&&!w.vide?'Siège assuré, perdu au tournant':'Siège vide'):(s.R===0?'Voix assurée':s.R===1?(w.marais!=null?'Voix du Marais':'Voix d’une carte'):w.marais!=null?'Voix du Marais':'Groupe : '+GROUPES[w.g[s.k]][0])+(s.perdu?' perdue : faute dans le rouge ou usure du pouvoir':'');
    const [tx,ty]=pol(w.place%4?329:320,a+L/2);
    return`<path d="${part(128,384,a+.006,b-.006)}" fill="${w.c}" class="trav ${w.vide?'libreT':''} ${chefT?'chefT':''}"/>${S.map(s=>`<g transform="translate(${s.p.map(f).join(' ')})" ${s.plein?`data-siege="${w.q}-${s.R}-${s.k}"`:''}><g><title>${quoi(s)}</title>${s.perdu?'<circle r="13" class="perdu"/><text class="moins" y="5">−1</text>':s.plein?`<circle r="13" fill="${w.c}" stroke="#fff" stroke-width="2"/>${s.R===2&&w.g?`<text class="sig" y="4">${SGROUPE[w.g[s.k]]}</text>`:''}`:`<circle r="12" class="vide${sj}"/>`}</g></g>`).join('')}
    ${w.vide?`<text class="libre" x="${f(tx)}" y="${f(ty+6)}">Travée vide</text>`:`<text class="nom${sj}" x="${f(tx)}" y="${f(ty-6)}">${w.nom}</text><text class="tot${sj}" x="${f(tx)}" y="${f(ty+19)}">${total??'–'} voix</text>${w.v&&v.fautes+v.usure?`<text class="perte${sj}" x="${f(tx)}" y="${f(ty+36)}">${[v.fautes&&`−${v.fautes} faute${v.fautes>1?'s':''}`,v.usure&&`−${v.usure} usure`].filter(Boolean).join(', ')}</text>`:''}${chefT||cohT?`<g transform="translate(${f(tx)} ${f(ty-32)})"><rect class="ruban ${chefT?'':'coh'}" x="${chefT?-46:-61}" y="-13" width="${chefT?92:122}" height="21" rx="4"/><text class="rubt" y="2">${chefT?'GOUVERNE':'CHOISIT LA CRISE'}</text></g>`:''}`}`}).map((x,q)=>[d.gov!=null&&trav[q].k===d.gov&&!trav[q].vide,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
  const c=Math.PI/CASES,ou=x=>Math.max(0,x)%CASES,pile=Array.from({length:CASES},()=>[]);
  d.J.forEach(j=>{pile[ou(j.pts)].push({j})});
  const cases=pile.map((_,x)=>`<path d="${part(392,496,x*c+.003,(x+1)*c-.003)}" class="${x%5?'gal':'gal cinq'}"/><text class="num" x="${f(pol(405,(x+.5)*c)[0])}" y="${f(pol(405,(x+.5)*c)[1]+4)}">${x}</text>`).join('');
  const pions=pile.flatMap((l,x)=>l.map(({j},k)=>{const e=Math.min(24,58/Math.max(1,l.length-1)),p=pol(427+k*e,(x+.5)*c);return`<g transform="translate(${p.map(f).join(' ')})" data-pion="${j.k}" data-x="${f(p[0])}" data-y="${f(p[1])}"><g><title>${PARTIS[j.k][0]} : ${j.pts} points</title><circle r="12.5" fill="${COUL[j.k]}" stroke="#fff" stroke-width="2"/><text class="sig" y="4">${SIGLE[j.k]}</text></g></g>`})).join('');
  const chef=d.gov!=null?PARTIS[d.gov][0]+(d.coh!=null?` gouverne, en cohabitation avec ${PARTIS[d.coh][0]}`:' gouverne'):'Aucun parti ne gouverne';
  return`<svg class="hemic" viewBox="116 16 1008 540" role="img" aria-label="Hémicycle. ${d.J.map(j=>`${PARTIS[j.k][0]} : ${j.pts} points, ${j.v?.total??0} voix`).join('. ')}. ${chef}."><defs><clipPath id="${dome}"><path d="M502 520A118 118 0 0 1 738 520Z"/></clipPath></defs>${cases}${travees}${palais(dome)}${pions}<text class="chef" x="620" y="547">${chef.replace(/^(Les .*?) gouverne/,'$1 gouvernent')}</text></svg>`}
// La place publique : les cinq groupes d'électeurs. l : [{a (rang du joueur choisi) ou null, k (cartes par joueur), refus}], partis : parti de chaque joueur
const placePublique=(l,partis,climat)=>`<div class="place">${l.map((g,q)=>{const[n,cs,w]=GROUPES[q],m=Math.max(0,...g.k);
  return`<div class="groupe"><div class="gt"><span class="jg ${g.a!=null?'parti':''}">${SGROUPE[q]}</span><b>${n}</b></div><div class="aime">${cs.filter(c=>c!=='eco'||climat).map(c=>`<span class="puce" style="--c:${COURANTS[c][1]}">${COURANTS[c][0]}</span>`).join('')}</div><div class="cubes">${g.k.map((k,p)=>k?`<span title="${PARTIS[partis[p]][0]} : ${pl(k,'carte')}">${`<i style="--c:${COUL[partis[p]]}">${SIGLE[partis[p]]}</i>`.repeat(k)}</span>`:'').join('')}</div><div class="issue ${g.refus?'fau':''}">${g.a!=null?`Vote pour ${PARTIS[partis[g.a]][0]}`:g.refus?`Voix perdue pour ${PARTIS[partis[g.k.indexOf(Math.max(...g.k))]][0]} : ${nomI(w)} en crise`:m?'Égalité : personne n’a sa voix':'Pas encore de cube'}</div><div class="veille">Si ${IND[w][0]} en crise : ne vote pas pour le parti au gouvernement</div></div>`}).join('')}</div>`;
// Une case par législature, et dessous le pion du parti qui a gagné l'élection. gagnants : parti, null (Marais) ou undefined (pas encore votée)
const pisteLeg=(t,gagnants)=>`<div class="leg"><b>Législature</b>${[1,2,3,4].map(x=>`<span class="${x===t?'on':x<t?'fait':''}">${x}</span>`).join('')}<b>Élections gagnées</b>${[0,1,2,3].map(x=>gagnants[x]===undefined?'<i class="trou"></i>':gagnants[x]===null?'<i class="marais" title="Le Marais">Ma</i>':pion(gagnants[x])).join('')}<small>+3 points chacune. À la fin, +2 si vous en avez le plus.</small></div>`;
// Une crise extérieure : une carte, tirée d'une pioche et posée face visible sur le plateau
const vueCrise=e=>{const rep=([n,ef],k)=>`<div class="rep"><i>${k}</i><div><b>${n}</b>${Object.entries(ef).map(([i,d])=>i==='gov'?`<span class="${d<0?'fau':'mer'}">Gouvernement ${sg(d)} points</span>`:`<span class="${d*IND[i][1]>0?'mer':'fau'}">${nomI(i)} ${sg(d)}</span>`).join('')}</div></div>`;
  return`<article class="ccrise"><div class="tete">${e[0]}</div>${rep(e[2],'A')}${rep(e[3],'B')}<small>${e[1]}</small></article>`};
const dosCrise=n=>`<div class="dosc"><b>Crises</b><span>pioche : ${pl(n,'carte')}</span></div>`;
const pieces=n=>`<span class="pieces" aria-hidden="true">${'<i class="p5">5</i>'.repeat(Math.floor(n/5))}${'<i>1</i>'.repeat(n%5)}</span>`;
// Une carte posée. o : {etoile, revenu, paye (service public : true, false ou null)}
function tuile(c,o={}){const b=[];
  if(o.revenu)b.push(`<span class="bcr">+${pl(o.revenu,'crédit')}</span>`);
  if(c.svc)b.push(o.paye===false?'<span class="bko">non payé : 0 point</span>':`<span class="bpt">${c.up?`−${pl(c.up,'crédit')} → `:''}+${pl(c.svc,'point')}</span>`);
  if(o.chantier)b.push('<span class="bch">chantier en cours</span>');
  if(c.sp==='usure')b.push('<span class="bch">usure −1</span>');if(c.sp==='tele')b.push('<span class="bch">+1 voix par élection</span>');
  if(c.vp||c.par||c.vpsi)b.push(`<span class="bet">★ ${o.etoile??c.vp??0}</span>`);
  return`<div class="tuile" style="--c:${COURANTS[c.c][1]}"><b>${c.n}</b>${b.length?`<div>${b.join('')}</div>`:''}</div>`}
if(typeof module!=='undefined')module.exports={pisteLeg,vueCrise,dosCrise,placePublique,pion,hemicycle,SGROUPE,pieces,tuile,SIGLE,COUL,vueCarte,vueInd,jeton,texte,effets};
