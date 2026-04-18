/* Side menu — placeholder tabs to come later (quêtes, familier, guilde, etc.) */
const SideMenu = (()=> {
  let root;
  function ensure(){
    if (root) return;
    root = document.createElement("div");
    root.id = "side-menu";
    root.innerHTML = `
      <button class="menu-close" id="sm-close">×</button>
      <h4>PERSONNAGE</h4>
      <div class="menu-grid">
        <button class="menu-card" id="mc-spells"><div class="ic">📖</div><div class="nm">Sorts</div></button>
        <button class="menu-card" id="mc-stats"><div class="ic">⚔</div><div class="nm">Caractéristiques</div></button>
        <button class="menu-card" id="mc-bag"><div class="ic">🎒</div><div class="nm">Inventaire</div></button>
      </div>
      <h4>MONDE</h4>
      <div class="menu-grid">
        <button class="menu-card locked"><div class="ic">📜</div><div class="nm">Quêtes</div></button>
        <button class="menu-card locked"><div class="ic">🐾</div><div class="nm">Familier</div></button>
        <button class="menu-card locked"><div class="ic">🛡</div><div class="nm">Guilde</div></button>
        <button class="menu-card locked"><div class="ic">📚</div><div class="nm">Bestiaire</div></button>
        <button class="menu-card locked"><div class="ic">🏆</div><div class="nm">Hauts faits</div></button>
        <button class="menu-card locked"><div class="ic">🗺</div><div class="nm">Carte du monde</div></button>
        <button class="menu-card locked"><div class="ic">🛒</div><div class="nm">Hôtel des ventes</div></button>
        <button class="menu-card locked"><div class="ic">⚒</div><div class="nm">Métiers</div></button>
        <button class="menu-card locked"><div class="ic">💬</div><div class="nm">Social</div></button>
      </div>
      <h4>OPTIONS</h4>
      <div class="menu-grid">
        <button class="menu-card" id="mc-reset"><div class="ic">🔄</div><div class="nm">Recommencer</div></button>
      </div>
    `;
    document.getElementById("overlay-layer").appendChild(root);
    root.querySelector("#sm-close").addEventListener("click", close);
    root.querySelector("#mc-spells").addEventListener("click", ()=>{ close(); SpellBook.open(); });
    root.querySelector("#mc-stats").addEventListener("click", ()=>{ close(); Bus.emit("toast","Caractéristiques bientôt disponibles."); });
    root.querySelector("#mc-bag").addEventListener("click", ()=>{ close(); openBag(); });
    root.querySelector("#mc-reset").addEventListener("click", ()=>{
      Save.clear();
      location.reload();
    });
    root.querySelectorAll(".menu-card.locked").forEach(b=>{
      b.addEventListener("click",(e)=>{ Bus.emit("toast","Bientôt disponible."); });
    });
  }
  function open(){ ensure(); root.classList.add("open"); }
  function close(){ root?.classList.remove("open"); }
  function toggle(){ ensure(); root.classList.toggle("open"); }

  function openBag(){
    const list = G.player.inv.length === 0
      ? "<div style='padding:14px;color:var(--ink-dim);text-align:center'>Sac vide.</div>"
      : G.player.inv.map(it=>{
          const i = ItemAPI.get(it.id);
          return `<div class="reward-row">
            <div class="ic">${i?.icon||"❔"}</div>
            <div class="info"><div class="nm">${i?.name||it.id}</div><div class="ds">${i?.desc||""}</div></div>
            <div class="qty">×${it.qty}</div>
          </div>`;
        }).join("");
    const overlay = document.createElement("div");
    overlay.id = "drop-screen";
    overlay.innerHTML = `<div class="panel"><h3>SAC</h3>${list}<button class="btn primary" id="bag-close">Fermer</button></div>`;
    document.getElementById("overlay-layer").appendChild(overlay);
    overlay.querySelector("#bag-close").addEventListener("click", ()=>overlay.remove());
  }

  return { open, close, toggle };
})();
