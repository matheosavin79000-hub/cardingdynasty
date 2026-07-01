/* ======================================================================
   FOOTBALL DYNASTY — ui.js
   Rendu des écrans de l'application (une fois connecté à un profil),
   gestion des interactions, et animation d'ouverture de packs.
====================================================================== */

const RARITY_COLORS = {
  base:"#8fa1ad", rare:"#3fa9f5", epic:"#b967ff",
  legendary:"#ffcc4d", icon:"#ff5470", oneofone:"#ffffff"
};

const FIXTURE_LABELS = {
  league:"Championnat", cup:"Coupe nationale", europe:"Coupe d'Europe", special:"Match spécial"
};

function money(n){ return Math.round(n).toLocaleString("fr-FR") + " €"; }

const UI = {
  currentView: "home",
  _armSlot: null,
  _sellSelection: new Set(),
  _toastTimer: null,

  /* ---------------- Navigation ---------------- */
  bindNav(){
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.currentView = btn.dataset.view;
        this._armSlot = null;
        this._sellSelection.clear();
        this.render();
      });
    });
  },

  toast(msg, isError){
    const el = document.getElementById("toast");
    if(!el) return;
    el.textContent = msg;
    el.classList.toggle("error", !!isError);
    el.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  },

  /* ---------------- Rendu principal ---------------- */
  render(){
    if(!Game.profile) return;
    this.renderHeader();
    const container = document.getElementById("view-container");
    if(this.currentView === "squad"){ container.innerHTML = this.viewSquad(); this.bindSquad(); }
    else if(this.currentView === "packs"){ container.innerHTML = this.viewPacks(); this.bindPacks(); }
    else if(this.currentView === "market"){ container.innerHTML = this.viewMarket(); this.bindMarket(); }
    else if(this.currentView === "settings"){ container.innerHTML = this.viewSettings(); this.bindSettings(); }
    else { container.innerHTML = this.viewHome(); this.bindHome(); }
  },

  renderHeader(){
    const p = Game.profile;
    const club = clubOf(p.clubId);
    document.getElementById("hdr-manager").textContent = p.name;
    document.getElementById("hdr-club").textContent = club ? club.name : "—";
    document.getElementById("hdr-season").textContent = "Saison " + p.season;
    document.getElementById("hdr-week").textContent = "Semaine " + p.currentWeek + "/20";
    document.getElementById("hdr-money").textContent = money(p.money);
  },

  /* ================================================================
     ACCUEIL
  ================================================================ */
  viewHome(){
    const p = Game.profile;
    const fixture = Game.currentFixture();
    const rating = Game.teamRating();
    const ch = p.challenge;
    const challengeDone = ch ? Game.evaluateChallenge() : false;

    let fixtureBlock;
    if(fixture){
      const opp = clubOf(fixture.opponentId);
      fixtureBlock = `
        <div class="panel fixture-card">
          <div class="fixture-info">
            <span class="fixture-type">${FIXTURE_LABELS[fixture.type] || fixture.type}</span>
            <h3>vs ${opp ? opp.name : "?"}</h3>
            <p>Semaine ${fixture.week} / 20</p>
            <div class="rating-row">
              <div class="rating-box"><div class="num">${rating}</div><div class="lbl">Votre équipe</div></div>
              <div class="rating-box"><div class="num">${CLUB_STRENGTH[fixture.opponentId] ?? "?"}</div><div class="lbl">Adversaire</div></div>
            </div>
          </div>
          <button class="btn btn-primary" style="width:auto" data-action="play-match">Jouer le match ▶</button>
        </div>`;
    } else {
      fixtureBlock = `
        <div class="panel season-banner">
          <h3>🏆 Fin de saison ${p.season} !</h3>
          <p>${p.stats.wins}V · ${p.stats.draws}N · ${p.stats.losses}D</p>
          <button class="btn btn-gold" style="width:auto;margin-top:10px" data-action="new-season">Commencer la saison ${p.season + 1}</button>
        </div>`;
    }

    const challengeBlock = ch ? `
      <div class="panel challenge-card">
        <div>
          <h4>🎯 ${ch.title}</h4>
          <p>${ch.desc}</p>
          <div class="reward-tag">Récompense : pack ${ch.reward.pack}</div>
        </div>
        <button class="btn ${challengeDone ? "btn-primary" : "btn-outline"}" style="width:auto" data-action="claim-challenge" ${challengeDone ? "" : "disabled"}>
          ${challengeDone ? "Réclamer 🎁" : "Non rempli"}
        </button>
      </div>` : "";

    return `
      <div class="section-title">Prochain match</div>
      ${fixtureBlock}
      <div class="section-title">Défi de la semaine</div>
      ${challengeBlock}
      <div class="section-title">Statistiques</div>
      <div class="panel stats-grid">
        <div><div class="num">${p.stats.wins}</div><div class="lbl">Victoires</div></div>
        <div><div class="num">${p.stats.draws}</div><div class="lbl">Nuls</div></div>
        <div><div class="num">${p.stats.losses}</div><div class="lbl">Défaites</div></div>
      </div>
    `;
  },

  bindHome(){
    const playBtn = document.querySelector('[data-action="play-match"]');
    if(playBtn) playBtn.addEventListener("click", () => this.playMatch());

    const seasonBtn = document.querySelector('[data-action="new-season"]');
    if(seasonBtn) seasonBtn.addEventListener("click", () => {
      Game.startNewSeason();
      this.toast("Nouvelle saison " + Game.profile.season + " lancée !");
      this.render();
    });

    const claimBtn = document.querySelector('[data-action="claim-challenge"]');
    if(claimBtn) claimBtn.addEventListener("click", () => {
      const cards = Game.claimChallenge();
      if(!cards){ this.toast("Le défi n'est pas encore rempli.", true); return; }
      this.renderHeader();
      this.openRevealModal(cards, () => this.render());
    });
  },

  playMatch(){
    const res = Game.simulateNextMatch();
    if(!res) return;
    const { fixture, bonusPack } = res;
    const labelResult = fixture.result === "win" ? "Victoire" : fixture.result === "draw" ? "Match nul" : "Défaite";
    this.toast(`${labelResult} ${fixture.scoreFor}-${fixture.scoreAgainst} (+${money(fixture.reward)})`, fixture.result === "loss");

    if(bonusPack){
      const cards = Packs.grantPack(bonusPack);
      this.renderHeader();
      this.openRevealModal(cards, () => this.render());
    } else {
      this.render();
    }
  },

  /* ================================================================
     EFFECTIF
  ================================================================ */
  viewSquad(){
    const p = Game.profile;
    const startersSet = new Set(Object.values(p.squad.starters).filter(Boolean));
    const armedPos = this._armSlot ? FORMATION_SLOTS.find(s => s.id === this._armSlot)?.pos : null;

    const slotHTML = (slot) => {
      const uid = p.squad.starters[slot.id];
      const card = uid ? Game.ownedCard(uid) : null;
      const armed = this._armSlot === slot.id;
      if(card){
        return this.cardMiniHTML(card, { slotId: slot.id, action: "remove-slot" });
      }
      return `<div class="card-mini empty ${armed ? "selected" : ""}" data-slot="${slot.id}" data-action="arm-slot">＋<div style="font-size:10px;position:absolute;bottom:6px;left:0;right:0;">${slot.pos}</div></div>`;
    };

    const rows = ["GB","DEF","MIL","ATT"].map(pos => {
      const slots = FORMATION_SLOTS.filter(s => s.pos === pos);
      const cls = pos === "GB" ? "gb" : pos === "DEF" ? "def" : pos === "MIL" ? "mil" : "att";
      return `<div class="pitch-row ${cls}">${slots.map(slotHTML).join("")}</div>`;
    }).join("");

    const bench = p.squad.bench.map(uid => Game.ownedCard(uid)).filter(Boolean);
    const benchHTML = bench.length
      ? bench.map(c => this.cardMiniHTML(c, {
          selectable: !!(armedPos && c.pos === armedPos),
          action: (armedPos && c.pos === armedPos) ? "assign-slot" : null,
          uid: c.uid
        })).join("")
      : `<div class="empty-state">Banc vide.</div>`;

    const rest = p.cards.filter(c => !startersSet.has(c.uid) && !p.squad.bench.includes(c.uid))
      .sort((a,b) => effectiveOvr(b) - effectiveOvr(a));
    const restHTML = rest.length
      ? rest.map(c => this.cardMiniHTML(c, {
          selectable: !!(armedPos && c.pos === armedPos),
          action: (armedPos && c.pos === armedPos) ? "assign-slot" : null,
          uid: c.uid
        })).join("")
      : `<div class="empty-state">Aucune autre carte.</div>`;

    return `
      <div class="section-title">Composition (note d'équipe : ${Game.teamRating()})</div>
      <div class="pitch">${rows}</div>
      ${this._armSlot ? `<p style="text-align:center;margin-top:8px;">Sélectionnez un joueur ${armedPos ? "(" + armedPos + ")" : ""} ci-dessous, ou <a href="#" data-action="cancel-arm" style="color:var(--accent)">annuler</a>.</p>` : ""}
      <div class="section-title">Banc (${bench.length}/${BENCH_SIZE})</div>
      <div class="bench-row">${benchHTML}</div>
      <div class="section-title">Reste de la collection (${rest.length})</div>
      <div class="collection-grid">${restHTML}</div>
    `;
  },

  bindSquad(){
    document.querySelectorAll('[data-action="arm-slot"]').forEach(el => {
      el.addEventListener("click", () => {
        this._armSlot = (this._armSlot === el.dataset.slot) ? null : el.dataset.slot;
        this.render();
      });
    });
    const cancel = document.querySelector('[data-action="cancel-arm"]');
    if(cancel) cancel.addEventListener("click", (e) => { e.preventDefault(); this._armSlot = null; this.render(); });

    document.querySelectorAll('[data-action="remove-slot"]').forEach(el => {
      el.addEventListener("click", () => {
        Game.removeStarter(el.dataset.slot);
        Game.save();
        this.render();
      });
    });
    document.querySelectorAll('[data-action="assign-slot"]').forEach(el => {
      el.addEventListener("click", () => {
        if(!this._armSlot) return;
        Game.setStarter(this._armSlot, el.dataset.uid);
        Game.save();
        this._armSlot = null;
        this.render();
      });
    });
    document.querySelectorAll(".card-mini[data-uid]:not([data-action])").forEach(el => {
      el.addEventListener("click", () => this.toast("Sélectionnez d'abord un emplacement vide sur le terrain."));
    });
  },

  /* ================================================================
     PACKS
  ================================================================ */
  viewPacks(){
    const cards = PACKS.map(pack => `
      <div class="pack-card" style="background:linear-gradient(160deg, ${pack.colorA}22, ${pack.colorB}33);">
        <div class="icon">${pack.icon}</div>
        <h4>${pack.name}</h4>
        <p class="desc">${pack.desc}</p>
        <div class="cost">${pack.cost > 0 ? money(pack.cost) : "Gratuit"}</div>
        <button class="btn btn-primary" data-action="buy-pack" data-pack="${pack.id}">Ouvrir (${pack.cardCount} cartes)</button>
      </div>
    `).join("");
    return `<div class="section-title">Packs disponibles</div><div class="packs-grid">${cards}</div>`;
  },

  bindPacks(){
    document.querySelectorAll('[data-action="buy-pack"]').forEach(btn => {
      btn.addEventListener("click", () => {
        const res = Packs.buyAndOpen(btn.dataset.pack);
        if(!res.ok){ this.toast(res.msg, true); return; }
        this.renderHeader();
        this.openRevealModal(res.cards, () => this.render());
      });
    });
  },

  /* ================================================================
     MARCHÉ
  ================================================================ */
  viewMarket(){
    const p = Game.profile;
    const listings = p.market.map(lot => `
      <div class="market-item">
        ${this.cardMiniHTML(lot.card, {})}
        <div class="price">${money(lot.price)}</div>
        <button class="btn btn-primary small" data-action="buy-listing" data-lot="${lot.id}">Acheter</button>
      </div>
    `).join("");

    const startersSet = new Set(Object.values(p.squad.starters).filter(Boolean));
    const sellable = p.cards.filter(c => !startersSet.has(c.uid)).sort((a,b) => b.value - a.value);
    const sellHTML = sellable.length
      ? sellable.map(c => this.cardMiniHTML(c, {
          selectable:true, selected: this._sellSelection.has(c.uid), action:"toggle-sell", uid:c.uid
        })).join("")
      : `<div class="empty-state">Rien à vendre pour l'instant.</div>`;

    let total = 0;
    this._sellSelection.forEach(uid => {
      const c = Game.ownedCard(uid);
      if(c) total += Math.round(c.value * 0.65);
    });

    return `
      <div class="flex-between section-title" style="margin-top:0;">
        <span>Offres du marché</span>
        <button class="btn btn-outline small" data-action="refresh-market">Rafraîchir 🔄</button>
      </div>
      <div class="market-grid">${listings}</div>
      <div class="section-title">Vendre des cartes (65% de la valeur)</div>
      <div class="collection-grid">${sellHTML}</div>
      ${this._sellSelection.size > 0 ? `
        <div class="sell-bar">
          <span>${this._sellSelection.size} carte(s) sélectionnée(s) — <strong style="color:var(--gold)">${money(total)}</strong></span>
          <button class="btn btn-danger" style="width:auto" data-action="confirm-sell">Vendre</button>
        </div>` : ""}
    `;
  },

  bindMarket(){
    const refresh = document.querySelector('[data-action="refresh-market"]');
    if(refresh) refresh.addEventListener("click", () => { Game.refreshMarket(); this.toast("Marché actualisé."); this.render(); });

    document.querySelectorAll('[data-action="buy-listing"]').forEach(btn => {
      btn.addEventListener("click", () => {
        const res = Game.buyListing(btn.dataset.lot);
        if(!res.ok){ this.toast(res.msg, true); return; }
        this.toast("Carte achetée !");
        this.render();
      });
    });

    document.querySelectorAll('[data-action="toggle-sell"]').forEach(el => {
      el.addEventListener("click", () => {
        const uid = el.dataset.uid;
        if(this._sellSelection.has(uid)) this._sellSelection.delete(uid);
        else this._sellSelection.add(uid);
        this.render();
      });
    });

    const confirmSell = document.querySelector('[data-action="confirm-sell"]');
    if(confirmSell) confirmSell.addEventListener("click", () => {
      const res = Game.sellCards(Array.from(this._sellSelection));
      this._sellSelection.clear();
      this.toast(`Vente réalisée : +${money(res.total)}`);
      this.render();
    });
  },

  /* ================================================================
     RÉGLAGES
  ================================================================ */
  viewSettings(){
    const p = Game.profile;
    const cloud = p.cloud || { apiKey:"", binId:"" };
    return `
      <div class="section-title">Sauvegarde cloud (JSONBin.io — optionnel)</div>
      <div class="panel">
        <div class="settings-row">
          <label>Clé API JSONBin.io</label>
          <input type="text" id="set-apikey" value="${cloud.apiKey || ""}" placeholder="Clé API">
        </div>
        <div class="settings-row">
          <label>Bin ID</label>
          <input type="text" id="set-binid" value="${cloud.binId || ""}" placeholder="Bin ID (laisser vide pour en créer un)">
        </div>
        <div class="gap-8">
          <button class="btn btn-outline small" data-action="cloud-create">Créer un bin</button>
          <button class="btn btn-primary small" data-action="cloud-push">Sauvegarder ↑</button>
          <button class="btn btn-outline small" data-action="cloud-pull">Charger ↓</button>
        </div>
      </div>
      <div class="section-title">Profil</div>
      <div class="panel">
        <p>Manager : <strong style="color:var(--text)">${p.name}</strong></p>
        <p>Packs ouverts : <strong style="color:var(--text)">${p.stats.packsOpened}</strong></p>
        <button class="btn btn-outline wide" data-action="switch-profile" style="margin-top:10px;">Changer de profil</button>
      </div>
    `;
  },

  bindSettings(){
    const save = () => {
      Game.profile.cloud = {
        apiKey: document.getElementById("set-apikey").value.trim(),
        binId: document.getElementById("set-binid").value.trim()
      };
      Game.save();
    };

    document.getElementById("set-apikey").addEventListener("change", save);
    document.getElementById("set-binid").addEventListener("change", save);

    document.querySelector('[data-action="cloud-create"]').addEventListener("click", async () => {
      save();
      try{
        const id = await Storage.cloudCreateBin(Game.profile.cloud.apiKey, Game.profile);
        Game.profile.cloud.binId = id;
        Game.save();
        this.toast("Bin créé : " + id);
        this.render();
      }catch(e){ this.toast(e.message, true); }
    });

    document.querySelector('[data-action="cloud-push"]').addEventListener("click", async () => {
      save();
      try{
        await Storage.cloudPush(Game.profile);
        this.toast("Sauvegarde cloud effectuée.");
      }catch(e){ this.toast(e.message, true); }
    });

    document.querySelector('[data-action="cloud-pull"]').addEventListener("click", async () => {
      save();
      try{
        const record = await Storage.cloudPull(Game.profile.cloud.apiKey, Game.profile.cloud.binId);
        record.cloud = Game.profile.cloud;
        Game.profile = record;
        Game.save();
        this.toast("Profil chargé depuis le cloud.");
        this.render();
      }catch(e){ this.toast(e.message, true); }
    });

    document.querySelector('[data-action="switch-profile"]').addEventListener("click", () => App.goToProfiles());
  },

  /* ================================================================
     CARTE MINIATURE (réutilisée partout)
  ================================================================ */
  cardMiniHTML(card, opts){
    opts = opts || {};
    const rc = "rarity-" + card.rarity;
    const form = card.form > 0 ? `<span class="form-badge form-up">▲${card.form}</span>`
      : card.form < 0 ? `<span class="form-badge form-down">▼${Math.abs(card.form)}</span>` : "";
    const tagAuto = card.auto ? `<span class="tag" style="background:${RARITY_COLORS[card.rarity]}33;color:${RARITY_COLORS[card.rarity]}">${autoLabel(card.auto)}</span>` : "";
    const classes = ["card-mini", rc];
    if(opts.selectable) classes.push("selectable");
    if(opts.selected) classes.push("selected");
    const dataAttrs = [
      opts.action ? `data-action="${opts.action}"` : "",
      opts.slotId ? `data-slot="${opts.slotId}"` : "",
      opts.uid || card.uid ? `data-uid="${opts.uid || card.uid}"` : "",
    ].join(" ");
    return `
      <div class="${classes.join(" ")}" ${dataAttrs} title="${card.name} — ${rarityLabel(card.rarity)}">
        ${form}
        <div class="ovr">${effectiveOvr(card)}</div>
        <div class="pos">${card.pos} · ${variantLabel(card.variant)}</div>
        <div class="name">${card.name}</div>
        ${tagAuto}
      </div>`;
  },

  /* ================================================================
     MODALES
  ================================================================ */
  showModal(innerHTML){
    this.closeModal();
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.id = "active-modal";
    overlay.innerHTML = `<div class="modal-box">${innerHTML}</div>`;
    document.body.appendChild(overlay);
    return overlay;
  },
  closeModal(){
    const existing = document.getElementById("active-modal");
    if(existing) existing.remove();
  },

  /** Enchaîne la révélation animée d'une liste de cartes obtenues (pack, défi, bonus). */
  openRevealModal(cards, onDone){
    let idx = 0;

    const renderStep = () => {
      const card = cards[idx];
      const color = RARITY_COLORS[card.rarity];
      const glow = card.rarity === "oneofone" ? "glow-oneofone" : "";
      const overlay = this.showModal(`
        <div class="reveal-stage">
          <div class="reveal-counter">Carte ${idx + 1} / ${cards.length}</div>
          <div class="flip-card ${glow}" id="reveal-flip">
            <div class="flip-inner">
              <div class="flip-face flip-front">🎴</div>
              <div class="flip-face flip-back rarity-${card.rarity}">
                <div class="rarity-chip" style="background:${color}33;color:${color};">${rarityLabel(card.rarity)}</div>
                <div class="ovr-big">${card.ovr}</div>
                <div class="pos-big">${card.pos}</div>
                <div class="name-big">${card.name}</div>
                <div class="club-big">${card.clubName}</div>
                <div class="gap-8" style="justify-content:center;">
                  <span class="tag" style="background:${color}22;color:${color};padding:3px 8px;border-radius:20px;font-size:11px;">${variantLabel(card.variant)}</span>
                  ${card.auto ? `<span class="tag" style="background:${color}22;color:${color};padding:3px 8px;border-radius:20px;font-size:11px;">${autoLabel(card.auto)}</span>` : ""}
                </div>
              </div>
            </div>
          </div>
          <button class="btn btn-primary" style="width:auto;min-width:160px;" id="reveal-next">
            ${idx < cards.length - 1 ? "Carte suivante ▶" : "Terminer ✔"}
          </button>
        </div>
      `);

      const flip = overlay.querySelector("#reveal-flip");
      setTimeout(() => flip.classList.add("flipped"), 250);

      overlay.querySelector("#reveal-next").addEventListener("click", () => {
        idx++;
        if(idx < cards.length){ renderStep(); }
        else{ this.closeModal(); if(onDone) onDone(); }
      });
    };

    renderStep();
  }
};
