const M=require('./docs/moteur.js');const n=+process.argv[2],cl=process.argv[3]==='1',N=+process.argv[4]||400;
let sc=[],cr=0,co=0,el=0,ma=0,joue=0,prim={},gag={},eff={};
for(let k=0;k<N;k++){const S=M.nouvelle({sieges:Array.from({length:n},()=>({robot:true})),climat:cl,seed:k*7919+n});
 const total=()=>S.pioche.length+S.def.length+S.paq.reduce((a,x)=>a+x.length,0)+S.J.reduce((a,p)=>a+p.main.length+p.tab.length+p.enc.length,0),T=total();let g=0;
 while(S.attente.type!=='fin'){if(++g>2000)throw'boucle';const q=S.attente;
  if(q.type==='bilan'){cr+=S.bil.cri.length;if(S.t<4){if(S.bil.marais!=null&&S.bil.vainqueur==null)ma++;else{el++;co+=S.bil.coh!=null}}}
  const a=q.type==='bilan'?{}:M.robot(S);if(a.type==='joue')joue++;M.appliquer(S,a);
  if(total()!==T)throw`cartes perdues ${total()} ${T}`;
  for(const i in S.I)if(!(S.I[i]>=1&&S.I[i]<=6))throw'indicateur';
  for(const p of S.J)if(p.cr<0||Number.isNaN(p.pts))throw'joueur '+JSON.stringify(p)}
 const m=Math.max(...S.J.map(p=>p.pts)),W=S.J.filter(p=>p.pts===m);S.J.forEach(p=>{sc.push(p.pts);eff[p.nom]=(eff[p.nom]||0)+1;if(W.includes(p))gag[p.nom]=(gag[p.nom]||0)+n/W.length})}
sc.sort((a,b)=>a-b);const G={};for(const k in eff)G[k]=+(gag[k]/eff[k]).toFixed(2);
console.log(n,'j climat',cl,'médiane',sc[sc.length>>1],'5-95%',sc[sc.length*.05|0],sc[sc.length*.95|0],'crises/bilan',(cr/N/4).toFixed(2),'cohab',(co/el).toFixed(2),'marais',(ma/N/3).toFixed(2),'cartes jouées/j',(joue/N/n).toFixed(1),JSON.stringify(G));
