/* Minimal items for tutorial loot */
const ITEMS = {
  poil_sanglevet:{ id:"poil_sanglevet", name:"Poil de Sanglevet", icon:"🧶",
    type:"resource", rarity:1, desc:"Poil rêche arraché à un jeune Sanglevet. Artisanat." },
  crochet_sanglevet:{ id:"crochet_sanglevet", name:"Crochet ébréché", icon:"🦷",
    type:"resource", rarity:2, desc:"Dent tordue, encore humide. Matière première fondamentale." },
  tunique_aube:{ id:"tunique_aube", name:"Tunique d'Aube", icon:"👕",
    type:"equip", slot:"torso", set:"panoplie_aube", rarity:2,
    stats:{ hp:15, souffle:0, resist:3 },
    desc:"Lin tissé au petit matin. Douce comme la première lueur." },
  ceinture_aube:{ id:"ceinture_aube", name:"Ceinture d'Aube", icon:"🎗",
    type:"equip", slot:"belt", set:"panoplie_aube", rarity:2,
    stats:{ hp:8 }, desc:"Petite boucle dorée de la guilde des tisserands." },
  bottes_aube:{ id:"bottes_aube", name:"Bottes d'Aube", icon:"🥾",
    type:"equip", slot:"feet", set:"panoplie_aube", rarity:2,
    stats:{ hp:6, pas:0 }, desc:"Confortables. Promettent de longs voyages." },
};

/* Sets (panoplies) */
const SETS = {
  panoplie_aube:{
    id:"panoplie_aube", name:"Panoplie d'Aube",
    pieces:["tunique_aube","ceinture_aube","bottes_aube"],
    bonus:{
      2:{ hp:5, souffle:0 },
      3:{ hp:15, souffle:1, pas:1 },
    },
  },
};

const ItemAPI = {
  get(id){ return ITEMS[id]; },
  rollDrops(monster){
    const out = [];
    (monster.drops||[]).forEach(d=>{
      if (Math.random() <= d.chance){
        const q = Array.isArray(d.qty) ? (d.qty[0] + Math.floor(Math.random()*(d.qty[1]-d.qty[0]+1))) : 1;
        out.push({ id:d.id, qty:q });
      }
    });
    return out;
  },
};
