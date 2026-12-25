// Rejoue l'exemple commenté des règles avec le vrai moteur.
const M=require('./docs/moteur.js'),id=n=>{const c=CARTES.find(c=>c.n===n);if(!c)throw n;return c.id};
const S=M.nouvelle({sieges:[{parti:1},{parti:0},{parti:2}],seed:1});
S.J.forEach(p=>{p.main=[];p.cr=12;p.pts=10});Object.assign(S.I,{cr:4,co:4,de:4,inf:4});
S.gov=0;S.J[0].mand=1;S.ev[0]=EVENEMENTS.findIndex(e=>e[0]==='Canicule');S.attente={type:'bilan'};
const etat=x=>console.log(x.padEnd(34),JSON.stringify(S.I),S.J.map(p=>`${p.nom}: ${p.pts}pt ${p.cr}cr +[${p.mer}] -[${p.fau}] v${p.v}`).join(' | '));
M.appliquer(S,{});while(S.attente.type==='draft')M.appliquer(S,{m:0});etat('ouverture');M.appliquer(S,{b:'relance'});etat('relance');M.appliquer(S,{r:1});etat('canicule B');
S.J.forEach(p=>p.main=[]);
const coup=(j,a)=>{if(S.attente.j!==j)throw'ordre';if(typeof a==='string'){S.J[j].main.push(id(a));const k=M.cout(S,S.J[j],id(a));M.appliquer(S,{type:'joue',c:id(a)});etat(a+' ('+k+')')}else{M.appliquer(S,a);if(S.k<12)etat(a.type)}};
coup(1,'Pacte social');coup(2,'Prime aux vrais gens');coup(0,'Monnaie forte');
coup(1,'Congés payés');coup(2,'Zone franche');coup(0,'Impôt sur les grandes fortunes');
for(let k=0;k<2;k++)for(const j of[1,2,0])coup(j,{type:'fonds'});
etat('après bilan');require('assert').deepStrictEqual([S.bil.pts,S.bil.V.map(v=>v.total),S.gov,S.coh,S.J.map(p=>p.mer.join()),S.J.map(p=>p.fau.join())],[[11,16,9],[1,8,4],1,null,['','',''],['','','']]);console.log(JSON.stringify(S.bil,null,0),S.gov,S.coh);
