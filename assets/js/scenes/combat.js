/* ===========================================================
   Combat — turn-based on the existing map grid.
   Resource model (original):
     - SOUFFLE  (PA-equivalent) — pool used by spells, regenerates each turn
     - PAS      (MP-equivalent) — pool for movement, regenerates each turn
   Differs from Dofus: spells have HOLD-COSTS shown at top-right of slot,
   each character also has a class-specific resource shown as orbs.
   =========================================================== */

const Combat = (()=> {
  let raf, mapRef, monsterCell;
  let state = null;
  let selectedSpell = null;
  let hoveredCell = null;

  /* state shape:
     {
       map, turn:"player"|"foe",
       player:{...G.player ref + souffle/pas current},
       foe:{ ...monster instance },
       turnCount:0,
       order:[player,foe],
     }
  */

  function start(monsterPos){
    G.scene = "combat";
    mapRef = MapAPI.get(G.map);
    monsterCell = monsterPos;
    selectedSpell = null;
    hoveredCell = null;

    const m = MONSTERS.sanglevet;
    const foe = {
      kind:"foe",
      def: m,
      x: monsterPos.x, y: monsterPos.y,
      hp: m.stats.hp, maxHp: m.stats.hp,
      souffle: m.stats.souffle, maxSouffle: m.stats.souffle,
      pas: m.stats.pas, maxPas: m.stats.pas,
      effects:{},
    };
    const pl = {
      kind:"player",
      x: G.pos.x, y: G.pos.y,
      hp: G.player.hp, maxHp: G.player.maxHp,
      souffle: G.player.maxSouffle, maxSouffle: G.player.maxSouffle,
      pas: G.player.maxPas, maxPas: G.player.maxPas,
      effects:{},
    };
    state = {
      map: mapRef, turn:"player", turnCount:1,
      player: pl, foe,
    };

    HUD.redraw();
    drawCombatHUD();
    cancelAnimationFrame(raf);
    loop();
  }

  /* Distance (Manhattan for grid) */
  function dist(a,b){ return Math.abs(a.x-b.x) + Math.abs(a.y-b.y); }

  /* Walkable in combat = not wall, not water, not occupied */
  function combatWalkable(x,y){
    if (!MapAPI.isWalkable(state.map, x, y)) return false;
    if (state.foe.x===x && state.foe.y===y) return false;
    if (state.player.x===x && state.player.y===y) return false;
    return true;
  }

  /* BFS that respects pas budget */
  function reachable(from, budget){
    const W = state.map.size.w, H = state.map.size.h;
    const dist = Array.from({length:H}, ()=>Array(W).fill(-1));
    dist[from.y][from.x] = 0;
    const q = [{...from,d:0}];
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    while (q.length){
      const c = q.shift();
      if (c.d >= budget) continue;
      for (const [dx,dy] of dirs){
        const nx = c.x+dx, ny = c.y+dy;
        if (nx<0||ny<0||nx>=W||ny>=H) continue;
        if (dist[ny][nx] !== -1) continue;
        if (!combatWalkable(nx,ny)) continue;
        dist[ny][nx] = c.d+1;
        q.push({x:nx,y:ny,d:c.d+1});
      }
    }
    return dist; // -1 = unreachable
  }

  /* In-range cells for selected spell (line-of-sight ignored for v1) */
  function spellRangeCells(caster, spell){
    if (!spell) return [];
    const r = Array.isArray(spell.range) ? spell.range : [1,1];
    const cells = [];
    const W = state.map.size.w, H = state.map.size.h;
    for (let y=0;y<H;y++) for (let x=0;x<W;x++){
      if (MapAPI.cellAt(state.map,x,y)==="#") continue;
      const d = Math.abs(x-caster.x)+Math.abs(y-caster.y);
      if (d>=r[0] && d<=r[1]) cells.push({x,y});
    }
    return cells;
  }

  function pathTo(from, to){
    const W = state.map.size.w, H = state.map.size.h;
    const visited = Array.from({length:H}, ()=>Array(W).fill(false));
    const prev = Array.from({length:H}, ()=>Array(W).fill(null));
    const q = [from];
    visited[from.y][from.x] = true;
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    while (q.length){
      const c = q.shift();
      if (c.x === to.x && c.y === to.y){
        const path = [];
        let cur = to;
        while (cur && !(cur.x===from.x && cur.y===from.y)){
          path.unshift(cur);
          cur = prev[cur.y][cur.x];
        }
        return path;
      }
      for (const [dx,dy] of dirs){
        const nx = c.x+dx, ny = c.y+dy;
        if (nx<0||ny<0||nx>=W||ny>=H) continue;
        if (visited[ny][nx]) continue;
        if (!combatWalkable(nx,ny)) continue;
        visited[ny][nx] = true;
        prev[ny][nx] = c;
        q.push({x:nx,y:ny});
      }
    }
    return null;
  }

  function onTap(p){
    if (G.scene !== "combat") return;
    if (state.turn !== "player") return;
    const cell = Renderer.screenToTile(p.x, p.y, state.map);
    if (cell.x<0||cell.y<0) return;

    if (selectedSpell){
      // verify range and cast
      const inRange = spellRangeCells(state.player, selectedSpell)
        .some(c=>c.x===cell.x && c.y===cell.y);
      if (!inRange){
        Bus.emit("toast","Hors de portée.");
        return;
      }
      castSpell(state.player, state.foe, selectedSpell, cell);
      selectedSpell = null;
      drawCombatHUD();
      return;
    }

    // Movement
    if (state.player.x === cell.x && state.player.y === cell.y) return;
    const reach = reachable(state.player, state.player.pas);
    if (cell.x<0||cell.y<0) return;
    const W = state.map.size.w, H = state.map.size.h;
    if (cell.x>=W||cell.y>=H) return;
    if (reach[cell.y][cell.x] === -1) return;
    const path = pathTo(state.player, cell);
    if (!path) return;
    const cost = path.length;
    if (cost > state.player.pas){ Bus.emit("toast","Pas assez de Pas."); return; }
    state.player.pas -= cost;
    state.player.x = cell.x; state.player.y = cell.y;
    drawCombatHUD();
  }

  function castSpell(caster, target, spell, cell){
    // Souffle cost
    if (typeof spell.cost === "number"){
      if (caster.souffle < spell.cost){ Bus.emit("toast","Souffle insuffisant."); return; }
      caster.souffle -= spell.cost;
    }
    // determine targets in cell or area
    const targets = [];
    const isHitFoe = (target.x === cell.x && target.y === cell.y);
    if (spell.area === "around"){
      // adjacent to caster
      const adj = [[1,0],[-1,0],[0,1],[0,-1]];
      adj.forEach(([dx,dy])=>{
        if (target.x === caster.x+dx && target.y === caster.y+dy) targets.push(target);
      });
    } else if (spell.area === "cross" || spell.area === "plus" || spell.area === "bigcross"){
      const radius = spell.area === "bigcross" ? 2 : 1;
      for (let d=0; d<=radius; d++){
        if (target.x === cell.x+d && target.y === cell.y) targets.push(target);
        if (target.x === cell.x-d && target.y === cell.y) targets.push(target);
        if (target.x === cell.x && target.y === cell.y+d) targets.push(target);
        if (target.x === cell.x && target.y === cell.y-d) targets.push(target);
      }
    } else {
      if (isHitFoe) targets.push(target);
    }

    // resolve
    const sp = Renderer.tileToScreen(cell.x, cell.y, state.map);
    const cls = ClassAPI.byId(G.player.classId);
    FX.ring(sp.x, sp.y, cls.colors.glow);

    if (spell.type === "damage" || spell.type === "zone"){
      const [a,b] = spell.dmg || [5,8];
      targets.forEach(tg=>{
        const dmg = a + Math.floor(Math.random()*(b-a+1));
        tg.hp -= dmg;
        const tp = Renderer.tileToScreen(tg.x, tg.y, state.map);
        FX.floatText(tp.x, tp.y-30, `-${dmg}`, "hp");
      });
    } else if (spell.type === "heal"){
      const [a,b] = spell.dmg || [5,8];
      const amt = a + Math.floor(Math.random()*(b-a+1));
      caster.hp = Math.min(caster.maxHp, caster.hp + amt);
      const tp = Renderer.tileToScreen(caster.x, caster.y, state.map);
      FX.floatText(tp.x, tp.y-30, `+${amt}`, "heal");
    } else if (spell.type === "buff"){
      Bus.emit("toast", `${spell.name} : effet appliqué.`);
    } else if (spell.type === "debuff"){
      const tg = isHitFoe ? target : null;
      if (tg){
        tg.effects.weak = (tg.effects.weak||0) + 1;
        Bus.emit("toast", `${spell.name} sur ${tg.def?.name||"cible"}.`);
      }
    } else if (spell.type === "dash"){
      // Move caster onto cell if walkable
      if (combatWalkable(cell.x, cell.y)){
        caster.x = cell.x; caster.y = cell.y;
      }
    } else if (spell.type === "summon"){
      Bus.emit("toast", `${spell.name} : invocation simulée.`);
    }

    // Sync player state
    if (caster.kind === "player") G.player.hp = caster.hp;

    // Check victory / defeat
    if (target.hp <= 0){ endCombat(true); return; }
    if (state.player.hp <= 0){ endCombat(false); return; }

    drawCombatHUD();
  }

  function endTurn(){
    if (state.turn !== "player") return;
    state.turn = "foe";
    drawCombatHUD();
    setTimeout(foeTurn, 600);
  }

  function foeTurn(){
    if (!state) return;
    const f = state.foe;
    f.souffle = f.maxSouffle;
    f.pas = f.maxPas;

    // simple AI: approach until in range, attack
    const tryAttack = ()=>{
      // pick best spell currently affordable
      const opts = f.def.spells.filter(s=>s.cost <= f.souffle);
      for (const sp of opts){
        const d = Math.abs(state.player.x-f.x)+Math.abs(state.player.y-f.y);
        const r = sp.range;
        if (d>=r[0] && d<=r[1]){
          // cast
          const [a,b] = sp.dmg;
          const dmg = a + Math.floor(Math.random()*(b-a+1));
          state.player.hp -= dmg;
          G.player.hp = state.player.hp;
          const tp = Renderer.tileToScreen(state.player.x, state.player.y, state.map);
          FX.floatText(tp.x, tp.y-30, `-${dmg}`, "hp");
          FX.ring(tp.x, tp.y, "#ff8a9c");
          f.souffle -= sp.cost;
          drawCombatHUD();
          return true;
        }
      }
      return false;
    };

    const stepClose = ()=>{
      if (f.pas <= 0) return false;
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]].sort((A,B)=>{
        const dA = Math.abs(state.player.x-(f.x+A[0]))+Math.abs(state.player.y-(f.y+A[1]));
        const dB = Math.abs(state.player.x-(f.x+B[0]))+Math.abs(state.player.y-(f.y+B[1]));
        return dA - dB;
      });
      for (const [dx,dy] of dirs){
        const nx = f.x+dx, ny = f.y+dy;
        if (combatWalkable(nx,ny) && (nx!==state.player.x || ny!==state.player.y)){
          f.x = nx; f.y = ny; f.pas--;
          return true;
        }
      }
      return false;
    };

    let acts = 0;
    const loopFoe = ()=>{
      if (acts++ > 8) return finishFoe();
      if (tryAttack()){
        if (state.player.hp <= 0){ endCombat(false); return; }
        setTimeout(loopFoe, 350);
        return;
      }
      if (stepClose()){
        drawCombatHUD();
        setTimeout(loopFoe, 220);
        return;
      }
      finishFoe();
    };
    const finishFoe = ()=>{
      state.turn = "player";
      state.turnCount++;
      state.player.souffle = state.player.maxSouffle;
      state.player.pas = state.player.maxPas;
      drawCombatHUD();
    };
    setTimeout(loopFoe, 200);
  }

  function endCombat(win){
    cancelAnimationFrame(raf);
    const big = document.createElement("div");
    big.className = "big-result " + (win?"":"def");
    big.innerHTML = `<div class="label">${win?"VICTOIRE":"DÉFAITE"}</div>`;
    document.getElementById("overlay-layer").appendChild(big);

    setTimeout(()=>{
      big.remove();
      if (win){
        const m = MONSTERS.sanglevet;
        const drops = ItemAPI.rollDrops(m);
        const kamas = m.kamas[0] + Math.floor(Math.random()*(m.kamas[1]-m.kamas[0]+1));
        DropScreen.show({
          xp: m.xp, kamas, drops,
          onClose: ()=>{
            grantXp(m.xp);
            G.player.kamas += kamas;
            addToInventory(drops);
            // remove monster from map for tutorial
            removeMonsterFromCurrentMap();
            if (G.tutorial && !G.tutorial.done){
              G.tutorial.done = true;
              Bus.emit("toast","Tutoriel terminé. Les sorties s'illuminent !");
            }
            // restore player to position next to monster
            G.scene = "exploration";
            HUD.redraw();
            Save.write();
            Exploration.enter(G.map);
          }
        });
      } else {
        // defeat: revive at spawn with half hp
        G.player.hp = Math.max(1, Math.floor(G.player.maxHp*0.5));
        G.scene = "exploration";
        HUD.redraw();
        Bus.emit("toast","Vous reprenez vos esprits...");
        Exploration.enter(G.map);
      }
    }, 1400);
  }

  function removeMonsterFromCurrentMap(){
    const m = MapAPI.get(G.map);
    const cells = MapAPI.monsterCellsOf(m);
    if (cells.length === 0) return;
    const target = cells.find(c=>c.x===monsterCell.x && c.y===monsterCell.y) || cells[0];
    const newRow = m.grid[target.y].split("");
    newRow[target.x] = ".";
    m.grid[target.y] = newRow.join("");
  }

  /* HUD render (timeline + spell bar + resources + end-turn) */
  function drawCombatHUD(){
    let host = document.getElementById("ui-layer").querySelector(".combat-hud");
    if (!host){
      host = document.createElement("div");
      host.className = "combat-hud";
      document.getElementById("ui-layer").appendChild(host);
    }
    const cls = ClassAPI.byId(G.player.classId);
    const spells = G.player.spells.map(i => cls.spells[i]);

    // timeline
    const tl = `
      <div class="timeline">
        <div class="tt cur"><div class="nm">${G.player.name.slice(0,4)}</div><div class="lvl">Lv.${G.player.level}</div></div>
        <div class="tt foe"><div class="nm">${MONSTERS.sanglevet.name.slice(0,5)}</div><div class="lvl">Lv.${MONSTERS.sanglevet.level}</div></div>
        <div class="tt"><div class="nm">Tour</div><div class="lvl">${state?.turnCount||1}</div></div>
      </div>
    `;
    // resources (Souffle as cyan pips, Pas as green pips)
    const pips = (cur,max,cls)=> {
      let s = "";
      for (let i=0;i<max;i++) s += `<i class="${i<cur?"on":""}"></i>`;
      return s;
    };
    const res = `
      <div class="combat-resources">
        <div class="res-pip"><span>SOUFFLE</span><div class="pips">${pips(state.player.souffle, state.player.maxSouffle, "")}</div></div>
        <div class="res-pip mv"><span>PAS</span><div class="pips">${pips(state.player.pas, state.player.maxPas, "mv")}</div></div>
      </div>
    `;
    // spellbar
    const bar = `
      <div class="spellbar">
        ${spells.map((s,k)=>`
          <div class="spell-slot ${selectedSpell===s?"selected":""} ${state.player.souffle<s.cost||state.turn!=="player"?"disabled":""}" data-k="${k}">
            <div class="ic">${s.icon}</div>
            <div class="nm">${s.name}</div>
            <div class="cost">${s.cost}</div>
          </div>
        `).join("")}
      </div>
    `;
    host.innerHTML = tl + res + bar;
    host.querySelectorAll(".spell-slot").forEach(el=>{
      el.addEventListener("click",()=>{
        if (state.turn!=="player") return;
        const k = +el.dataset.k;
        const s = spells[k];
        if (state.player.souffle < s.cost) return;
        selectedSpell = (selectedSpell===s) ? null : s;
        drawCombatHUD();
      });
    });

    // end-turn button + info
    let et = document.getElementById("ui-layer").querySelector(".turn-end");
    if (!et){
      et = document.createElement("button");
      et.className = "turn-end";
      et.textContent = "FIN DE TOUR";
      et.addEventListener("click", endTurn);
      document.getElementById("ui-layer").appendChild(et);
    }
    et.style.opacity = state.turn==="player" ? 1 : 0.4;

    let info = document.getElementById("ui-layer").querySelector(".combat-info");
    if (!info){
      info = document.createElement("div");
      info.className = "combat-info";
      document.getElementById("ui-layer").appendChild(info);
    }
    info.textContent = state.turn === "player"
      ? (selectedSpell ? `Choisis une cible pour ${selectedSpell.name}.` : "À toi de jouer — touche pour te déplacer.")
      : "Tour adverse...";
  }

  function clearCombatHUD(){
    document.getElementById("ui-layer").querySelectorAll(".combat-hud,.turn-end,.combat-info")
      .forEach(el=>el.remove());
  }

  function loop(){
    const t = performance.now();
    const map = state.map;
    const ctx = Renderer.ctx;
    Renderer.drawSky(map.theme);

    // Tiles
    for (let y=0;y<map.size.h;y++){
      for (let x=0;x<map.size.w;x++){
        const kind = MapAPI.cellAt(map,x,y);
        if (kind === "#") continue;
        const p = Renderer.tileToScreen(x,y,map);
        Renderer.drawTile(p.x, p.y, kind, map.theme, t);
      }
    }
    // Highlights
    if (state.turn === "player"){
      if (selectedSpell){
        const cells = spellRangeCells(state.player, selectedSpell);
        cells.forEach(c=>{
          const p = Renderer.tileToScreen(c.x,c.y,map);
          Renderer.highlightCell(p.x, p.y, "#ff8a9c", 0.18);
        });
      } else {
        // movement reach
        const reach = reachable(state.player, state.player.pas);
        for (let y=0;y<map.size.h;y++) for (let x=0;x<map.size.w;x++){
          if (reach[y][x] > 0){
            const p = Renderer.tileToScreen(x,y,map);
            Renderer.highlightCell(p.x, p.y, "#7cf2b1", 0.13);
          }
        }
      }
    }

    // Decor + entities
    const drawables = [];
    (map.decor||[]).forEach(d=>{
      const [type,x,y,scale] = d;
      const p = Renderer.tileToScreen(x,y,map);
      drawables.push({ y:p.y, draw:()=>Renderer.drawDecor(type, p.x, p.y, scale, t) });
    });
    const cls = ClassAPI.byId(G.player.classId);
    const pp = Renderer.tileToScreen(state.player.x, state.player.y, map);
    drawables.push({
      y:pp.y+1,
      draw:()=>Renderer.drawCharacter(pp.x, pp.y, {
        colors:cls.colors,
        hp: state.player.hp, maxHp: state.player.maxHp,
        label: `${G.player.name}`
      }, t)
    });
    const fp = Renderer.tileToScreen(state.foe.x, state.foe.y, map);
    drawables.push({
      y:fp.y+1,
      draw:()=>Renderer.drawCharacter(fp.x, fp.y, {
        colors:{ primary:state.foe.def.color, secondary:"#3a1a08", glow:"#ffb47a" },
        hp: state.foe.hp, maxHp: state.foe.maxHp,
        label: state.foe.def.name
      }, t)
    });
    drawables.sort((a,b)=>a.y-b.y);
    drawables.forEach(d=>d.draw());

    FX.tick(ctx, map.theme, t);
    FX.tickRings(ctx);

    if (G.scene === "combat") raf = requestAnimationFrame(loop);
    else clearCombatHUD();
  }

  return { start, onTap, get state(){ return state; } };
})();
