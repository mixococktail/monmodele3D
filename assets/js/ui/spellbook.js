/* Spellbook — full progression preview, lvl 1 → 200 */
const SpellBook = (()=> {
  let root;
  function ensure(){
    if (root) return;
    root = document.createElement("div");
    root.id = "spellbook";
    root.innerHTML = `
      <header>
        <h3>GRIMOIRE — PROGRESSION DES SORTS</h3>
        <button class="btn ghost" id="sb-close">Fermer</button>
      </header>
      <div class="scroll" id="sb-list"></div>
    `;
    document.getElementById("overlay-layer").appendChild(root);
    root.querySelector("#sb-close").addEventListener("click", close);
  }
  function open(){
    ensure();
    render();
    root.classList.add("open");
  }
  function close(){ root?.classList.remove("open"); }

  function render(){
    const cls = ClassAPI.byId(G.player.classId);
    const list = root.querySelector("#sb-list");
    const lvl = G.player.level;
    list.innerHTML = cls.spells.map(s=>{
      const unlocked = !s.placeholder && s.lvl <= lvl;
      const stats = s.placeholder ? `<span>Sort de niveau ${s.lvl}</span>` :
        `<span>${typeof s.cost==="number"?`${s.cost} Souffle`:s.cost}</span>` +
        `<span>Portée ${Array.isArray(s.range) ? s.range.join("–") : s.range||"?"}</span>` +
        (s.dmg ? `<span>${s.dmg[0]}–${s.dmg[1]} dég.</span>` : "") +
        (s.tags ? s.tags.map(tg=>`<span>${tg}</span>`).join("") : "");
      return `
        <div class="row ${unlocked?"unlocked":"locked"}">
          <div class="ic">${s.icon}</div>
          <div class="info">
            <div class="nm"><span>${s.name}</span><span class="lvtag">Niv. ${s.lvl}</span></div>
            <div class="ds">${s.desc}</div>
            <div class="stats">${stats}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  return { open, close };
})();
