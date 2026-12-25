"""cartes.py -> docs/cartes.js"""
import json
from cartes import *
cs=[dict(c,id=i) for i,c in enumerate(CARTES)]
o=dict(CARTES=cs,COURANTS=COURANTS,IND=IND,GROUPES=GROUPES,PARTIS=PARTIS,EVENEMENTS=EVENEMENTS)
open('docs/cartes.js','w').write("// Généré depuis cartes.py par exporte.py\nconst "+",\n".join(k+"="+("[\n"+",\n".join(json.dumps(x,ensure_ascii=False) for x in v)+"]" if isinstance(v,list) else json.dumps(v,ensure_ascii=False)) for k,v in o.items())+";\nif(typeof module!=='undefined')module.exports={CARTES,COURANTS,IND,GROUPES,PARTIS,EVENEMENTS};\n")
