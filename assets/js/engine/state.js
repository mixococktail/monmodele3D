/* ===========================================================
   Global game state + simple event bus + save helpers.
   =========================================================== */

const G = {
  scene:"boot",     // "classSelect" | "exploration" | "combat" | "drop"
  player:null,      // { classId, name, level, xp, hp, maxHp, souffle, pas, stats, inv, equipped }
  map:null,         // current map id
  pos:{x:7,y:8},    // player tile coords on current map
  combat:null,      // see combat.js
  tutorial:{ step:0, done:false },
  flags:{ soundOk:false },
};

const Bus = (()=> {
  const m = new Map();
  return {
    on(e,fn){ if(!m.has(e)) m.set(e,new Set()); m.get(e).add(fn); return ()=>m.get(e).delete(fn); },
    emit(e,p){ if(m.has(e)) m.get(e).forEach(fn=>fn(p)); },
  };
})();

const Save = {
  key:"aethergarde_v1",
  write(){
    try{
      const d = { player:G.player, map:G.map, pos:G.pos, tutorial:G.tutorial };
      localStorage.setItem(this.key, JSON.stringify(d));
    }catch(e){}
  },
  read(){
    try{ return JSON.parse(localStorage.getItem(this.key) || "null"); }catch(e){ return null; }
  },
  clear(){ try{ localStorage.removeItem(this.key); }catch(e){} },
};

function makePlayer(classId, name="Voyageur"){
  const c = ClassAPI.byId(classId);
  const starter = ClassAPI.starterSpells(classId);
  return {
    classId, name,
    level:1, xp:0, xpNext:100,
    maxHp: c.base.hp,
    hp: c.base.hp,
    souffle: c.base.souffle,
    maxSouffle: c.base.souffle,
    pas: c.base.pas,
    maxPas: c.base.pas,
    por: c.base.por,
    mov: c.base.mov,
    resource:{ name:c.resource.name, cur:0, max:c.resource.max },
    spells: starter.map(s=>s.i),  // indexes into class.spells
    kamas:0,
    inv:[],
    equipped:{},
    stats:{ force:0, intel:0, agi:0, cha:0 },
  };
}

function addToInventory(items){
  if (!G.player) return;
  items.forEach(({id,qty})=>{
    const ex = G.player.inv.find(i=>i.id===id);
    if (ex) ex.qty += qty;
    else G.player.inv.push({id,qty});
  });
}

function grantXp(amount){
  G.player.xp += amount;
  while (G.player.xp >= G.player.xpNext){
    G.player.xp -= G.player.xpNext;
    G.player.level++;
    G.player.xpNext = Math.floor(G.player.xpNext*1.35);
    G.player.maxHp += 8;
    G.player.hp = G.player.maxHp;
    // unlock spells reached at this level
    const cls = ClassAPI.byId(G.player.classId);
    cls.spells.forEach(sp=>{
      if (!sp.placeholder && sp.lvl === G.player.level && !G.player.spells.includes(sp.i)){
        G.player.spells.push(sp.i);
        Bus.emit("toast", `Sort débloqué : ${sp.name}`);
      }
    });
    Bus.emit("toast", `Niveau ${G.player.level} !`);
  }
}
