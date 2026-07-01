/* ======================================================================
   FOOTBALL DYNASTY — data.js
   Toutes les données statiques : clubs fictifs, joueurs fictifs
   (inspirés de vraies stars mais renommés), raretés, variantes, packs.
   Aucun club réel, aucun logo officiel, aucun nom de joueur réel.
====================================================================== */

const CLUBS = [
  { id:"lum",  name:"AS Lumière",        nation:"France",     color:"#21e6c1" },
  { id:"est",  name:"Real Estrella",     nation:"Espagne",    color:"#ffcc4d" },
  { id:"stl",  name:"Manchester Steel",  nation:"Angleterre", color:"#ff5470" },
  { id:"nrt",  name:"Athletic Norte",    nation:"Espagne",    color:"#3fa9f5" },
  { id:"ist",  name:"Inter Stella",      nation:"Italie",     color:"#b967ff" },
  { id:"stm",  name:"Bayer Sturm",       nation:"Allemagne",  color:"#ffcc4d" },
  { id:"lnc",  name:"London City FC",    nation:"Angleterre", color:"#21e6c1" },
  { id:"par",  name:"Paris Étoile",      nation:"France",     color:"#3fa9f5" },
  { id:"ros",  name:"Milano Rossoblu",   nation:"Italie",     color:"#ff5470" },
  { id:"drc",  name:"Dortmund Rock",     nation:"Allemagne",  color:"#ffe14d" },
  { id:"prt",  name:"Porto Marítimo",    nation:"Portugal",   color:"#3fa9f5" },
  { id:"lsb",  name:"Lisboa Sporting City", nation:"Portugal", color:"#21e6c1" },
  { id:"ajx",  name:"Amsterdam Ajax City", nation:"Pays-Bas", color:"#ff8a3d" },
  { id:"bxl",  name:"Bruxelles United",  nation:"Belgique",   color:"#ffcc4d" },
  { id:"riv",  name:"River Plateado",    nation:"Argentine",  color:"#3fa9f5" },
  { id:"boc",  name:"Boca Amarilla",     nation:"Argentine",  color:"#ffe14d" },
  { id:"fla",  name:"Flamenco RJ",       nation:"Brésil",     color:"#ff5470" },
  { id:"sao",  name:"São Paulo Fut Clube", nation:"Brésil",   color:"#b967ff" },
  { id:"cai",  name:"Cairo Kings",       nation:"Égypte",     color:"#ffcc4d" },
  { id:"tok",  name:"Tokyo Samurai FC",  nation:"Japon",      color:"#ff5470" },
];

/* Joueurs fictifs inspirés de vraies stars, noms modifiés obligatoirement */
const PLAYERS = [
  { id:"p01", name:"Mylian Mbappou",   pos:"ATT", nation:"France",      club:"par", base:91 },
  { id:"p02", name:"Erling Harlund",   pos:"ATT", nation:"Norvège",     club:"stl", base:92 },
  { id:"p03", name:"Leonel Messano",   pos:"ATT", nation:"Argentine",   club:"boc", base:90 },
  { id:"p04", name:"Cristian Rolando", pos:"ATT", nation:"Portugal",    club:"prt", base:88 },
  { id:"p05", name:"Kevin de Braune",  pos:"MIL", nation:"Belgique",    club:"bxl", base:89 },
  { id:"p06", name:"Vinicius Junius",  pos:"ATT", nation:"Brésil",      club:"fla", base:89 },
  { id:"p07", name:"Robert Levanski",  pos:"ATT", nation:"Pologne",     club:"stm", base:86 },
  { id:"p08", name:"Jude Bellinghom",  pos:"MIL", nation:"Angleterre",  club:"est", base:90 },
  { id:"p09", name:"Rodrigo Hernendes",pos:"MIL", nation:"Espagne",     club:"est", base:88 },
  { id:"p10", name:"Luka Modritch",    pos:"MIL", nation:"Croatie",     club:"est", base:85 },
  { id:"p11", name:"Karim Ben-Zima",   pos:"ATT", nation:"France",      club:"ist", base:86 },
  { id:"p12", name:"Mohamed Sallah",   pos:"ATT", nation:"Égypte",      club:"lnc", base:87 },
  { id:"p13", name:"Virgil van Deik",  pos:"DEF", nation:"Pays-Bas",    club:"lnc", base:88 },
  { id:"p14", name:"Ruben Diazz",      pos:"DEF", nation:"Portugal",    club:"stl", base:86 },
  { id:"p15", name:"Thibaut Kurtois",  pos:"GB",  nation:"Belgique",    club:"est", base:88 },
  { id:"p16", name:"Alysson Beckert",  pos:"GB",  nation:"Brésil",      club:"lnc", base:87 },
  { id:"p17", name:"Marc-Andre Steggen", pos:"GB", nation:"Allemagne", club:"drc", base:85 },
  { id:"p18", name:"Ilkay Gundogen",   pos:"MIL", nation:"Allemagne",   club:"stl", base:85 },
  { id:"p19", name:"Bruno Fernandino", pos:"MIL", nation:"Portugal",    club:"stl", base:85 },
  { id:"p20", name:"Harry Kaine",      pos:"ATT", nation:"Angleterre",  club:"stm", base:88 },
  { id:"p21", name:"Antoine Griezmond",pos:"ATT", nation:"France",      club:"nrt", base:85 },
  { id:"p22", name:"Toni Kroosch",     pos:"MIL", nation:"Allemagne",   club:"est", base:86 },
  { id:"p23", name:"Sadio Manè-Junior",pos:"ATT", nation:"Sénégal",     club:"ist", base:85 },
  { id:"p24", name:"Sergio Ramoss",    pos:"DEF", nation:"Espagne",     club:"par", base:84 },
  { id:"p25", name:"Gianluigi Buffone",pos:"GB",  nation:"Italie",      club:"ros", base:83 },
  { id:"p26", name:"Pauloh Dyballa",   pos:"ATT", nation:"Argentine",   club:"ros", base:84 },
  { id:"p27", name:"Neymarco Junior",  pos:"ATT", nation:"Brésil",      club:"sao", base:87 },
  { id:"p28", name:"Casemiroh Silva",  pos:"MIL", nation:"Brésil",      club:"stl", base:85 },
  { id:"p29", name:"Frenkie de Youn",  pos:"MIL", nation:"Pays-Bas",    club:"ajx", base:84 },
  { id:"p30", name:"Kylian Donarumo",  pos:"GB",  nation:"Italie",      club:"par", base:86 },
  { id:"p31", name:"Achraf Ackimi",    pos:"DEF", nation:"Maroc",       club:"par", base:83 },
  { id:"p32", name:"Bukayo Sacka",     pos:"ATT", nation:"Angleterre",  club:"lnc", base:85 },
  { id:"p33", name:"Martin Odegarde",  pos:"MIL", nation:"Norvège",     club:"lnc", base:85 },
  { id:"p34", name:"Declan Riche",     pos:"MIL", nation:"Angleterre",  club:"stl", base:83 },
  { id:"p35", name:"Jamal Musialla",   pos:"MIL", nation:"Allemagne",   club:"stm", base:85 },
  { id:"p36", name:"Florian Wiertz",   pos:"MIL", nation:"Allemagne",   club:"drc", base:86 },
  { id:"p37", name:"Lautaro Martinos", pos:"ATT", nation:"Argentine",   club:"ist", base:86 },
  { id:"p38", name:"Federico Valverdi",pos:"MIL", nation:"Uruguay",     club:"est", base:85 },
  { id:"p39", name:"Joshua Kimmichi",  pos:"DEF", nation:"Allemagne",   club:"stm", base:85 },
  { id:"p40", name:"Alphonso Daviess", pos:"DEF", nation:"Canada",      club:"stm", base:84 },
  { id:"p41", name:"Ederson Moraess",  pos:"GB",  nation:"Brésil",      club:"stl", base:85 },
  { id:"p42", name:"Rafael Leo-Junior",pos:"ATT", nation:"Portugal",    club:"ros", base:84 },
  { id:"p43", name:"Mike Maignane",    pos:"GB",  nation:"France",      club:"ros", base:85 },
  { id:"p44", name:"Theo Hernandaz",   pos:"DEF", nation:"France",      club:"ros", base:83 },
  { id:"p45", name:"Nicolo Barellah",  pos:"MIL", nation:"Italie",      club:"ist", base:84 },
  { id:"p46", name:"Lamine Yamalo",    pos:"ATT", nation:"Espagne",     club:"est", base:87 },
  { id:"p47", name:"Pedri Gonzalvez",  pos:"MIL", nation:"Espagne",     club:"est", base:85 },
  { id:"p48", name:"Gavi Fernandez",   pos:"MIL", nation:"Espagne",     club:"est", base:83 },
  { id:"p49", name:"Endrick Felippe",  pos:"ATT", nation:"Brésil",      club:"fla", base:82 },
  { id:"p50", name:"Kobbie Maynou",    pos:"MIL", nation:"Angleterre",  club:"stl", base:78 },
  { id:"p51", name:"Youssouf Fofano",  pos:"MIL", nation:"France",      club:"par", base:80 },
  { id:"p52", name:"Takefusa Kuboh",   pos:"ATT", nation:"Japon",       club:"tok", base:82 },
  { id:"p53", name:"Hiroki Itoh",      pos:"MIL", nation:"Japon",       club:"tok", base:78 },
  { id:"p54", name:"Mohamed Salahou",  pos:"ATT", nation:"Égypte",      club:"cai", base:80 },
  { id:"p55", name:"Denzel Dumfriess", pos:"DEF", nation:"Pays-Bas",    club:"ajx", base:82 },
  { id:"p56", name:"Nathan Aké-Junior",pos:"DEF", nation:"Pays-Bas",    club:"ajx", base:81 },
  { id:"p57", name:"Gabriel Magalhas", pos:"DEF", nation:"Brésil",      club:"lnc", base:83 },
  { id:"p58", name:"William Salibah",  pos:"DEF", nation:"France",      club:"lnc", base:82 },
  { id:"p59", name:"Enzo Fernandini",  pos:"MIL", nation:"Argentine",   club:"lnc", base:83 },
  { id:"p60", name:"Moises Caisedo",   pos:"MIL", nation:"Équateur",    club:"lnc", base:82 },
];

/* Petites listes de noms pour compléter les packs bas de gamme avec des "jeunes" */
const FIRST_NAMES = ["Léo","Théo","Diego","Mateo","Enzo","Milo","Nino","Rico","Yanis","Bilal","Kian","Sacha","Ivo","Rui","Tino","Coby","Kaio","Arno","Nael","Jano"];
const LAST_NAMES  = ["Duvernay","Castell","Moreiro","Bianchett","Van Roy","Kellerman","Duboisch","Andrada","Silvano","Kowalik","Brennan","Vidović","Tanaki","Okafor","Mendoza","Herrig","Costari","Lindqvist","Novakov","Ferreiro"];

function generateFillerPlayers(count){
  const list = [];
  for(let i=0;i<count;i++){
    const fn = FIRST_NAMES[Math.floor(Math.random()*FIRST_NAMES.length)];
    const ln = LAST_NAMES[Math.floor(Math.random()*LAST_NAMES.length)];
    const pos = ["GB","DEF","MIL","ATT"][Math.floor(Math.random()*4)];
    const club = CLUBS[Math.floor(Math.random()*CLUBS.length)].id;
    list.push({
      id:"f"+i+"_"+Date.now()+Math.floor(Math.random()*9999),
      name: fn+" "+ln,
      pos, nation: CLUBS.find(c=>c.id===club).nation,
      club, base: 58 + Math.floor(Math.random()*18)
    });
  }
  return list;
}

/* ===================== RARETÉS ===================== */
const RARITIES = {
  base:       { label:"Base",           key:"base",      ovrMin:58, ovrMax:74, valueMult:1 },
  rare:       { label:"Rare",           key:"rare",      ovrMin:72, ovrMax:82, valueMult:2.4 },
  epic:       { label:"Épique",         key:"epic",      ovrMin:80, ovrMax:88, valueMult:5.5 },
  legendary:  { label:"Légendaire",     key:"legendary", ovrMin:86, ovrMax:93, valueMult:12 },
  icon:       { label:"Icône",          key:"icon",      ovrMin:90, ovrMax:96, valueMult:26 },
  oneofone:   { label:"1/1 Ultra Rare", key:"oneofone",  ovrMin:93, ovrMax:99, valueMult:80 },
};
const RARITY_ORDER = ["base","rare","epic","legendary","icon","oneofone"];

/* ===================== VARIANTES ===================== */
const VARIANTS = {
  normal:    { label:"Normale",         mult:1 },
  gold:      { label:"Gold",            mult:1.3 },
  silver:    { label:"Silver",          mult:1.15 },
  rookie:    { label:"Rookie",          mult:1.2 },
  special:   { label:"Special Event",   mult:1.8 },
  limited:   { label:"Limited Edition", mult:2.4 },
  oneofone:  { label:"One of One",      mult:6 },
};

/* ===================== AUTOGRAPHES ===================== */
const AUTO_TYPES = {
  auto:        { label:"Auto",        mult:3,   playersCount:1 },
  autoGold:    { label:"Auto Gold",   mult:4,   playersCount:1 },
  autoRookie:  { label:"Auto Rookie", mult:3.5, playersCount:1 },
  autoPatch:   { label:"Auto Patch",  mult:5,   playersCount:1 },
  dualAuto:    { label:"Dual Auto",   mult:8,   playersCount:2 },
  tripleAuto:  { label:"Triple Auto", mult:14,  playersCount:3 },
};

/* ===================== PACKS ===================== */
const PACKS = [
  {
    id:"starter", name:"Starter Pack", cost:0, cardCount:3, icon:"🎁",
    colorA:"#8fa1ad", colorB:"#4b5a66",
    weights:{ base:0.92, rare:0.08, epic:0, legendary:0, icon:0, oneofone:0 },
    autoChance:0.01, desc:"Pack gratuit de démarrage."
  },
  {
    id:"bronze", name:"Bronze Pack", cost:400, cardCount:4, icon:"🥉",
    colorA:"#c98a53", colorB:"#7a4a26",
    weights:{ base:0.78, rare:0.19, epic:0.03, legendary:0, icon:0, oneofone:0 },
    autoChance:0.02, desc:"Idéal pour compléter l'effectif."
  },
  {
    id:"silver", name:"Silver Pack", cost:900, cardCount:5, icon:"🥈",
    colorA:"#c9d3e0", colorB:"#6d7789",
    weights:{ base:0.55, rare:0.32, epic:0.11, legendary:0.02, icon:0, oneofone:0 },
    autoChance:0.04, desc:"Bon compromis prix / rareté."
  },
  {
    id:"gold", name:"Gold Pack", cost:1800, cardCount:5, icon:"🥇",
    colorA:"#ffe08a", colorB:"#b9860a",
    weights:{ base:0.28, rare:0.38, epic:0.25, legendary:0.08, icon:0.01, oneofone:0 },
    autoChance:0.08, desc:"Bonnes chances de carte épique."
  },
  {
    id:"elite", name:"Elite Pack", cost:3500, cardCount:6, icon:"💎",
    colorA:"#d8b4ff", colorB:"#7a3fc9",
    weights:{ base:0.08, rare:0.28, epic:0.40, legendary:0.20, icon:0.035, oneofone:0.005 },
    autoChance:0.16, desc:"Pack premium, cartes rares garanties."
  },
  {
    id:"legend", name:"Legend Pack", cost:7000, cardCount:6, icon:"👑",
    colorA:"#ff9fb0", colorB:"#c9264a",
    weights:{ base:0, rare:0.10, epic:0.32, legendary:0.40, icon:0.15, oneofone:0.03 },
    autoChance:0.32, desc:"Le sommet. Icônes et 1/1 possibles."
  },
];

/* ===================== DÉFIS HEBDOMADAIRES (pool) ===================== */
const CHALLENGE_POOL = [
  { id:"c1", title:"Onze équilibré",           desc:"Alignez un onze avec une moyenne OVR ≤ 78.",              type:"maxAvgOvr",     value:78, reward:{pack:"silver"} },
  { id:"c2", title:"Jeunes talents",           desc:"Alignez au moins 4 joueurs avec OVR ≤ 80.",               type:"minLowOvrCount",value:4,  reward:{pack:"bronze"} },
  { id:"c3", title:"Nation unique",            desc:"Alignez au moins 5 joueurs de la même nation.",            type:"minSameNation", value:5,  reward:{pack:"gold"} },
  { id:"c4", title:"Club fidèle",              desc:"Alignez au moins 6 joueurs du même club.",                 type:"minSameClub",   value:6,  reward:{pack:"gold"} },
  { id:"c5", title:"Élite requise",            desc:"Alignez un onze avec une moyenne OVR ≥ 85.",               type:"minAvgOvr",     value:85, reward:{pack:"elite"} },
  { id:"c6", title:"Chasseurs d'autographes",  desc:"Alignez au moins 2 cartes autographiées.",                 type:"minAutos",      value:2,  reward:{pack:"elite"} },
];
