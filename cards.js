/* ======================================================================
   FOOTBALL DYNASTY — cards.js
   Génération de cartes à partir des joueurs, calcul OVR, valeur, forme.
====================================================================== */

let __cardSeq = 1;
function nextCardUid(){
  return "card_" + (Date.now().toString(36)) + "_" + (__cardSeq++);
}

function pickWeighted(weights){
  const entries = Object.entries(weights).filter(([,w]) => w > 0);
  const total = entries.reduce((s,[,w]) => s + w, 0);
  let r = Math.random() * total;
  for(const [key,w] of entries){
    if(r < w) return key;
    r -= w;
  }
  return entries[0][0];
}

function randInt(min,max){ return Math.floor(Math.random() * (max - min + 1)) + min; }

function pickVariantForRarity(rarityKey){
  if(rarityKey === "oneofone") return "oneofone";
  if(rarityKey === "icon") return Math.random() < 0.5 ? "limited" : "special";
  if(rarityKey === "legendary"){
    const pool = ["gold","special","limited"];
    return pool[randInt(0,pool.length-1)];
  }
  if(rarityKey === "epic"){
    const pool = ["gold","silver","rookie","special"];
    return pool[randInt(0,pool.length-1)];
  }
  const pool = ["normal","silver","rookie"];
  return pool[randInt(0,pool.length-1)];
}

function maybeAssignAuto(chance, rarityKey){
  if(Math.random() > chance) return null;
  // Plus la rareté est haute, plus les autos "fortes" sont probables
  const rollTable = rarityKey === "icon" || rarityKey === "oneofone"
    ? ["autoPatch","dualAuto","tripleAuto","autoGold"]
    : rarityKey === "legendary"
      ? ["auto","autoGold","autoPatch","dualAuto"]
      : ["auto","autoRookie","autoGold"];
  return rollTable[randInt(0, rollTable.length-1)];
}

function clubOf(clubId){ return CLUBS.find(c => c.id === clubId); }

/**
 * Génère une carte pour un pack donné.
 */
function generateCardForPack(pack, allPlayersPool){
  const rarityKey = pickWeighted(pack.weights);
  const rarity = RARITIES[rarityKey];

  // On choisit un joueur dont l'OVR de base est cohérent avec la rareté visée
  let candidates = allPlayersPool.filter(p => p.base >= rarity.ovrMin - 6 && p.base <= rarity.ovrMax + 2);
  if(candidates.length === 0) candidates = allPlayersPool;
  const player = candidates[randInt(0, candidates.length-1)];

  const ovr = Math.max(rarity.ovrMin, Math.min(rarity.ovrMax, player.base + randInt(-2,3)));
  const variantKey = pickVariantForRarity(rarityKey);
  const autoKey = maybeAssignAuto(pack.autoChance, rarityKey);

  let coPlayers = [];
  if(autoKey && AUTO_TYPES[autoKey].playersCount > 1){
    const extraCount = AUTO_TYPES[autoKey].playersCount - 1;
    const others = allPlayersPool.filter(p => p.id !== player.id);
    for(let i=0;i<extraCount;i++){
      coPlayers.push(others[randInt(0, others.length-1)].name);
    }
  }

  const club = clubOf(player.club);
  const value = computeCardValue({ rarityKey, variantKey, autoKey, ovr });

  return {
    uid: nextCardUid(),
    playerId: player.id,
    name: player.name,
    pos: player.pos,
    nation: player.nation,
    clubId: player.club,
    clubName: club ? club.name : "Libre",
    ovr,
    baseOvr: ovr,
    rarity: rarityKey,
    variant: variantKey,
    auto: autoKey,
    autoCoPlayers: coPlayers,
    value,
    form: 0,              // -3..+3 forme dynamique
    matchesPlayed: 0,
    isOneOfOne: rarityKey === "oneofone",
    acquiredAt: Date.now(),
  };
}

function computeCardValue(card){
  const rarity = RARITIES[card.rarityKey || card.rarity];
  const variant = VARIANTS[card.variantKey || card.variant] || VARIANTS.normal;
  const base = 40 + Math.pow(card.ovr, 2.1) / 10;
  let value = base * rarity.valueMult * variant.mult;
  const autoKey = card.autoKey || card.auto;
  if(autoKey && AUTO_TYPES[autoKey]) value *= AUTO_TYPES[autoKey].mult;
  return Math.round(value);
}

function recomputeCardValue(card){
  card.value = computeCardValue(card);
  return card.value;
}

/** OVR effectif pris en compte pour les matchs (base + forme, borné) */
function effectiveOvr(card){
  return Math.max(40, Math.min(99, card.ovr + card.form));
}

function rarityLabel(key){ return RARITIES[key] ? RARITIES[key].label : key; }
function variantLabel(key){ return VARIANTS[key] ? VARIANTS[key].label : key; }
function autoLabel(key){ return key && AUTO_TYPES[key] ? AUTO_TYPES[key].label : null; }
