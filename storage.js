/* ======================================================================
   FOOTBALL DYNASTY — storage.js
   Multi-profils via localStorage + synchronisation optionnelle JSONBin.io
====================================================================== */

const STORAGE_KEY = "footballDynasty_profiles_v1";
const AUTH_KEY = "footballDynasty_auth";
const APP_PASSWORD = "jaimelefoot";

const Storage = {

  /* ---------- Authentification simple ---------- */
  isUnlocked(){
    return sessionStorage.getItem(AUTH_KEY) === "1";
  },
  tryUnlock(pwd){
    if(pwd === APP_PASSWORD){
      sessionStorage.setItem(AUTH_KEY, "1");
      return true;
    }
    return false;
  },

  /* ---------- Profils (localStorage) ---------- */
  _readAll(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    }catch(e){
      console.error("Erreur lecture profils", e);
      return {};
    }
  },
  _writeAll(all){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },
  listProfiles(){
    const all = this._readAll();
    return Object.keys(all).map(name => all[name]);
  },
  getProfile(name){
    const all = this._readAll();
    return all[name] || null;
  },
  saveProfile(profile){
    const all = this._readAll();
    all[profile.name] = profile;
    this._writeAll(all);
  },
  deleteProfile(name){
    const all = this._readAll();
    delete all[name];
    this._writeAll(all);
  },
  profileExists(name){
    const all = this._readAll();
    return !!all[name];
  },

  /* ---------- JSONBin.io (cloud, optionnel) ----------
     Chaque profil peut stocker sa propre config cloud :
     profile.cloud = { apiKey, binId }
     La sauvegarde cloud est manuelle (boutons dans Réglages)
     pour ne jamais bloquer le jeu si l'utilisateur n'a pas de clé.
  -------------------------------------------------------- */
  async cloudPush(profile){
    const cfg = profile.cloud;
    if(!cfg || !cfg.apiKey || !cfg.binId){
      throw new Error("Configuration JSONBin.io manquante (clé API et Bin ID requis).");
    }
    const res = await fetch(`https://api.jsonbin.io/v3/b/${cfg.binId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": cfg.apiKey
      },
      body: JSON.stringify(profile)
    });
    if(!res.ok) throw new Error("Échec de la sauvegarde cloud (" + res.status + ")");
    return await res.json();
  },

  async cloudPull(apiKey, binId){
    if(!apiKey || !binId) throw new Error("Clé API et Bin ID requis.");
    const res = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      method: "GET",
      headers: { "X-Master-Key": apiKey }
    });
    if(!res.ok) throw new Error("Échec du chargement cloud (" + res.status + ")");
    const data = await res.json();
    return data.record;
  },

  async cloudCreateBin(apiKey, profile){
    if(!apiKey) throw new Error("Clé API requise.");
    const res = await fetch("https://api.jsonbin.io/v3/b", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": apiKey,
        "X-Bin-Name": "football-dynasty-" + profile.name
      },
      body: JSON.stringify(profile)
    });
    if(!res.ok) throw new Error("Échec de la création du bin (" + res.status + ")");
    const data = await res.json();
    return data.metadata.id;
  }
};
