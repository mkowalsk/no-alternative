// Un « débutant » simulé contre n-1 robots d'un niveau donné. node niveau.js n N niveau joueur
const M=require('./docs/moteur.js');Object.assign(globalThis,require('./docs/cartes.js'));
const [,,a,b,niv,jou,ga,fl]=process.argv,n=+a,N=+b;if(fl)M.REGLE.flou=+fl;if(ga)M.REGLE.gache=+ga;let sd=1;const al=()=>(sd=(sd*16807)%2147483647)/2147483647;
const pris=l=>l[Math.floor(al()*l.length)];
function simple(S){const q=S.attente,p=S.J[q.j];
 if(q.type==='budget')return{b:pris(['relance','rigueur'])};if(q.type==='arbitrage')return{r:pris([0,1])};
 const att=c=>{const x=CARTES[c];return(x.c===p.gx?2:0)+(x.vp||0)+(x.svc||0)*2+(x.inc||0)+(x.v||0)*.5+al()*2};
 if(q.type==='draft'){const l=S.paq[q.j];return{m:l.length?l.map((c,m)=>[att(c),m]).sort((x,y)=>y[0]-x[0])[0][1]:0}}
 const l=[...new Set(p.main)].map(c=>({type:'joue',c})).filter(x=>M.possible(S,p,x));
 if(!l.length||al()<.1)return{type:'fonds'};return l.sort((x,y)=>att(y.c)-att(x.c))[0]}
let w=0,pts=0,op=0,mx=0;for(let g=0;g<N;g++){const j=g%n,S=M.nouvelle({sieges:Array.from({length:n},(_,i)=>({robot:true,niv:i===j?2:+niv})),seed:g*7919+31});
 S.J[j].gx=pris(['lib','soc','eta','con','ext']);
 while(S.attente.type!=='fin'){const t=S.attente;S.log.length=0;let x={};if(t.type!=='bilan'){x=t.j===j&&jou==='simple'?simple(S):M.robot(S)}M.appliquer(S,x)}
 const m=Math.max(...S.J.map(p=>p.pts)),W=S.J.filter(p=>p.pts===m).length;if(S.J[j].pts===m)w+=1/W;pts+=S.J[j].pts;op+=S.J.reduce((a,p,i)=>a+(i===j?0:p.pts),0)/(n-1);mx+=Math.max(...S.J.filter(p=>p.i!==j).map(p=>p.pts))}
console.log(`${n}j ${jou} contre niveau ${niv} ${ga||''} ${fl||''} : gagne ${Math.round(100*w/N)}% (parité ${Math.round(100/n)}%) ; ${(pts/N).toFixed(1)} pts contre ${(op/N).toFixed(1)}, meilleur adversaire ${(mx/N).toFixed(1)}`)
