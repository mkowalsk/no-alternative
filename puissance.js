// Puissance réelle des cartes, en points d'avance. On rejoue la même partie avec et sans la carte (offerte, coût non payé),
// puis on ne garde que la moitié des situations où le robot la juge la plus utile : un joueur choisit son moment.
// node puissance.js mesure n N graine > f.json   puis   node puissance.js bilan f*.json
const fs=require('fs'),M=require('./docs/moteur.js'),[,,quoi,...R]=process.argv;
const cp=S=>JSON.parse(JSON.stringify({...S,log:[],hist:[],bil:null}));
const joueFin=S=>{while(S.attente.type!=='fin'){S.log.length=0;M.appliquer(S,S.attente.type==='bilan'?{}:M.robot(S))}return S.J.map(p=>p.pts)};
const avance=(pts,j)=>pts[j]-pts.reduce((a,x,i)=>i===j?a:a+x,0)/(pts.length-1);
if(quoi==='mesure'){
  const [n,N,g]=R.map(Number),out=[];
  for(let k=0;k<N;k++)for(const T of[1,2,3,4]){
    const j=k%n,S=M.nouvelle({sieges:Array.from({length:n},()=>({robot:true})),climat:false,seed:g*1e6+k*7919+T});
    while(!(S.t===T&&S.attente.type==='action'&&S.attente.j===j)){S.log.length=0;M.appliquer(S,S.attente.type==='bilan'?{}:M.robot(S))}
    if(S.J[j].main.length>7)S.def.push(S.J[j].main.pop());
    const var_=f=>{const s=cp(S);f(s,s.J[j]);return avance(joueFin(s),j)};
    const nul=var_((s,p)=>{M.appliquer(s,{type:'fonds'});p.cr-=M.gainFonds(p)}),cr3=var_((s,p)=>{M.appliquer(s,{type:'fonds'});p.cr+=3-M.gainFonds(p)});
    const r={n,T,cr:(cr3-nul)/3,c:{}};
    for(const c of CARTES)if(c.c!=='eco'){const essai=cp(S),e=essai.J[j];essai.essai=true;const av=M.valeur(essai,e);e.main.push(c.id);e.cr+=M.cout(essai,e,c.id);M.faire(essai,e,{type:'joue',c:c.id});
      r.c[c.n]=[+(M.valeur(essai,e)-av).toFixed(2),+(var_((s,p)=>{p.main.push(c.id);p.cr+=M.cout(s,p,c.id);M.appliquer(s,{type:'joue',c:c.id})})-nul).toFixed(2)]}
    out.push(r)}
  console.log(JSON.stringify(out))
}else{
  const D=R.flatMap(f=>JSON.parse(fs.readFileSync(f))),moy=a=>a.reduce((x,y)=>x+y,0)/a.length;
  console.log('situations',D.length,'valeur d’un crédit par législature',[1,2,3,4].map(T=>moy(D.filter(d=>d.T===T).map(d=>d.cr)).toFixed(2)).join(' '));
  const L=CARTES.filter(c=>D[0].c[c.n]).map(c=>{const parT=[1,2,3,4].map(T=>{const l=D.filter(d=>d.T===T).map(d=>d.c[c.n]).sort((a,b)=>b[0]-a[0]);return l.slice(0,Math.ceil(l.length/2)).map(x=>x[1])}),t=parT.flat(),v=moy(t),et=Math.sqrt(moy(t.map(x=>(x-v)**2))/t.length);return{n:c.n,c:c.c,k:c.k,v,et,T:parT.map(moy)}});
  const mk=moy(L.map(x=>x.k)),mv=moy(L.map(x=>x.v)),b=L.reduce((a,x)=>a+(x.k-mk)*(x.v-mv),0)/L.reduce((a,x)=>a+(x.k-mk)**2,0),r=b*Math.sqrt(L.reduce((a,x)=>a+(x.k-mk)**2,0)/L.reduce((a,x)=>a+(x.v-mv)**2,0));
  console.log(`puissance = ${(mv-b*mk).toFixed(2)} + ${b.toFixed(2)} × coût ; corrélation ${r.toFixed(2)}`);
  L.forEach(x=>x.e=x.v-(mv+b*(x.k-mk)));L.sort((a,b)=>b.e-a.e).forEach(x=>console.log(x.n.padEnd(34),x.c,'coût',x.k,'puiss',x.v.toFixed(2),'±'+x.et.toFixed(2),'écart',x.e.toFixed(2).padStart(6),' par lég.',x.T.map(y=>y.toFixed(1)).join(' ')))}
