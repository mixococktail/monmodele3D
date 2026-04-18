/* HUD — top bars (HP/XP/Level/Kamas) + bottom action bar (exploration). */
const HUD = (()=> {
  let host;
  function mount(){
    host = document.getElementById("ui-layer");
    redraw();
    Bus.on("hud", redraw);
    Bus.on("toast", showToast);
  }

  function redraw(){
    if (!host || !G.player || G.scene === "classSelect") {
      const ex = host?.querySelector(".hud-top, .action-bar");
      if (ex) ex.remove();
      return;
    }
    let top = host.querySelector(".hud-top");
    if (!top){
      top = document.createElement("div");
      top.className = "hud-top";
      host.appendChild(top);
    }
    const p = G.player;
    const cls = ClassAPI.byId(p.classId);
    const xpPct = Math.min(100, Math.round(p.xp/p.xpNext*100));
    const hpPct = Math.max(0, Math.round(p.hp/p.maxHp*100));
    top.innerHTML = `
      <div class="hud-stats">
        <div class="hud-name">${p.name} <span class="lvl-badge">Lv.${p.level}</span></div>
        <div class="bar hp"><div class="fill" style="width:${hpPct}%"></div><div class="lbl">${p.hp}/${p.maxHp}</div></div>
        <div class="bar xp"><div class="fill" style="width:${xpPct}%"></div></div>
      </div>
      <div class="hud-right">
        <span class="coin"><i class="ic"></i> ${p.kamas}</span>
        <button class="menu-btn" id="btn-menu" aria-label="Menu">≡</button>
      </div>
    `;
    top.querySelector("#btn-menu").addEventListener("click", ()=>SideMenu.toggle());

    // Bottom action bar (exploration only)
    let bar = host.querySelector(".action-bar");
    if (G.scene === "exploration"){
      if (!bar){
        bar = document.createElement("div");
        bar.className = "action-bar";
        host.appendChild(bar);
      }
      bar.innerHTML = `
        <div class="quick">
          <button class="qb" id="qb-spells" title="Sorts">📖</button>
          <button class="qb" id="qb-bag" title="Sac">🎒<span class="badge">${G.player.inv.length||0}</span></button>
          <button class="qb" id="qb-stats" title="Caractéristiques">⚔</button>
        </div>
        <div class="quick">
          <button class="qb" id="qb-attack" title="Provoquer un combat">🗡</button>
        </div>
      `;
      bar.querySelector("#qb-spells").addEventListener("click", ()=>SpellBook.open());
      bar.querySelector("#qb-bag").addEventListener("click", ()=>Bus.emit("toast","Sac vide pour l'instant."));
      bar.querySelector("#qb-stats").addEventListener("click", ()=>Bus.emit("toast","Caractéristiques bientôt disponibles."));
      bar.querySelector("#qb-attack").addEventListener("click", ()=>{
        // search nearest "m" cell on map and start fight
        const map = MapAPI.get(G.map);
        const cells = MapAPI.monsterCellsOf(map);
        if (cells.length === 0){ Bus.emit("toast","Aucun monstre visible ici."); return; }
        Combat.start(cells[0]);
      });
    } else if (bar){
      bar.remove();
    }
  }

  function showToast(msg){
    const root = document.getElementById("toast");
    root.innerHTML = `<div class="t">${msg}</div>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=>root.innerHTML="", 2200);
  }

  return { mount, redraw };
})();
