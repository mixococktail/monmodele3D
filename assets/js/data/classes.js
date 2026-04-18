/* ===========================================================
   Æthergarde — Classes data
   - 11 classes, each with 3 starter spells (playable in combat)
   - Lameforge fully defined with all 20 spells (lvl 1 → 200)
   - Other classes have the 17 upper-tier spells as placeholders
     (shown in the spellbook preview) — to be authored later.
   =========================================================== */

/* Unlock level ladder used by every class (20 spells) */
const SPELL_UNLOCK_LEVELS = [1,1,1,5,10,18,28,40,52,64,78,92,106,120,135,150,165,180,195,200];

/* Shared spell archetypes used by engine.
   type:
     "damage"     — deals damage to target cell
     "heal"       — heals ally / self
     "buff"       — grants status on caster
     "debuff"     — applies status on target
     "summon"     — places entity on map
     "dash"       — caster moves/teleports
     "zone"       — area effect
*/

const CLASSES = [

  /* ────────────────────────── 1. LAMEFORGE (FULL) ────────────────────────── */
  {
    id:"lameforge",
    name:"Lameforge",
    tag:"Maître-forgeron",
    role:["Mêlée","Bruiser","Forge"],
    hint:"Accumule des Lingots au fil du combat pour amplifier ses frappes suivantes.",
    colors:{ primary:"#ffb25a", secondary:"#ff5a2a", glow:"#ffcf7a" },
    base:{ hp:95, souffle:6, pas:3, por:1, mov:3 },
    resource:{ name:"Lingots", max:5, color:"#ffb25a",
               description:"Gagnés en frappant. Consommés pour embraser les sorts martiaux." },
    spells:[
      { i:0, lvl:1, icon:"⚒", name:"Frappe Brûlante",
        desc:"Un coup direct qui génère 1 Lingot en cas de contact.",
        cost:3, range:[1,1], area:"single", type:"damage", dmg:[10,14], tags:["mêlée","feu"] },
      { i:1, lvl:1, icon:"🔨", name:"Marteau-Pilon",
        desc:"Frappe lourde à 2 cases. Consomme tous les Lingots pour +4 dégâts chacun.",
        cost:4, range:[1,2], area:"single", type:"damage", dmg:[8,12], consumes:"Lingots", tags:["mêlée","brut"] },
      { i:2, lvl:1, icon:"✨", name:"Forge Éclair",
        desc:"Génère 2 Lingots. Ne consomme aucune charge.",
        cost:2, range:[0,0], area:"self", type:"buff", effect:"gainLingots", amount:2, tags:["forge"] },

      { i:3, lvl:5,  icon:"🛡", name:"Trempe", desc:"Applique 2 tours de rempart (-30% dégâts reçus).",
        cost:3, type:"buff", range:[0,0], tags:["défense"] },
      { i:4, lvl:10, icon:"⚡", name:"Zingue-Acier", desc:"Frappe en ligne sur 3 cases, traverse les alliés.",
        cost:4, range:[1,3], area:"line3", type:"damage", dmg:[12,16], tags:["ligne","foudre"] },
      { i:5, lvl:18, icon:"🧱", name:"Mur d'Enclume",
        desc:"Invoque un mur d'enclume (1 case) pour 3 tours bloquant la ligne de vue.",
        cost:5, range:[1,3], type:"summon", summon:"anvil", tags:["terrain"] },
      { i:6, lvl:28, icon:"🌋", name:"Coulée",
        desc:"Inflige des dégâts de feu en zone + pose une flaque brûlante 2 tours.",
        cost:5, range:[1,3], area:"cross", type:"zone", dmg:[14,18], tags:["zone","feu"] },
      { i:7, lvl:40, icon:"⛏", name:"Taillade Ascendante",
        desc:"Propulse le Lameforge d'une case et frappe au point d'arrivée.",
        cost:4, range:[0,2], type:"dash", dmg:[16,22], tags:["mobilité","mêlée"] },
      { i:8, lvl:52, icon:"💥", name:"Percussion",
        desc:"Repousse la cible de 2 cases. +Lingots bonus si elle percute un mur.",
        cost:3, range:[1,1], type:"damage", dmg:[9,13], push:2, tags:["contrôle"] },
      { i:9, lvl:64, icon:"🜂", name:"Flamboyance",
        desc:"Vos sorts martiaux gagnent +15% dégâts pour 3 tours.",
        cost:4, range:[0,0], type:"buff", tags:["buff"] },
      { i:10, lvl:78, icon:"⚒", name:"Enclume Céleste",
        desc:"Lance une enclume sur la case ciblée (2 cases de zone).",
        cost:6, range:[2,5], area:"plus", type:"zone", dmg:[22,30], tags:["zone","ciel"] },
      { i:11, lvl:92, icon:"🔥", name:"Revers du Forgeron",
        desc:"Double frappe. La seconde frappe si la cible a moins de 40% HP.",
        cost:5, range:[1,1], type:"damage", dmg:[18,24], exec:0.4, tags:["mêlée"] },
      { i:12, lvl:106, icon:"🎯", name:"Marque de Braise",
        desc:"Marque une cible : elle reçoit +20% dégâts du Lameforge pour 3 tours.",
        cost:3, range:[1,5], type:"debuff", tags:["marque"] },
      { i:13, lvl:120, icon:"🌀", name:"Tourbillon d'Acier",
        desc:"Frappe toutes les cases adjacentes. Plus vous avez de Lingots, plus ça fait mal.",
        cost:6, range:[0,0], area:"around", type:"zone", dmg:[14,18], tags:["zone","mêlée"] },
      { i:14, lvl:135, icon:"🧲", name:"Attire-Lame",
        desc:"Tire la cible adjacente à vous. Ignore la résistance aux déplacements.",
        cost:4, range:[2,4], type:"debuff", pull:"self", tags:["contrôle"] },
      { i:15, lvl:150, icon:"🩸", name:"Saignée Forgée",
        desc:"Pose un saignement 3 tours. Chaque Lingot possédé augmente le saignement.",
        cost:5, range:[1,2], type:"debuff", tags:["dot","saignement"] },
      { i:16, lvl:165, icon:"🏹", name:"Projectile d'Enclume",
        desc:"Frappe longue distance rare, Souffle élevé.",
        cost:7, range:[3,7], type:"damage", dmg:[28,36], tags:["distance"] },
      { i:17, lvl:180, icon:"🌟", name:"Cœur de Fournaise",
        desc:"Passif/actif : vos Lingots au-delà de 5 deviennent des dégâts différés.",
        cost:4, range:[0,0], type:"buff", tags:["passif"] },
      { i:18, lvl:195, icon:"💠", name:"Lame-de-Monde",
        desc:"Forge une lame unique pour 4 tours : vos sorts martiaux deviennent critiques.",
        cost:7, range:[0,0], type:"buff", tags:["ultime"] },
      { i:19, lvl:200, icon:"☄", name:"Jugement de l'Enclume",
        desc:"Consomme toute votre réserve : dégâts massifs en croix 3 cases.",
        cost:9, range:[1,4], area:"bigcross", type:"zone", dmg:[60,90], consumes:"all", tags:["ultime","zone"] },
    ],
  },

  /* ────────────────────────── 2. TISSE-SONGES ────────────────────────── */
  {
    id:"tissesonges",
    name:"Tisse-Songes",
    tag:"Illusionniste onirique",
    role:["Debuff","Distance","Mental"],
    hint:"Marque ses ennemis de Songes ; ses sorts se déclenchent plus fort sur les rêveurs.",
    colors:{ primary:"#b085ff", secondary:"#5c3aa0", glow:"#d9b7ff" },
    base:{ hp:78, souffle:7, pas:3, por:4, mov:3 },
    resource:{ name:"Songe", max:3, color:"#b085ff",
               description:"Marque appliquée sur les ennemis. À 3 Songes, entre en Cauchemar." },
    spells:[
      { i:0, lvl:1, icon:"🌙", name:"Voile de Brume",
        desc:"Inflige des dégâts mentaux et applique 1 Songe.",
        cost:3, range:[1,5], type:"damage", dmg:[8,12], effect:"applyDream", tags:["mental","marque"] },
      { i:1, lvl:1, icon:"💫", name:"Mirage Cuisant",
        desc:"Dégâts doublés si la cible a au moins 1 Songe.",
        cost:4, range:[2,6], type:"damage", dmg:[10,14], tags:["mental"] },
      { i:2, lvl:1, icon:"🕸", name:"Étreinte Onirique",
        desc:"Enlève 1 PA (Souffle) à la cible pour 1 tour.",
        cost:3, range:[1,4], type:"debuff", tags:["contrôle"] },
    ],
  },

  /* ────────────────────────── 3. SISMOLOGUE ────────────────────────── */
  {
    id:"sismologue",
    name:"Sismologue",
    tag:"Géomancien tellurique",
    role:["Zone","Contrôle","Terrain"],
    hint:"Trace des Failles sur le terrain ; ses sorts gagnent en puissance en les traversant.",
    colors:{ primary:"#8fd37a", secondary:"#3e6a3a", glow:"#c2f0a0" },
    base:{ hp:90, souffle:6, pas:3, por:3, mov:3 },
    resource:{ name:"Failles", max:6, color:"#8fd37a",
               description:"Lignes de fracture posées au sol. Les sorts les traversant gagnent un bonus." },
    spells:[
      { i:0, lvl:1, icon:"⛰", name:"Fissure",
        desc:"Trace une Faille de 3 cases. Inflige des dégâts le long de la ligne.",
        cost:4, range:[1,3], type:"zone", area:"line3", dmg:[7,11], effect:"placeFault", tags:["zone","terre"] },
      { i:1, lvl:1, icon:"💥", name:"Tremblement",
        desc:"Secoue 1 case : dégâts +30% si elle contient une Faille.",
        cost:3, range:[1,5], type:"damage", dmg:[9,12], tags:["terre"] },
      { i:2, lvl:1, icon:"🪨", name:"Pic de Pierre",
        desc:"Fait surgir un pic qui bloque la case pour 2 tours.",
        cost:3, range:[1,3], type:"summon", summon:"stonePike", tags:["terrain"] },
    ],
  },

  /* ────────────────────────── 4. AVIARCHE ────────────────────────── */
  {
    id:"aviarche",
    name:"Aviarche",
    tag:"Maître des cieux",
    role:["Distance","Mobilité","Vent"],
    hint:"Gagne de l'Altitude en se déplaçant ; plus il grimpe, plus sa portée augmente.",
    colors:{ primary:"#9ed8ff", secondary:"#2d5a8a", glow:"#cfeaff" },
    base:{ hp:72, souffle:6, pas:4, por:5, mov:4 },
    resource:{ name:"Altitude", max:5, color:"#9ed8ff",
               description:"Gagnée à chaque pas. Dépensée pour pousser les ennemis et étirer la portée." },
    spells:[
      { i:0, lvl:1, icon:"🌬", name:"Bourrasque",
        desc:"Pousse la cible d'1 case et inflige des dégâts.",
        cost:3, range:[1,4], type:"damage", dmg:[7,10], push:1, tags:["vent","contrôle"] },
      { i:1, lvl:1, icon:"🪶", name:"Plume Tranchante",
        desc:"Projectile rapide. Portée +1 par Altitude consommée.",
        cost:3, range:[2,5], type:"damage", dmg:[9,12], tags:["distance","vent"] },
      { i:2, lvl:1, icon:"🕊", name:"Vol Plané",
        desc:"Se déplace de 3 cases dans une direction et gagne 1 Altitude.",
        cost:3, range:[0,0], type:"dash", tags:["mobilité"] },
    ],
  },

  /* ────────────────────────── 5. HÉMOMANCIEN ────────────────────────── */
  {
    id:"hemomancien",
    name:"Hémomancien",
    tag:"Sorcier de sang",
    role:["Sacrifice","Dot","Lien"],
    hint:"Paie ses sorts en PV contre une puissance brute ; les saignements partagent les dégâts.",
    colors:{ primary:"#ff5a6f", secondary:"#7a1626", glow:"#ffa2b1" },
    base:{ hp:105, souffle:5, pas:3, por:3, mov:3 },
    resource:{ name:"Sang", max:100, color:"#ff5a6f",
               description:"Chaque perte de PV alimente la jauge. À pleine jauge, le prochain sort est gratuit." },
    spells:[
      { i:0, lvl:1, icon:"🩸", name:"Saignée",
        desc:"Coûte 5% PV. Inflige des dégâts et pose un saignement 2 tours.",
        cost:2, range:[1,4], type:"damage", dmg:[10,14], hpCost:0.05, tags:["sang","dot"] },
      { i:1, lvl:1, icon:"🔗", name:"Pacte Vermeil",
        desc:"Lie le caster à la cible : 50% des dégâts reçus par l'un sont infligés à l'autre (2 tours).",
        cost:3, range:[1,5], type:"debuff", tags:["sang","lien"] },
      { i:2, lvl:1, icon:"❤‍🔥", name:"Lien de Sang",
        desc:"Convertit 15% de PV en 20 de dégâts directs.",
        cost:3, range:[1,3], type:"damage", dmg:[14,20], hpCost:0.15, tags:["sacrifice"] },
    ],
  },

  /* ────────────────────────── 6. GLACISTE ────────────────────────── */
  {
    id:"glaciste",
    name:"Glaciste",
    tag:"Gardien des glaces",
    role:["Contrôle","Debuff","Glace"],
    hint:"Accumule des Givres sur ses cibles ; à 3 Givres, l'ennemi perd un tour.",
    colors:{ primary:"#a8e0ff", secondary:"#234a7a", glow:"#d7f0ff" },
    base:{ hp:82, souffle:6, pas:3, por:3, mov:3 },
    resource:{ name:"Gel Absolu", max:10, color:"#a8e0ff",
               description:"Augmente à chaque Givre posé. À 10, la prochaine cible touchée est gelée." },
    spells:[
      { i:0, lvl:1, icon:"❄", name:"Givre Mordant",
        desc:"Applique 1 Givre. Dégâts modérés.",
        cost:3, range:[1,4], type:"debuff", dmg:[7,10], tags:["glace"] },
      { i:1, lvl:1, icon:"💎", name:"Sceau de Cristal",
        desc:"Enracine la cible pour 1 tour (ne peut pas bouger).",
        cost:4, range:[1,3], type:"debuff", tags:["contrôle"] },
      { i:2, lvl:1, icon:"🗡", name:"Brise-Glace",
        desc:"Consomme tous les Givres de la cible pour des dégâts supplémentaires.",
        cost:4, range:[1,3], type:"damage", dmg:[12,16], consumes:"frost", tags:["finisher"] },
    ],
  },

  /* ────────────────────────── 7. CHRONARQUE ────────────────────────── */
  {
    id:"chronarque",
    name:"Chronarque",
    tag:"Arpenteur du temps",
    role:["Contrôle","Distance","Temps"],
    hint:"Rejoue son dernier sort à moitié prix ; peut figer le temps d'un allié ou d'un ennemi.",
    colors:{ primary:"#c8a3ff", secondary:"#4a2a8a", glow:"#e0c8ff" },
    base:{ hp:78, souffle:7, pas:3, por:4, mov:3 },
    resource:{ name:"Écho", max:1, color:"#c8a3ff",
               description:"Mémorise votre dernier sort lancé." },
    spells:[
      { i:0, lvl:1, icon:"⏳", name:"Inversion",
        desc:"Dégâts magiques ; la cible revient à sa position d'il y a 1 tour.",
        cost:4, range:[2,5], type:"damage", dmg:[8,12], tags:["temps","contrôle"] },
      { i:1, lvl:1, icon:"🔁", name:"Écho Temporel",
        desc:"Relance votre dernier sort à -50% de Souffle.",
        cost:2, range:[0,0], type:"buff", tags:["temps"] },
      { i:2, lvl:1, icon:"⏸", name:"Stase",
        desc:"Immobilise la cible 1 tour mais la rend invulnérable (utile sur allié !).",
        cost:4, range:[1,4], type:"debuff", tags:["utilitaire"] },
    ],
  },

  /* ────────────────────────── 8. FAUCHEUR ────────────────────────── */
  {
    id:"faucheur",
    name:"Faucheur",
    tag:"Moissonneur d'âmes",
    role:["Mêlée","Finisher","Ombre"],
    hint:"Chaque coup bas stocke une Âme ; les Âmes alimentent les sorts les plus sombres.",
    colors:{ primary:"#8a8aff", secondary:"#1a1a55", glow:"#b4b4ff" },
    base:{ hp:88, souffle:6, pas:3, por:2, mov:3 },
    resource:{ name:"Âmes", max:8, color:"#8a8aff",
               description:"Obtenues en tuant, en recevant de gros dégâts, ou via certains sorts." },
    spells:[
      { i:0, lvl:1, icon:"🌑", name:"Faux d'Ombre",
        desc:"Frappe adjacente. +50% dégâts si la cible est sous 50% PV.",
        cost:3, range:[1,1], type:"damage", dmg:[12,16], exec:0.5, tags:["mêlée","ombre"] },
      { i:1, lvl:1, icon:"☠", name:"Marque Funeste",
        desc:"Si la cible meurt dans les 2 tours, vous gagnez 2 Âmes.",
        cost:2, range:[1,5], type:"debuff", tags:["marque"] },
      { i:2, lvl:1, icon:"🪦", name:"Récolte Macabre",
        desc:"Consomme 2 Âmes pour soigner le caster et infliger des dégâts adjacents.",
        cost:4, range:[0,0], type:"zone", area:"around", dmg:[10,14], consumes:"souls", tags:["soin","zone"] },
    ],
  },

  /* ────────────────────────── 9. BOTANISTE ────────────────────────── */
  {
    id:"botaniste",
    name:"Botaniste",
    tag:"Symbiote végétal",
    role:["Invocation","Zone","Soin"],
    hint:"Fait pousser des plantes qui mûrissent au fil des tours et attaquent de l'intérieur.",
    colors:{ primary:"#7cf2b1", secondary:"#1e6a4a", glow:"#b9ffd5" },
    base:{ hp:84, souffle:6, pas:3, por:3, mov:3 },
    resource:{ name:"Graines", max:5, color:"#7cf2b1",
               description:"Jetées sur le terrain, elles poussent chaque tour pour devenir des plantes combattantes." },
    spells:[
      { i:0, lvl:1, icon:"🌱", name:"Lierre Vorace",
        desc:"Plante une ronce : dégâts progressifs aux ennemis adjacents à elle.",
        cost:3, range:[1,3], type:"summon", summon:"vine", tags:["invocation"] },
      { i:1, lvl:1, icon:"☠🍄", name:"Spore Toxique",
        desc:"Dégâts de poison en zone (croix de 1 case).",
        cost:4, range:[1,4], area:"cross", type:"zone", dmg:[6,9], tags:["zone","poison"] },
      { i:2, lvl:1, icon:"🌿", name:"Sève Régénérante",
        desc:"Soigne un allié et augmente son Souffle de 1 le prochain tour.",
        cost:3, range:[0,4], type:"heal", dmg:[12,16], tags:["soin"] },
    ],
  },

  /* ────────────────────────── 10. PYROLYSTE ────────────────────────── */
  {
    id:"pyrolyste",
    name:"Pyrolyste",
    tag:"Maître de la chaleur",
    role:["Risk & Reward","Zone","Feu"],
    hint:"Accumule de la Chaleur : puissante mais se brûle à pleine jauge. Tout est question de gestion.",
    colors:{ primary:"#ff7a2a", secondary:"#7a1d00", glow:"#ffb47a" },
    base:{ hp:86, souffle:6, pas:3, por:3, mov:3 },
    resource:{ name:"Chaleur", max:100, color:"#ff7a2a",
               description:"Augmente à chaque sort. À 100, le caster subit une Surchauffe." },
    spells:[
      { i:0, lvl:1, icon:"🔥", name:"Flamme Vive",
        desc:"Dégâts modérés. Ajoute 15 Chaleur.",
        cost:3, range:[1,4], type:"damage", dmg:[9,12], heat:15, tags:["feu"] },
      { i:1, lvl:1, icon:"🌡", name:"Surchauffe",
        desc:"Double les dégâts du prochain sort. Ajoute 30 Chaleur.",
        cost:2, range:[0,0], type:"buff", heat:30, tags:["buff","risque"] },
      { i:2, lvl:1, icon:"💧", name:"Refroidissement",
        desc:"Retire 40 Chaleur et soigne légèrement.",
        cost:3, range:[0,0], type:"heal", dmg:[6,10], heat:-40, tags:["gestion"] },
    ],
  },

  /* ────────────────────────── 11. MENTALISTE ────────────────────────── */
  {
    id:"mentaliste",
    name:"Mentaliste",
    tag:"Tisseur de pensées",
    role:["Contrôle","Soutien","Psi"],
    hint:"Pose des Doutes sur le terrain ; les ennemis qui attaquent à travers sont affaiblis.",
    colors:{ primary:"#ffe08a", secondary:"#a87b16", glow:"#fff2b8" },
    base:{ hp:78, souffle:7, pas:3, por:4, mov:3 },
    resource:{ name:"Doutes", max:3, color:"#ffe08a",
               description:"Cases marquées : les ennemis passant dessus perdent 25% de puissance." },
    spells:[
      { i:0, lvl:1, icon:"💭", name:"Lance Mentale",
        desc:"Dégâts psi longue portée. Traverse les ennemis alignés.",
        cost:4, range:[2,6], type:"damage", dmg:[10,14], tags:["psi","ligne"] },
      { i:1, lvl:1, icon:"❓", name:"Confusion",
        desc:"La cible attaque aléatoirement (allié/ennemi) pendant 1 tour.",
        cost:4, range:[1,4], type:"debuff", tags:["contrôle","psi"] },
      { i:2, lvl:1, icon:"🧠", name:"Bouclier Pensé",
        desc:"Pose un Doute sur la case ciblée (3 tours).",
        cost:3, range:[1,4], type:"zone", tags:["terrain"] },
    ],
  },

];

/* -------- Helper: fill future spells with placeholder previews ---------- */
CLASSES.forEach(c=>{
  if (c.spells.length >= 20) return;
  for (let k = c.spells.length; k < 20; k++) {
    c.spells.push({
      i:k, lvl:SPELL_UNLOCK_LEVELS[k],
      icon:"❖", name:`Sort ${k+1}`,
      desc:"Sort de haut niveau — sera dévoilé à mesure de votre ascension.",
      cost:"?", range:"?",
      placeholder:true
    });
  }
});

/* -------- Public helpers -------- */
const ClassAPI = {
  list(){ return CLASSES; },
  byId(id){ return CLASSES.find(c=>c.id===id); },
  starterSpells(classId){
    const c = this.byId(classId);
    return c.spells.filter(s => s.lvl === 1 && !s.placeholder);
  },
  unlockedSpells(classId, lvl){
    const c = this.byId(classId);
    return c.spells.filter(s => !s.placeholder && s.lvl <= lvl);
  },
};
