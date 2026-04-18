/* Monster archetypes — kept small for the current scope */
const MONSTERS = {
  sanglevet:{
    id:"sanglevet",
    name:"Sanglevet",
    tag:"Jeune bête des prairies",
    icon:"🐗",
    color:"#a87048",
    level:2,
    stats:{ hp:42, souffle:5, pas:3, por:1, mov:3 },
    spells:[
      { icon:"🦷", name:"Mordre", cost:3, range:[1,1], type:"damage", dmg:[6,9] },
      { icon:"💨", name:"Charge", cost:4, range:[2,3], type:"damage", dmg:[8,12] },
    ],
    drops:[
      { id:"poil_sanglevet", chance:1.0, qty:[1,2] },
      { id:"crochet_sanglevet", chance:0.7, qty:[1,1] },
      { id:"tunique_aube", chance:0.35, qty:[1,1] },
      { id:"ceinture_aube", chance:0.25, qty:[1,1] },
      { id:"bottes_aube", chance:0.2, qty:[1,1] },
    ],
    xp:45,
    kamas:[4,10],
    brain:"pursue", // simple AI: approach + attack
  },
};
