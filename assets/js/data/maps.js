/* ===========================================================
   Æthergarde — Maps
   Grid-based (isometric on render). 15 cols × 17 rows diamond grid.
   Tile types :
     . floor walkable
     # obstacle (rock/tree/bush/pillar)
     ~ water / deep (blocks movement)
     _ sand / path (walkable, cosmetic)
     T tall tree (obstacle + canopy)
     F fountain / totem (obstacle w/ sprite)
     s spawn point
     m monster cell (pre-placed for tutorial / map)
     x transition cell (triggers edge warp)

   Each map also declares a theme (palette + decorations + ambient FX).
   =========================================================== */

const MAPS = {

  /* ─────────── Tutorial map — Vallée d'Aube ─────────── */
  tuto_aube:{
    id:"tuto_aube",
    name:"Vallée d'Aube",
    subtitle:"— Tutoriel —",
    size:{ w:15, h:17 },
    theme:{
      palette:{ floor:"#c9efa8", floor2:"#a8d98a", path:"#e8d79a", water:"#7ac8ff",
                accent:"#ffd27a", ambient:"#ffeed0" },
      sky:["#f7b980","#ffdfb0","#fff6e0"],
      weather:"pollen",              // soft floating motes
      ambient:"dawn",
    },
    decor:[
      // type,x,y,scale,rot
      ["tree",2,3,1,0],["tree",12,4,1.1,0],["tree",1,14,1,0],["tree",13,13,1,0],
      ["bush",4,2,1,0],["bush",10,2,1,0],["bush",3,15,1,0],["bush",11,15,1,0],
      ["flower",6,4,1,0],["flower",8,4,1,0],["flower",5,12,1,0],["flower",9,12,1,0],
      ["stone",7,3,1,0],["stone",7,13,1,0],
      ["lantern",2,8,1,0],["lantern",12,8,1,0],
      ["totem",7,8,1.2,0],
    ],
    grid:[
      "###############",
      "#..___....___##",
      "#...T...T....##",
      "#..___....___##",
      "#.............#",
      "#...~~~~~.....#",
      "#..~~~~~~~....#",
      "#...~~~~~.....#",
      "#......s......#",  // player spawn — center
      "#.............#",
      "#.............#",
      "#.....m.......#",  // tutorial monster
      "#.............#",
      "#.............#",
      "#...T..T..T...#",
      "#.............#",
      "####x##x##x####",  // south edge only unlocks AFTER tutorial
    ],
    exits:{ south:"foret_brume" },
    music:"aube",
    tutorial:true,
  },

  /* ─────────── Map 1 — Forêt de Brume-Lune ─────────── */
  foret_brume:{
    id:"foret_brume",
    name:"Forêt de Brume-Lune",
    subtitle:"— Sylvanie méridionale —",
    size:{ w:15, h:17 },
    theme:{
      palette:{ floor:"#4f6a7a", floor2:"#3a4f5e", path:"#7a8a95", water:"#2c4a6a",
                accent:"#c8a3ff", ambient:"#b4d4ff" },
      sky:["#1a2a55","#3a4c8a","#8aa3d9"],
      weather:"fireflies",
      ambient:"twilight",
    },
    decor:[
      ["tree",2,2,1.2,0],["tree",4,3,1.1,0],["tree",11,2,1.2,0],["tree",13,3,1.1,0],
      ["tree",1,7,1.2,0],["tree",13,7,1.2,0],
      ["tree",2,14,1.1,0],["tree",12,14,1.1,0],
      ["mushroom",6,5,1,0],["mushroom",8,5,1,0],["mushroom",7,10,1,0],
      ["mushroom",4,11,1,0],["mushroom",10,11,1,0],
      ["stone",7,4,1,0],["stone",7,12,1,0],
      ["lantern",3,8,1,0],["lantern",11,8,1,0],
      ["shrine",7,8,1.3,0],
    ],
    grid:[
      "####x##x##x####",
      "#.............#",
      "#..T.......T..#",
      "#....___......#",
      "#...T....T....#",
      "#..._......_..#",
      "#.............#",
      "#....~~~~~....#",
      "x.....s.......x",
      "#....~~~~~....#",
      "#.............#",
      "#...T......T..#",
      "#.....___.....#",
      "#....T....T...#",
      "#.............#",
      "#.....___.....#",
      "####x##x##x####",
    ],
    exits:{ north:"tuto_aube", south:"plaines_emeraude", east:"plaines_emeraude", west:"plaines_emeraude" },
    music:"brume",
  },

  /* ─────────── Map 2 — Plaines d'Émeraude ─────────── */
  plaines_emeraude:{
    id:"plaines_emeraude",
    name:"Plaines d'Émeraude",
    subtitle:"— Prairies du Levant —",
    size:{ w:15, h:17 },
    theme:{
      palette:{ floor:"#8fd37a", floor2:"#68a856", path:"#e8d79a", water:"#6ac8a0",
                accent:"#ffd27a", ambient:"#fff8d0" },
      sky:["#8ecdff","#cfeaff","#ffffff"],
      weather:"petals",
      ambient:"noon",
    },
    decor:[
      ["flower",3,4,1,0],["flower",11,4,1,0],["flower",5,12,1,0],["flower",9,12,1,0],
      ["flower",4,7,1,0],["flower",10,7,1,0],
      ["bush",2,3,1,0],["bush",12,3,1,0],["bush",2,13,1,0],["bush",12,13,1,0],
      ["windmill",7,4,1.2,0],
      ["hay",3,9,1,0],["hay",11,9,1,0],
      ["stone",7,14,1,0],
      ["lantern",2,8,1,0],["lantern",12,8,1,0],
    ],
    grid:[
      "####x##x##x####",
      "#.............#",
      "#...___....___#",
      "#.............#",
      "#...F.........#",
      "#.............#",
      "#...._____....#",
      "#.............#",
      "x......s......x",
      "#.............#",
      "#....~~~~~....#",
      "#...~~~~~~~...#",
      "#....~~~~~....#",
      "#.............#",
      "#...___....___#",
      "#.............#",
      "####x##x##x####",
    ],
    exits:{ north:"foret_brume", south:"foret_brume", east:"foret_brume", west:"foret_brume" },
    music:"prairie",
  },

};

const MapAPI = {
  get(id){ return MAPS[id]; },
  all(){ return Object.values(MAPS); },
  cellAt(map, x, y){
    if (y < 0 || y >= map.grid.length) return "#";
    const row = map.grid[y];
    if (x < 0 || x >= row.length) return "#";
    return row[x];
  },
  isWalkable(map, x, y){
    const c = this.cellAt(map,x,y);
    return c === "." || c === "_" || c === "s" || c === "m" || c === "x";
  },
  isExit(map, x, y){
    return this.cellAt(map,x,y) === "x";
  },
  spawnOf(map){
    for (let y=0;y<map.grid.length;y++){
      const x = map.grid[y].indexOf("s");
      if (x>=0) return {x,y};
    }
    return {x:7,y:8};
  },
  monsterCellsOf(map){
    const cells = [];
    for (let y=0;y<map.grid.length;y++){
      for (let x=0;x<map.grid[y].length;x++){
        if (map.grid[y][x] === "m") cells.push({x,y});
      }
    }
    return cells;
  },
  edgeFor(map, x, y){
    const h = map.grid.length, w = map.grid[0].length;
    if (y <= 0) return "north";
    if (y >= h-1) return "south";
    if (x <= 0) return "west";
    if (x >= w-1) return "east";
    return null;
  },
};
