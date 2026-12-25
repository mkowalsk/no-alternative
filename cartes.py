"""Données du jeu : source unique pour la simulation et pour l'impression."""
def C(n, c, k, t, w, q=1, **e):
    return dict(n=n, c=c, k=k, t=t, w=w, q=q, **e)
# t : R = réforme (reste en jeu), M = mesure (défaussée en fin de législature)
# ind : effets sur indicateurs ; now : crédits ; inc : revenu ; v : voix ; vp : points en fin de partie
# svc : points à chaque bilan, up : entretien ; imm : revenu versé même en cas de grève ; pat : patine
# par : étoiles qui grandissent (ce qu'on compte, points par unité, maximum) ; vpsi : étoiles sous condition finale (indicateur, seuil, points)
# si : (indicateur, seuil, effets si oui, effets si non) ; pro : (indicateur, seuil) promesse ; ch : chantier ; sp : spécial
L,S,G,K,X,V='lib','soc','eta','con','ext','eco'
CARTES=[
C("Il n'y a pas d'alternative",L,2,'M',"Thatcher, années 1980",ind=dict(inf=-1,co=-1),v=1,sp='tina'),
C("Privatisation des gares",L,1,'R',"British Rail, années 1990",2,ind=dict(de=-1,co=-1),inc=1),
C("Ruissellement",L,3,'R',"Reagan et ses héritiers",2,ind=dict(cr=1,co=-1),inc=2,vp=1),
C("Agence des agences indépendantes",L,2,'R',"Partout, surtout en triple",ind=dict(inf=-1),inc=1),
C("Flexisécurité (sans la sécurité)",L,1,'M',"Le modèle danois, mal traduit",ind=dict(cr=1,co=-1),now=1),
C("Zone franche",L,2,'R',"Toute île bien conseillée",2,ind=dict(de=1),inc=2,vp=1),
C("Thérapie de choc",L,5,'R',"Europe de l'Est, années 1990",ind=dict(inf=-2,cr=-1,co=-1),vp=2),
C("Start-up nation",L,3,'R',"Un pays, un slogan, des baskets",ind=dict(cr=1),inc=1,vp=1),
C("Quoi qu'il en coûte",L,1,'M',"Mario Draghi, 2012",ind=dict(de=-1,cr=1,inf=1)),
C("Lisez sur mes lèvres",L,1,'M',"George Bush père, 1988",2,v=3,pro=('de',4)),

C("La maison du peuple",S,3,'R',"Suède, XXe siècle",2,si=('cr',4,dict(co=2),dict(co=1)),vp=1),
C("Pacte social",S,2,'M',"Signé à 4 h du matin",2,si=('cr',4,dict(co=2),dict(co=1)),v=2),
C("Congés payés",S,3,'R',"Front populaire, 1936",ind=dict(co=1),v=1,vp=1),
C("Accords de la moquette",S,1,'M',"Grenelle, 1968",ind=dict(co=1,inf=1),v=1),
C("Compromis historique",S,2,'M',"Italie, années 1970",ind=dict(co=1),v=1,sp='pioche2'),
C("Sécurité sociale",S,6,'R',"Beveridge, 1942",ind=dict(co=1,de=1),svc=1,vp=1),
C("Troisième voie",S,2,'R',"Tony Blair, 1997",2,ind=dict(de=-1),inc=1,vp=1),
C("Formation tout au long de la vie",S,2,'R',"Module 1 : trouver la salle",2,inc=1,vp=1,sp='pioche1'),
C("Commission d'enquête",S,2,'M',"Pour enterrer un problème",v=2,sp='efface'),
C("Changer la vie",S,1,'M',"France, 1981 (puis 1983)",v=3,pro=('co',4)),

C("Nationalisation des banques",G,3,'R',"France, 1982",2,ind=dict(de=1),inc=2,imm=1,vp=2),
C("Plan quinquennal",G,2,'R',"URSS, 1928 : en quatre ans !",2,ind=dict(cr=1,inf=1),inc=1,imm=1,vp=1),
C("Grand service du rail",G,5,'R',"SNCF, 1938",2,ind=dict(co=1),svc=1,up=1),
C("La pause",G,2,'M',"Léon Blum, 1937",ind=dict(de=-2,co=-1),v=1),
C("Blocage des prix",G,2,'M',"Richard Nixon, 1971. Si, si",2,ind=dict(inf=-1,cr=-1),v=2),
C("École gratuite",G,5,'R',"Jules Ferry, 1881",ind=dict(cr=1),svc=1,up=1),
C("Impôt sur les grandes fortunes",G,2,'M',"France, 1982. Et 1989",ind=dict(de=-1),now=3),
C("Autogestion",G,3,'R',"Lip, 1973",ind=dict(co=1),vp=2),
C("Grands travaux",G,1,'M',"New Deal, 1933",ind=dict(cr=1,co=1,de=1),v=1),
C("Demain, on rase gratis",G,1,'M',"Enseigne de barbier",v=3,pro=('cr',4)),

C("C'était mieux avant",K,2,'M',"De tout temps",2,v=1,sp='avant'),
C("Rente foncière",K,3,'R',"Avant 1789, et depuis",2,ind=dict(cr=-1),pat=1,vp=1),
C("Succession sans droits",K,1,'R',"De père en fils",2,ind=dict(de=1),pat=1),
C("Rigueur de bon père de famille",K,1,'M',"Avec l'argent des enfants",2,ind=dict(de=-1,cr=-1),v=1),
C("Ordre moral",K,1,'M',"Mac Mahon, 1873",ind=dict(co=-1),v=2),
C("Grande école",K,4,'R',"Reproduction assurée",inc=1,vp=2),
C("Monnaie forte",K,2,'M',"Franc Poincaré, 1928",ind=dict(inf=-2,cr=-1)),
C("Chambre haute",K,3,'R',"On y fait de bonnes siestes",vp=1,sp='usure'),
C("Retour aux fondamentaux",K,1,'M',"John Major, 1993",v=3,pro=('inf',3)),
C("Patrimoine national",K,6,'R',"Fermé pour travaux",vp=3),

C("Nous le contrôlerons",X,2,'M',"Von Papen, 1933",2,v=2),
C("Tout est de leur faute",X,1,'M',"Variante pour chaque siècle",2,v=1,sp='bouc'),
C("Reprise en main de la télé",X,1,'R',"Hongrie, 2010",ind=dict(co=-1),sp='tele'),
C("Un mur (payé par les autres)",X,2,'R',"Donald Trump, 2016",2,ind=dict(de=1),v=1,vp=1),
C("Référendum sur tout",X,2,'M',"Royaume-Uni, 2016",ind=dict(cr=-1),v=2,sp='pioche2'),
C("État d'exception permanent",X,3,'R',"Weimar, article 48",ind=dict(co=-1),vp=1,sp='usure'),
C("Prime aux vrais gens",X,1,'M',"Définition à venir",2,ind=dict(inf=1),v=2),
C("Souveraineté du fromage",X,1,'R',"Les douaniers ont faim",ind=dict(inf=1),inc=1,v=1),
C("Marche sur la capitale",X,2,'M',"Rome, 1922 : le chef vint en train",ind=dict(co=-1),v=1,now=3),
C("Changement de costume",X,1,'R',"Même programme, belle cravate",v=1,sp='efface'),

C("Rénovation thermique",V,2,'R',"Dossier incomplet",2,ch=dict(ind=dict(cl=1),inc=2),vp=1),
C("La taxe de trop",V,1,'M',"Gilets jaunes, 2018",ind=dict(cl=1,co=-1),now=2),
C("Grand plan vélo",V,2,'R',"Amsterdam, années 1970",2,ind=dict(cl=1),v=1,vp=1),
C("Sortie du charbon",V,4,'R',"Allemagne, un jour",ind=dict(cl=2,cr=-1),vp=1),
C("Éoliennes (mais pas ici)",V,3,'R',"Enquête publique n° 12",2,ind=dict(cl=1),ch=dict(inc=2),vp=1),
C("Convention citoyenne",V,2,'M',"« Sans filtre », 2019",ind=dict(co=1),v=1,sp='pioche1'),
C("Décroissance heureuse",V,3,'M',"Surtout heureuse",ind=dict(cl=2,cr=-1,inf=-1)),
C("Potager présidentiel",V,1,'M',"Maison-Blanche, 2009",v=1,sp='pioche1'),
C("Train de nuit",V,4,'R',"Départ prévu, quai inconnu",ch=dict(ind=dict(cl=1,co=1),pt=2)),
C("Neutralité carbone en 2050",V,1,'M',"Échéance hors mandat",2,v=3,pro=('cl',4)),

C("Hôpital public",G,6,'R',"Royaume-Uni, 1948",svc=1,up=1,vp=1),
C("Logements pour tous",S,5,'R',"Vienne la Rouge, années 1920",ind=dict(inf=-1),svc=1,up=1),
C("État-providence",S,6,'R',"Bismarck, 1883, contre les socialistes",par=('svc',2,6)),
C("Main invisible",L,6,'R',"Adam Smith, 1776",par=('lib',1,4)),
C("Légion d'honneur",K,6,'R',"Bonaparte, 1802",par=('con',1,4)),
C("Culte du chef",X,3,'R',"Un portrait par mur",par=('elu',1,4)),
C("Accord de Paris",V,4,'R',"Signé par tous, 2015",vpsi=('cl',4,3)),

C("La planche à billets",G,1,'M',"Les assignats, 1789",ind=dict(de=-1,inf=1),now=1),
C("Bataille du blé",X,1,'M',"Mussolini torse nu, 1925",ind=dict(inf=-1,cr=-1),v=1),
]
COURANTS=dict(lib=("Libéral","#966300"),soc=("Social-démocrate","#c2406b"),eta=("Gauche étatique","#a81e1e"),
 con=("Conservateur","#27508f"),ext=("Extrême droite","#4a4038"),eco=("Écologiste","#2f7d3b"))
IND=dict(cr=("Croissance",1,3),co=("Cohésion",1,4),de=("Dette",-1,3),inf=("Inflation",-1,3),cl=("Climat",1,3))
GROUPES=[("Ceux qui se lèvent tôt",('eta','ext'),'co'),("Les Classes moyennes inquiètes",('soc','lib'),'inf'),
 ("Les Milieux autorisés",('lib','con','eco'),'de'),("Les Anciens",('con','ext'),'inf'),("La Jeunesse",('soc','eta','eco'),'cr')]
PARTIS=[
("Les Lendemains","Centre gauche","conq","Congrès permanent","À la fin de chaque draft, gardez une carte de plus parmi celles qui restent dans votre paquet.","Sérieux budgétaire","Chaque carte conservatrice que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","con"),
("L'Ordre établi","Droite conservatrice","res","Carnet d'adresses","Quand vous levez des fonds, recevez 3 crédits au lieu de 2.","La digue cède","Chaque carte d'extrême droite que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","ext"),
("Le Bon Sens","Extrême droite","meet","Tribune","À chaque législature, la première mesure que vous jouez vous rapporte 1 crédit, une fois payée.","Dédiabolisation","Chaque carte sociale-démocrate que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","soc"),
("Le Grand Marché","Libéraux","bourse","Introduction en bourse","À chaque législature, la première réforme que vous jouez vous rapporte 1 crédit, une fois payée.","Trop gros pour tomber","Chaque carte de gauche étatique que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","eta"),
("Le Comité","Gauche étatique","plan","Planification","À chaque législature, la première de vos cartes qui dégrade un indicateur ne vous donne pas de faute. Votre budget compte comme une carte.","Perestroïka","Chaque carte libérale que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","lib"),
("Les Circuits courts","Écologistes (module climat)","sob","Sobriété","À chaque bilan, recevez 1 crédit par carte restée dans votre main, 2 au maximum.","Realpolitik","Chaque carte sociale-démocrate que vous jouez vous rapporte 1 point, 2 fois par législature au maximum.","soc"),
]
# (nom, clin d'oeil, (réponse A, effets), (réponse B, effets)) ; gov = points du gouvernement
EVENEMENTS=[
("Guerre à la frontière","On devait être rentrés pour Noël",("Mobiliser",dict(cr=-1,inf=2)),("Négocier en coulisse",dict(co=-2,cr=-1))),
("Choc pétrolier","1973",("Subventionner",dict(de=1,cr=-1,inf=1)),("Laisser filer",dict(cr=-1,inf=2))),
("Krach","1929, 2008, bientôt",("Sauver les banques",dict(cr=-1,de=2)),("Laisser faire",dict(cr=-3))),
("Pandémie","Applaudir à 20 h",("Confiner",dict(cr=-2,de=1)),("« C'est une grippette »",dict(cr=-1,co=-2))),
("Mains propres","Italie, 1992",("Étouffer l'affaire",dict(co=-2)),("Laisser faire la justice",dict(co=-1,gov=-2))),
("La laitue","Liz Truss, 2022",("Tenir plus longtemps que la laitue",dict(cr=-1,inf=2)),("Changer de Premier ministre",dict(inf=1,gov=-2))),
("Coupe du monde à domicile","Des stades pour toujours",("Voir grand",dict(co=1,inf=2)),("Voir plus grand encore",dict(co=2,de=1,inf=2))),
("Canicule","Le climat, c'était l'autre ministère",("Plan d'urgence",dict(cr=-1,de=1)),("Conseiller de boire de l'eau",dict(cr=-1,co=-2))),
("Guerre commerciale","Le grand voisin tape du poing",("Riposter",dict(cr=-1,inf=2)),("Encaisser",dict(cr=-2,co=-1))),
("Agence de notation","Le triple A, ce héros",("Donner des gages",dict(cr=-1,co=-2)),("Hausser les épaules",dict(cr=-1,de=1))),
("Reprise mondiale","Personne n'y est pour rien",("Engranger",dict(de=-1,co=-1)),("S'en attribuer le mérite",dict(cr=1,inf=2))),
("Découverte de gaz","Norvège ou Pays-Bas ?",("Fonds souverain",dict(de=-1,co=-1)),("Tout dépenser",dict(co=1,inf=2))),
]
if __name__=='__main__':
    from collections import Counter
    print(len(CARTES),sum(c['q'] for c in CARTES),Counter(c['c'] for c in CARTES),Counter({k:sum(c['q'] for c in CARTES if c['c']==k) for k in COURANTS}))
