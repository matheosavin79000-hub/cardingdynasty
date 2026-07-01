/* ======================================================================
   FOOTBALL DYNASTY — packs.js
   Achat et ouverture des packs. La partie animation/reveal visuelle
   est gérée dans ui.js, ce fichier ne gère que la logique de jeu.
====================================================================== */

const Packs = {
  getPackPool(){
    const filler = generateFillerPlayers(25);
    return PLAYERS.concat(filler);
  },

  generateCards(packId){
    const pack = PACKS.find(p => p.id === packId);
    if(!pack) throw new Error("Pack inconnu: " + packId);
    const pool = this.getPackPool();
    const cards = [];
    for(let i=0;i<pack.cardCount;i++){
      cards.push(generateCardForPack(pack, pool));
    }
    return cards;
  },

  /** Ajoute directement des cartes au profil sans débiter d'argent (récompenses) */
  grantPack(packId){
    const cards = this.generateCards(packId);
    Game.profile.cards.push(...cards);
    Game.profile.stats.packsOpened++;
    Game.save();
    return cards;
  },

  /** Achète puis ouvre un pack (débite l'argent si besoin) */
  buyAndOpen(packId){
    const pack = PACKS.find(p => p.id === packId);
    if(!pack) return { ok:false, msg:"Pack inconnu." };
    if(pack.cost > 0 && Game.profile.money < pack.cost){
      return { ok:false, msg:"Fonds insuffisants pour ce pack." };
    }
    Game.profile.money -= pack.cost;
    const cards = this.grantPack(packId);
    return { ok:true, cards, pack };
  }
};
