/* Drop screen — shown after victory */
const DropScreen = (()=> {
  function show({ xp, kamas, drops, onClose }){
    const root = document.createElement("div");
    root.id = "drop-screen";
    const dropsHTML = drops.length === 0
      ? `<div style="text-align:center;color:var(--ink-dim);padding:8px">Aucun butin cette fois.</div>`
      : drops.map(d=>{
          const it = ItemAPI.get(d.id);
          return `
            <div class="reward-row">
              <div class="ic">${it?.icon||"❔"}</div>
              <div class="info">
                <div class="nm">${it?.name||d.id}</div>
                <div class="ds">${it?.desc||""}</div>
              </div>
              <div class="qty">×${d.qty}</div>
            </div>`;
        }).join("");
    root.innerHTML = `
      <div class="panel">
        <h3>FIN DU COMBAT</h3>
        <div class="xp-row"><span>Expérience</span><span>+${xp} XP</span></div>
        <div class="xp-row"><span>Kamas</span><span>+${kamas}</span></div>
        ${dropsHTML}
        <button class="btn primary" id="dr-close">Récupérer</button>
      </div>
    `;
    document.getElementById("overlay-layer").appendChild(root);
    root.querySelector("#dr-close").addEventListener("click", ()=>{
      root.remove();
      onClose && onClose();
    });
  }
  return { show };
})();
