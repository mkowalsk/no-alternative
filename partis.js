// Taux de victoire par parti : node partis.js n N graine ; puis node partis.js bilan fichiers
const M=require('./docs/moteur.js'),fs=require('fs');const [,,a,b,c]=process.argv;
if(a!=='bilan'){const n=+a,o={};for(let k=0;k<+b;k++){const S=M.nouvelle({sieges:Array.from({length:n},()=>({robot:true})),seed:+c*1e6+k*7919});while(S.attente.type!=='fin'){S.log.length=0;M.appliquer(S,S.attente.type==='bilan'?{}:M.robot(S))}
 const m=Math.max(...S.J.map(p=>p.pts)),W=S.J.filter(p=>p.pts===m).length;S.J.forEach(p=>{const x=o[p.nom]??=[0,0];x[0]++;if(p.pts===m)x[1]+=n/W})}console.log(JSON.stringify(o))}
else{const T={};process.argv.slice(3).forEach(f=>{const o=JSON.parse(fs.readFileSync(f));for(const k in o){const x=T[k]??=[0,0];x[0]+=o[k][0];x[1]+=o[k][1]}});console.log(Object.entries(T).map(([k,[n,w]])=>`${k} ${(w/n).toFixed(2)}`).join(' | '))}
