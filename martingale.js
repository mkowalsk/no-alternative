// Un spécialiste (siège tournant) contre des généralistes. 1,00 = victoire au taux attendu.
const M=require('./docs/moteur.js');const [,,quoi,n0,N0,part='0/1']=process.argv,n=+n0,N=+N0,cl=quoi.endsWith('+');
const mesure=(biais,N,g0=0,o={})=>{let w=0,pts=0,adv=0;for(let k=0;k<N;k++){const j=k%n,S=M.nouvelle({sieges:Array.from({length:n},(_,i)=>({robot:true,parti:i===j?o.parti:null})),climat:cl,seed:g0+k*7919});
  if(biais){S.J[j].biais=biais;if('g'in biais)S.J[j].gout=biais.g}
  while(S.attente.type!=='fin'){const q=S.attente;let a=q.type==='bilan'?{}:M.robot(S);if(o.force&&q.j===j&&q.type==='action')a=o.force(S,S.J[j])||a;M.appliquer(S,a)}
  const m=Math.max(...S.J.map(p=>p.pts)),W=S.J.filter(p=>p.pts===m).length;if(S.J[j].pts===m)w+=n/W;pts+=S.J[j].pts;adv+=S.J.reduce((x,p)=>x+(p.i!==j?p.pts:0),0)/(n-1)}return[w/N,pts/N,adv/N]};
const f=([w,a,b])=>`${w.toFixed(2)}  (${a.toFixed(1)} pts contre ${b.toFixed(1)})`;
if(quoi.startsWith('fixe')){
  const L={'généraliste':[null],'tout voix':[{voix:2.5}],'jamais de voix':[{voix:0}],'services':[{svc:2.5}],'rente (revenus)':[{inc:1}],'mérites':[{mer:2.5}],'tournant dès que possible':[{virage:2}],'jamais de tournant':[{virage:9}],
   'réformes ★ d’abord':[null,{force:(S,p)=>{const l=p.main.filter(c=>CARTES[c].vp&&M.cout(S,p,c)<=p.cr).sort((a,b)=>CARTES[b].vp-CARTES[a].vp);return l.length?{type:'joue',c:l[0]}:null}}],
   'services d’abord':[null,{force:(S,p)=>{const l=p.main.filter(c=>CARTES[c].svc&&M.cout(S,p,c)<=p.cr);return S.t<4&&l.length?{type:'joue',c:l[0]}:null}}]};
  for(const c in COURANTS)if(cl||c!=='eco')L['tout '+COURANTS[c][0]]=[{g:c,gout:1.5}];
  const [i,m]=part.split('/').map(Number);Object.entries(L).forEach(([k,[b,o]],x)=>{if(x%m===i)console.log(`${n}j ${k.padEnd(32)} ${f(mesure(b,N,0,o))}`)})}
if(quoi.startsWith('partis'))PARTIS.forEach((p,k)=>{if(cl||k<5)console.log(`${n}j parti ${p[0].padEnd(22)} ${f(mesure(null,N,0,{parti:k}))}`)});
if(quoi.startsWith('cherche')){ // recherche aléatoire puis confirmation sur d'autres parties
  let s=1000+ +part.split('/')[0]*77;const r=()=>(s=(s*16807)%2147483647)/2147483647,ks=[...Object.keys(COURANTS).filter(c=>cl||c!=='eco'),null];
  const t=()=>({voix:r()*2.2,cr:.1+r()*.7,mer:.4+r()*2,svc:.4+r()*1.8,inc:.1+r()*.9,gout:r()*1.2,con:r()*2.2,emp:r()*2-.8,virage:[0,0,2,3,4,9][r()*6|0],g:ks[r()*ks.length|0]});
  let l=[];for(let k=0;k<20;k++){const b=t();l.push([mesure(b,150)[0],b])}l.sort((a,b)=>b[0]-a[0]);
  l=l.slice(0,3).map(([,b])=>[mesure(b,500,5e6),b]).sort((a,b)=>b[0][0]-a[0][0]);console.log(`${n}j meilleure trouvée ${f(l[0][0])} ${JSON.stringify(l[0][1],(k,v)=>typeof v==='number'?+v.toFixed(2):v)}`)}
if(quoi.startsWith('cartes')){ // taux de victoire de ceux qui ont joué chaque carte
  const w={},c={};for(let k=0;k<N;k++){const S=M.nouvelle({sieges:Array.from({length:n},()=>({robot:true})),climat:cl,seed:k*31});const jo=S.J.map(()=>new Set());while(S.attente.type!=='fin'){const q=S.attente,a=q.type==='bilan'?{}:M.robot(S);if(a.type==='joue')jo[q.j].add(a.c);M.appliquer(S,a)}
   const m=Math.max(...S.J.map(p=>p.pts)),W=S.J.filter(p=>p.pts===m).length;S.J.forEach(p=>jo[p.i].forEach(x=>{c[x]=(c[x]||0)+1;if(p.pts===m)w[x]=(w[x]||0)+n/W}))}
  const o=CARTES.filter(x=>c[x.id]).map(x=>[(w[x.id]||0)/c[x.id],x.n,c[x.id]]).sort((a,b)=>b[0]-a[0]);console.log(`${n}j cartes, haut :`,o.slice(0,14).map(x=>`${x[1]} ${x[0].toFixed(2)} (${x[2]})`).join(' ; '),'\n   bas :',o.slice(-14).map(x=>`${x[1]} ${x[0].toFixed(2)} (${x[2]})`).join(' ; '))}

if(quoi==='virage'){const o=[];PARTIS.slice(0,5).forEach((p,k)=>o.push(p[0]+' '+[2,3,4,9].map(v=>v+': '+mesure({virage:v},N,0,{parti:k})[0].toFixed(2)).join('  ')));console.log(n+'j tournant à la législature\n  '+o.join('\n  '))}
