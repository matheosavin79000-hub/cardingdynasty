/* ======================================================================
   FOOTBALL DYNASTY — main.js
   Orchestration des écrans : mot de passe -> profils -> choix du club -> jeu
====================================================================== */

const App = {
  pendingProfileName: null,

  init(){
    this.bindLock();
    this.bindProfilesScreen();
    if(Storage.isUnlocked()){
      this.showScreen("screen-profiles");
      this.renderProfilesList();
    } else {
      this.showScreen("screen-lock");
    }
  },

  showScreen(id){
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    const el = document.getElementById(id);
    el.classList.add("active");
    if(id === "screen-app") el.classList.add("app-shell","active");
  },

  /* ---------------- Écran mot de passe ---------------- */
  bindLock(){
    const submit = document.getElementById("lock-submit");
    const input = document.getElementById("lock-input");
    const err = document.getElementById("lock-error");
    const tryUnlock = () => {
      if(Storage.tryUnlock(input.value)){
        err.textContent = "";
        this.showScreen("screen-profiles");
        this.renderProfilesList();
      } else {
        err.textContent = "Mot de passe incorrect.";
        input.value = "";
        input.focus();
      }
    };
    submit.addEventListener("click", tryUnlock);
    input.addEventListener("keydown", e => { if(e.key === "Enter") tryUnlock(); });
  },

  /* ---------------- Écran profils ---------------- */
  bindProfilesScreen(){
    document.getElementById("create-profile-btn").addEventListener("click", () => {
      const input = document.getElementById("new-profile-name");
      const name = input.value.trim();
      if(!name){ UI.toast("Entrez un nom de manager.", true); return; }
      if(Storage.profileExists(name)){ UI.toast("Ce nom de profil existe déjà.", true); return; }
      this.pendingProfileName = name;
      input.value = "";
      this.showClubSelection(name);
    });
  },

  renderProfilesList(){
    const profiles = Storage.listProfiles();
    const list = document.getElementById("profiles-list");
    if(profiles.length === 0){
      list.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;">Aucun profil pour le moment. Créez-en un ci-dessous.</p>`;
      return;
    }
    list.innerHTML = profiles.map(p => {
      const club = clubOf(p.clubId);
      return `
        <div class="profile-card" data-profile="${p.name}">
          <button class="profile-delete" data-delete-profile="${p.name}" title="Supprimer">✕</button>
          <div class="crest">⚽</div>
          <h3>${p.name}</h3>
          <p>${club ? club.name : "?"} · Saison ${p.season}</p>
          <div class="profile-actions">
            <button class="btn btn-primary small" data-load-profile="${p.name}">Jouer</button>
          </div>
        </div>`;
    }).join("");

    list.querySelectorAll("[data-load-profile]").forEach(btn => {
      btn.addEventListener("click", () => this.enterApp(btn.dataset.loadProfile));
    });
    list.querySelectorAll("[data-delete-profile]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if(confirm(`Supprimer le profil "${btn.dataset.deleteProfile}" ?`)){
          Storage.deleteProfile(btn.dataset.deleteProfile);
          this.renderProfilesList();
        }
      });
    });
  },

  goToProfiles(){
    this.showScreen("screen-profiles");
    this.renderProfilesList();
  },

  /* ---------------- Écran choix du club ---------------- */
  showClubSelection(name){
    document.getElementById("club-manager-name").textContent = name;
    const grid = document.getElementById("club-grid");
    grid.innerHTML = CLUBS.map(c => `
      <div class="club-card" data-club="${c.id}" style="border-color:${c.color}55;">
        <div class="club-crest" style="background:${c.color};">${c.name.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>
        <h4>${c.name}</h4>
        <span>${c.nation}</span>
      </div>
    `).join("");
    grid.querySelectorAll("[data-club]").forEach(el => {
      el.addEventListener("click", () => {
        Game.createProfile(this.pendingProfileName, el.dataset.club);
        this.enterApp(this.pendingProfileName);
      });
    });
    this.showScreen("screen-club");
  },

  /* ---------------- Lancement du jeu ---------------- */
  enterApp(profileName){
    Game.load(profileName);
    if(!Game.profile){ UI.toast("Profil introuvable.", true); this.goToProfiles(); return; }
    document.getElementById("screen-app").classList.add("app-shell");
    this.showScreen("screen-app");
    UI.currentView = "home";
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelector('.nav-btn[data-view="home"]').classList.add("active");
    UI.render();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  UI.bindNav();
  App.init();
});
