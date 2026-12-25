// node -r ./patch.js … : essaie des cartes modifiées sans toucher au jeu. PATCH={"Nom":{champ:valeur|null}}
const C=require('./docs/cartes.js').CARTES;for(const[n,o]of Object.entries(JSON.parse(process.env.PATCH||'{}'))){const c=C.find(c=>c.n===n);if(!c)throw n;for(const k in o)if(o[k]===null)delete c[k];else c[k]=o[k]}
