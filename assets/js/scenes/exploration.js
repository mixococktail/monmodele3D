/* Exploration scene — walk on isometric grid, edge transitions, monster trigger. */
const Exploration = (()=> {
  let raf, mapId, dragOff, tutorialBanner;
  const moveQueue = []; // path of {x,y}
  let moveTimer = 0;

  function enter(id, opts={}){
    G.scene = "exploration";
    G.map = id;
    const map = MapAPI.get(id);
    const sp = MapAPI.spawnOf(map);
    G.pos = { ...sp };
    moveQueue.length = 0;
    FX.clear();
    HUD.redraw();

    // Tutorial banner
    removeTutorial();
    if (map.tutorial && !G.tutorial.done){
      G.tutorial.step = 0;
      showTutorialStep("👆 Touche une case pour te déplacer.");
    }
    if (!map.tutorial){
      // Welcome message
      Bus.emit("toast", `Vous arrivez à ${map.name}.`);
    }

    Save.write();
    cancelAnimationFrame(raf);
    loop();
  }

  function leave(){
    cancelAnimationFrame(raf);
    removeTutorial();
  }

  function showTutorialStep(msg){
    removeTutorial();
    tutorialBanner = document.createElement("div");
    tutorialBanner.className = "tuto-banner";
    tutorialBanner.innerHTML = `<span class="pulse"></span><span>${msg}</span>`;
    document.getElementById("ui-layer").appendChild(tutorialBanner);
  }
  function removeTutorial(){
    tutorialBanner?.remove();
    tutorialBanner = null;
  }

  /* Path: simple BFS on walkable tiles */
  function pathTo(map, from, to){
    if (!MapAPI.isWalkable(map, to.x, to.y)) return null;
    const W = map.size.w, H = map.size.h;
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
        if (!MapAPI.isWalkable(map, nx, ny)) continue;
        visited[ny][nx] = true;
        prev[ny][nx] = c;
        q.push({x:nx,y:ny});
      }
    }
    return null;
  }

  function onTap(p){
    if (G.scene !== "exploration") return;
    const map = MapAPI.get(G.map);
    const cell = Renderer.screenToTile(p.x, p.y, map);
    if (cell.x<0||cell.y<0) return;
    if (cell.x === G.pos.x && cell.y === G.pos.y) return;

    // monster cell? try fight
    const c = MapAPI.cellAt(map, cell.x, cell.y);
    if (c === "m"){
      // path to adjacent cell first
      const adj = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:cell.x+dx,y:cell.y+dy}))
        .find(p=>MapAPI.isWalkable(map,p.x,p.y));
      if (adj){
        const path = pathTo(map, G.pos, adj);
        if (path){
          moveQueue.length = 0;
          path.forEach(p=>moveQueue.push(p));
          moveQueue.push({fight:cell});
          if (G.tutorial && !G.tutorial.done && G.tutorial.step === 0){
            G.tutorial.step = 1;
            showTutorialStep("⚔ Approche-toi du Sanglevet pour engager le combat.");
          }
        }
      }
      return;
    }

    if (!MapAPI.isWalkable(map, cell.x, cell.y)) return;
    const path = pathTo(map, G.pos, cell);
    if (!path) return;
    moveQueue.length = 0;
    path.forEach(p=>moveQueue.push(p));
    if (G.tutorial && !G.tutorial.done && G.tutorial.step === 0){
      G.tutorial.step = 1;
      showTutorialStep("⚔ Maintenant, approche-toi du Sanglevet.");
    }
  }

  function tickMovement(){
    if (G.scene !== "exploration") return;
    if (moveQueue.length === 0) return;
    moveTimer++;
    if (moveTimer < 10) return;
    moveTimer = 0;
    const next = moveQueue.shift();
    if (next.fight){
      Combat.start(next.fight);
      return;
    }
    G.pos.x = next.x;
    G.pos.y = next.y;
    const map = MapAPI.get(G.map);
    // exit?
    if (MapAPI.isExit(map, G.pos.x, G.pos.y)){
      const dir = MapAPI.edgeFor(map, G.pos.x, G.pos.y);
      const nextMap = map.exits[dir];
      if (nextMap){
        if (map.tutorial && !G.tutorial.done){
          // Tutorial requires monster fight first
          Bus.emit("toast","Tu dois vaincre le Sanglevet avant de partir !");
          // bounce back
          G.pos.x = G.pos.x + (dir==="south"?-1:dir==="north"?1:0);
          G.pos.y = G.pos.y + (dir==="east"?-1:dir==="west"?1:0);
          return;
        }
        moveQueue.length = 0;
        warpTo(nextMap, dir);
      }
    }
  }

  function warpTo(id, fromDir){
    const veil = document.createElement("div");
    veil.className = "transition-veil";
    document.getElementById("overlay-layer").appendChild(veil);
    requestAnimationFrame(()=>veil.classList.add("show"));
    setTimeout(()=>{
      enter(id);
      // place player at corresponding entry edge
      const m = MapAPI.get(id);
      const sp = MapAPI.spawnOf(m);
      // pick a cell near opposite edge
      let nx = sp.x, ny = sp.y;
      const W = m.size.w, H = m.size.h;
      if (fromDir === "south") ny = 1;
      if (fromDir === "north") ny = H-2;
      if (fromDir === "east") nx = 1;
      if (fromDir === "west") nx = W-2;
      // walk inwards until walkable
      let safety = 0;
      while (!MapAPI.isWalkable(m,nx,ny) && safety++ < 20){
        if (fromDir==="south") ny++;
        else if (fromDir==="north") ny--;
        else if (fromDir==="east") nx++;
        else if (fromDir==="west") nx--;
      }
      G.pos = {x:nx,y:ny};
      veil.classList.remove("show");
      setTimeout(()=>veil.remove(), 350);
    }, 350);
  }

  function loop(){
    const t = performance.now();
    const map = MapAPI.get(G.map);
    const ctx = Renderer.ctx;

    Renderer.drawSky(map.theme);

    // Pre-compute draw order: rows top-to-bottom + items per cell
    for (let y=0;y<map.size.h;y++){
      for (let x=0;x<map.size.w;x++){
        const kind = MapAPI.cellAt(map,x,y);
        if (kind === "#") continue;
        const p = Renderer.tileToScreen(x,y,map);
        Renderer.drawTile(p.x, p.y, kind, map.theme, t);
        if (MapAPI.isExit(map,x,y)){
          const dir = MapAPI.edgeFor(map,x,y);
          if (!(map.tutorial && !G.tutorial.done)){
            Renderer.drawEdgeArrow(p.x, p.y - 6, dir, t);
          }
        }
      }
    }

    // Draw decor + entities sorted by row
    const drawables = [];
    (map.decor||[]).forEach(d=>{
      const [type,x,y,scale] = d;
      const p = Renderer.tileToScreen(x,y,map);
      drawables.push({ y:p.y, x:p.x, draw:()=>Renderer.drawDecor(type, p.x, p.y, scale, t) });
    });
    // Player
    const pp = Renderer.tileToScreen(G.pos.x, G.pos.y, map);
    const cls = ClassAPI.byId(G.player.classId);
    drawables.push({
      y:pp.y+1, x:pp.x,
      draw:()=>Renderer.drawCharacter(pp.x, pp.y, {
        colors:cls.colors,
        label: `${G.player.name} • Lv.${G.player.level}`
      }, t)
    });
    // Monsters on map
    MapAPI.monsterCellsOf(map).forEach(mc=>{
      const sp = Renderer.tileToScreen(mc.x, mc.y, map);
      drawables.push({
        y:sp.y+1, x:sp.x,
        draw:()=>{
          const m = MONSTERS.sanglevet;
          Renderer.drawCharacter(sp.x, sp.y, {
            colors:{ primary:m.color, secondary:"#3a1a08", glow:"#ffb47a" },
            label: `${m.name} • Lv.${m.level}`
          }, t);
        }
      });
    });
    drawables.sort((a,b)=>a.y-b.y);
    drawables.forEach(d=>d.draw());

    // Particles
    FX.tick(ctx, map.theme, t);
    FX.tickRings(ctx);

    tickMovement();

    raf = requestAnimationFrame(loop);
  }

  return { enter, leave, onTap };
})();
