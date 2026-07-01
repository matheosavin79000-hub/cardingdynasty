/* ======================================================================
   FOOTBALL DYNASTY — game.js
   État de la partie, calendrier de saison, simulation de matchs,
   synergies, défis hebdomadaires, marché.
====================================================================== */

const FORMATION_SLOTS = [
  { id:"gb1",  pos:"GB"  },
  { id:"def1", pos:"DEF" }, { id:"def2", pos:"DEF" }, { id:"def3", pos:"DEF" }, { id:"def4", pos:"DEF" },
  { id:"mil1", pos:"MIL" }, { id:"mil2", pos:"MIL" }, { id:"mil3", pos:"MIL" },
  { id:"att1", pos:"ATT" }, { id:"att2", pos:"ATT" }, { id:"att3", pos:"ATT" },
];
const BENCH_SIZE = 7;
const SEASON_WEEK_PLAN = [
  "league","league","league","cup","league","league","europe","league","league","cup",
  "league","league","europe","league","league","cup","league","league","europe","special"
];

/* Force moyenne "générique" de chaque club, calculée depuis PLAYERS */
function computeClubStrength(){
  const map = {};
  CLUBS.forEach(c => {
    const players = PLAYERS.filter(p => p.club === c.id);
    const avg = players.length ? players.reduce((s,p)=>s+p.base,0)/players.length : 74;
    map[c.id] = Math.round(avg);
  });
  return map;
}
const CLUB_STRENGTH = computeClubStrength();

const Game = {
  profile: null,

  /* ---------------- Création / chargement ---------------- */
  createProfile(name, clubId){
    const filler = generateFillerPlayers(30);
    const pool = PLAYERS.concat(filler);
    const starterPack = PACKS.find(p => p.id === "starter");
    const cards = [];
    for(let i=0;i<8;i++) cards.push(generateCardForPack(starterPack, pool));

    const profile = {
      name, clubId,
      money: 2000,
      season: 1,
      currentWeek: 0,
      createdAt: Date.now(),
      cards,
      squad: { starters: {}, bench: [] },
      calendar: [],
      challenge: null,
      market: [],
      cloud: { apiKey:"", binId:"" },
      stats: { wins:0, draws:0, losses:0, packsOpened:1 },
    };
    this.profile = profile;
    this.generateCalendar();
    this.autoFillSquad();
    this.rollChallenge();
    this.refreshMarket();
    this.save();
    return profile;
  },
  load(name){
    this.profile = Storage.getProfile(name);
    return this.profile;
  },
  save(){
    if(this.profile) Storage.saveProfile(this.profile);
  },

  /* ---------------- Calendrier ---------------- */
  generateCalendar(){
    const opponents = CLUBS.filter(c => c.id !== this.profile.clubId);
    this.profile.calendar = SEASON_WEEK_PLAN.map((type, idx) => {
      const opp = opponents[Math.floor(Math.random()*opponents.length)];
      return {
        week: idx+1, type, opponentId: opp.id, played:false,
        result:null, scoreFor:0, scoreAgainst:0, reward:0
      };
    });
  },
  currentFixture(){
    return this.profile.calendar.find(w => !w.played) || null;
  },
  /** Démarre une nouvelle saison une fois le calendrier terminé */
  startNewSeason(){
    this.profile.season++;
    this.profile.currentWeek = 0;
    this.generateCalendar();
    this.save();
  },

  /* ---------------- Effectif ---------------- */
  ownedCard(uid){ return this.profile.cards.find(c => c.uid === uid); },
  autoFillSquad(){
    const cards = [...this.profile.cards].sort((a,b)=>effectiveOvr(b)-effectiveOvr(a));
    const used = new Set();
    FORMATION_SLOTS.forEach(slot => {
      const pick = cards.find(c => !used.has(c.uid) && c.pos === slot.pos);
      if(pick){ this.profile.squad.starters[slot.id] = pick.uid; used.add(pick.uid); }
    });
    // bench: meilleurs restants
    const bench = cards.filter(c => !used.has(c.uid)).slice(0, BENCH_SIZE);
    this.profile.squad.bench = bench.map(c => c.uid);
  },
  setStarter(slotId, uid){
    // retire la carte si elle est déjà ailleurs dans le onze
    Object.keys(this.profile.squad.starters).forEach(k => {
      if(this.profile.squad.starters[k] === uid) this.profile.squad.starters[k] = null;
    });
    this.profile.squad.bench = this.profile.squad.bench.filter(u => u !== uid);
    this.profile.squad.starters[slotId] = uid;
  },
  removeStarter(slotId){
    const uid = this.profile.squad.starters[slotId];
    if(uid){
      this.profile.squad.starters[slotId] = null;
      if(!this.profile.squad.bench.includes(uid)) this.profile.squad.bench.push(uid);
    }
  },
  starterCards(){
    return FORMATION_SLOTS.map(s => {
      const uid = this.profile.squad.starters[s.id];
      return uid ? this.ownedCard(uid) : null;
    });
  },

  /* ---------------- Synergies & note d'équipe ---------------- */
  teamSynergyBonus(starters){
    const filled = starters.filter(Boolean);
    if(filled.length === 0) return 0;
    const byClub = {}, byNation = {};
    filled.forEach(c => {
      byClub[c.clubId] = (byClub[c.clubId]||0)+1;
      byNation[c.nation] = (byNation[c.nation]||0)+1;
    });
    let bonus = 0;
    bonus += Math.min(3, Math.max(0, Math.max(...Object.values(byClub)) - 2));
    bonus += Math.min(3, Math.max(0, Math.max(...Object.values(byNation)) - 2));
    return bonus;
  },
  teamRating(){
    const starters = this.starterCards();
    const filled = starters.filter(Boolean);
    if(filled.length === 0) return 0;
    const avg = filled.reduce((s,c)=>s+effectiveOvr(c),0) / filled.length;
    return Math.round(avg + this.teamSynergyBonus(starters));
  },

  /* ---------------- Simulation de match ---------------- */
  simulateNextMatch(){
    const fixture = this.currentFixture();
    if(!fixture) return null;
    const myRating = this.teamRating();
    const oppBase = CLUB_STRENGTH[fixture.opponentId] || 75;
    const oppRating = oppBase + Math.floor(Math.random()*6) - 3;

    const expMy = Math.max(0.3, 1.1 + (myRating - 75)/11);
    const expOpp = Math.max(0.3, 1.1 + (oppRating - 75)/11);
    const scoreFor = poissonish(expMy);
    const scoreAgainst = poissonish(expOpp);

    let result = "draw";
    if(scoreFor > scoreAgainst) result = "win";
    else if(scoreFor < scoreAgainst) result = "loss";

    const typeMult = fixture.type === "europe" ? 1.6 : fixture.type === "cup" ? 1.4 : fixture.type === "special" ? 2 : 1;
    let reward = 0;
    if(result === "win") reward = Math.round((300 + fixture.week*20) * typeMult);
    else if(result === "draw") reward = Math.round((140 + fixture.week*8) * typeMult);
    else reward = Math.round((60 + fixture.week*4) * typeMult);

    fixture.played = true;
    fixture.result = result;
    fixture.scoreFor = scoreFor;
    fixture.scoreAgainst = scoreAgainst;
    fixture.reward = reward;

    this.profile.money += reward;
    if(result === "win") this.profile.stats.wins++;
    else if(result === "draw") this.profile.stats.draws++;
    else this.profile.stats.losses++;

    this.applyFormAfterMatch(result);

    let bonusPack = null;
    if(result === "win" && (fixture.type === "cup" || fixture.type === "europe" || fixture.type === "special") && Math.random() < 0.35){
      bonusPack = fixture.type === "special" ? "gold" : "silver";
    }

    this.profile.currentWeek = fixture.week;
    this.maybeRotateChallenge();
    this.save();
    return { fixture, bonusPack };
  },
  applyFormAfterMatch(result){
    const starters = this.starterCards().filter(Boolean);
    starters.forEach(c => {
      if(result === "win") c.form = Math.min(3, c.form + 1);
      else if(result === "loss") c.form = Math.max(-3, c.form - 1);
      c.matchesPlayed++;
      recomputeCardValue(c);
    });
  },

  /* ---------------- Défis hebdomadaires ---------------- */
  rollChallenge(){
    const pool = CHALLENGE_POOL.filter(c => !this.profile.challenge || c.id !== this.profile.challenge.id);
    const pick = pool[Math.floor(Math.random()*pool.length)];
    this.profile.challenge = { ...pick, completed:false, weekAssigned: this.profile.currentWeek };
  },
  maybeRotateChallenge(){
    if(this.profile.challenge && this.profile.challenge.completed){
      this.rollChallenge();
    }
  },
  evaluateChallenge(){
    const ch = this.profile.challenge;
    if(!ch) return false;
    const starters = this.starterCards().filter(Boolean);
    if(starters.length < 11) return false;
    const avg = starters.reduce((s,c)=>s+effectiveOvr(c),0)/starters.length;
    switch(ch.type){
      case "maxAvgOvr": return avg <= ch.value;
      case "minAvgOvr": return avg >= ch.value;
      case "minLowOvrCount": return starters.filter(c=>effectiveOvr(c)<=80).length >= ch.value;
      case "minSameNation": {
        const counts = {}; starters.forEach(c=>counts[c.nation]=(counts[c.nation]||0)+1);
        return Math.max(...Object.values(counts)) >= ch.value;
      }
      case "minSameClub": {
        const counts = {}; starters.forEach(c=>counts[c.clubId]=(counts[c.clubId]||0)+1);
        return Math.max(...Object.values(counts)) >= ch.value;
      }
      case "minAutos": return starters.filter(c=>c.auto).length >= ch.value;
      default: return false;
    }
  },
  claimChallenge(){
    if(!this.evaluateChallenge()) return null;
    const ch = this.profile.challenge;
    ch.completed = true;
    const packId = ch.reward.pack;
    const cards = Packs.grantPack(packId);
    this.rollChallenge();
    this.save();
    return cards;
  },

  /* ---------------- Marché ---------------- */
  refreshMarket(){
    const filler = generateFillerPlayers(20);
    const pool = PLAYERS.concat(filler);
    const midPack = { weights:{ base:0.25, rare:0.35, epic:0.25, legendary:0.12, icon:0.025, oneofone:0.005 }, autoChance:0.12 };
    const listings = [];
    for(let i=0;i<10;i++){
      const card = generateCardForPack(midPack, pool);
      const priceFactor = 0.85 + Math.random()*0.3;
      listings.push({ id:"lot_"+i+"_"+Date.now(), card, price: Math.round(card.value * priceFactor) });
    }
    this.profile.market = listings;
    this.save();
  },
  buyListing(listingId){
    const lot = this.profile.market.find(l => l.id === listingId);
    if(!lot) return { ok:false, msg:"Offre introuvable." };
    if(this.profile.money < lot.price) return { ok:false, msg:"Fonds insuffisants." };
    this.profile.money -= lot.price;
    this.profile.cards.push(lot.card);
    this.profile.market = this.profile.market.filter(l => l.id !== listingId);
    this.save();
    return { ok:true };
  },
  sellCards(uids){
    let total = 0, skipped = 0;
    uids.forEach(uid => {
      const card = this.ownedCard(uid);
      if(!card) return;
      // on ne vend pas une carte alignée dans le onze
      const inStarters = Object.values(this.profile.squad.starters).includes(uid);
      if(inStarters){ skipped++; return; }
      total += Math.round(card.value * 0.65);
      this.profile.cards = this.profile.cards.filter(c => c.uid !== uid);
      this.profile.squad.bench = this.profile.squad.bench.filter(u => u !== uid);
    });
    this.profile.money += total;
    this.save();
    return { total, skipped };
  },
};

/** Approxime une distribution de type Poisson pour les scores de match (0 à 6) */
function poissonish(lambda){
  let l = Math.exp(-lambda), k = 0, p = 1;
  do { k++; p *= Math.random(); } while(p > l && k < 8);
  return Math.max(0, k-1);
}
