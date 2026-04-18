/* Class selection scene — swipeable carousel of 11 classes. */
const ClassSelect = (()=> {
  let root, idx = 0, raf, prevCanvas;

  function show(){
    G.scene = "classSelect";
    HUD.redraw();
    root = document.createElement("div");
    root.id = "class-select";
    root.innerHTML = `
      <header>
        <h2>CHOISIS TA VOIE</h2>
        <div class="sub">11 ARCHÉTYPES • 220 SORTS À DÉBLOQUER</div>
      </header>
      <div class="class-stage">
        <div class="class-portrait">
          <canvas id="cs-portrait"></canvas>
          <div class="role"></div>
          <div class="meta">
            <div class="tag"></div>
            <h3></h3>
            <p></p>
          </div>
        </div>
        <div class="class-spells"></div>
      </div>
      <div class="class-picker">
        <button class="arrow" id="cs-prev">‹</button>
        <div class="dots"></div>
        <button class="arrow" id="cs-next">›</button>
      </div>
      <div class="confirm-row">
        <button class="btn ghost" id="cs-spellbook">Voir les 20 sorts</button>
        <button class="btn primary" id="cs-confirm">Commencer l'aventure</button>
      </div>
    `;
    document.getElementById("ui-layer").appendChild(root);
    prevCanvas = document.getElementById("cs-portrait");
    sizePortrait();
    window.addEventListener("resize", sizePortrait);

    root.querySelector("#cs-prev").addEventListener("click", ()=>set(idx-1));
    root.querySelector("#cs-next").addEventListener("click", ()=>set(idx+1));
    root.querySelector("#cs-confirm").addEventListener("click", confirm);
    root.querySelector("#cs-spellbook").addEventListener("click", showAllSpells);

    // swipe on portrait
    let sx=null;
    prevCanvas.addEventListener("pointerdown", e=>{ sx = e.clientX; });
    prevCanvas.addEventListener("pointerup", e=>{
      if (sx==null) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40) set(idx + (dx<0?1:-1));
      sx = null;
    });

    set(0);
    loop();
  }

  function sizePortrait(){
    if (!prevCanvas) return;
    const r = prevCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    prevCanvas.width = Math.floor(r.width*dpr);
    prevCanvas.height = Math.floor(r.height*dpr);
    const ctx = prevCanvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function set(n){
    const list = ClassAPI.list();
    idx = ((n % list.length)+list.length)%list.length;
    const c = list[idx];

    // dots
    const dots = root.querySelector(".dots");
    dots.innerHTML = list.map((_,i)=>`<span class="dot ${i===idx?"on":""}"></span>`).join("");

    // role chips
    const roles = root.querySelector(".role");
    roles.innerHTML = c.role.map((r,i)=>`<span class="role-chip ${i===0?"gold":""}">${r}</span>`).join("");

    // meta
    root.querySelector(".meta .tag").textContent = c.tag;
    root.querySelector(".meta h3").textContent = c.name;
    root.querySelector(".meta p").textContent = c.hint;

    // spells (3 starters)
    const spells = ClassAPI.starterSpells(c.id);
    root.querySelector(".class-spells").innerHTML = spells.map(s=>`
      <div class="spell-card">
        <div class="ic">${s.icon}</div>
        <div class="nm">${s.name}</div>
        <div class="ds">${s.desc}</div>
      </div>
    `).join("");
  }

  function loop(){
    if (G.scene !== "classSelect") return;
    drawPortrait();
    raf = requestAnimationFrame(loop);
  }

  function drawPortrait(){
    if (!prevCanvas) return;
    const ctx = prevCanvas.getContext("2d");
    const W = prevCanvas.clientWidth, H = prevCanvas.clientHeight;
    const c = ClassAPI.list()[idx];
    const t = performance.now();

    // background gradient using class colors
    const g = ctx.createRadialGradient(W*0.5, H*0.55, 20, W*0.5, H*0.55, Math.max(W,H));
    g.addColorStop(0, c.colors.glow);
    g.addColorStop(0.4, c.colors.primary);
    g.addColorStop(1, "#06070f");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);

    // mystic rune ring
    ctx.save();
    ctx.translate(W*0.5, H*0.55);
    ctx.rotate(t*0.0003);
    ctx.strokeStyle = `rgba(255,255,255,0.18)`;
    ctx.lineWidth = 2;
    for (let i=0;i<3;i++){
      ctx.beginPath();
      ctx.arc(0,0, 90 - i*20, 0, Math.PI*2);
      ctx.stroke();
    }
    for (let i=0;i<8;i++){
      const a = (i/8)*Math.PI*2;
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath();
      ctx.arc(Math.cos(a)*90, Math.sin(a)*90, 2, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();

    // floating motes
    for (let i=0;i<24;i++){
      const a = (t*0.001 + i*0.7) % (Math.PI*2);
      const x = W*0.5 + Math.cos(a + i)*120 * Math.sin(t*0.0006 + i);
      const y = H*0.55 + Math.sin(a + i)*70  * Math.cos(t*0.0007 + i);
      ctx.fillStyle = Renderer.hexA(c.colors.glow, 0.5);
      ctx.beginPath(); ctx.arc(x,y,1.5,0,Math.PI*2); ctx.fill();
    }

    // central character silhouette
    ctx.save();
    ctx.translate(W*0.5, H*0.62);
    const bob = Math.sin(t*0.002)*4;
    ctx.translate(0, bob);

    // aura
    const aura = ctx.createRadialGradient(0, -10, 4, 0, -10, 110);
    aura.addColorStop(0, Renderer.hexA(c.colors.glow, 0.55));
    aura.addColorStop(1, Renderer.hexA(c.colors.glow, 0));
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -10, 110, 0, Math.PI*2); ctx.fill();

    // body
    const grad = ctx.createLinearGradient(0,-60,0,60);
    grad.addColorStop(0, c.colors.primary);
    grad.addColorStop(1, c.colors.secondary);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-32, 60);
    ctx.lineTo(32, 60);
    ctx.lineTo(28, -10);
    ctx.lineTo(20, -28);
    ctx.lineTo(-20, -28);
    ctx.lineTo(-28, -10);
    ctx.closePath();
    ctx.fill();
    // collar
    ctx.fillStyle = c.colors.glow;
    ctx.fillRect(-20, -30, 40, 4);
    // head
    ctx.fillStyle = "#f1d9b8";
    ctx.beginPath(); ctx.arc(0, -42, 22, 0, Math.PI*2); ctx.fill();
    // hair
    ctx.fillStyle = c.colors.secondary;
    ctx.beginPath(); ctx.arc(0, -50, 22, Math.PI*1.05, Math.PI*1.95); ctx.fill();
    // eyes
    ctx.fillStyle = "#0a0d20";
    ctx.fillRect(-7, -42, 3, 4);
    ctx.fillRect(4,  -42, 3, 4);
    // mouth (subtle)
    ctx.fillRect(-3, -32, 6, 1);
    // weapon hint (vertical staff/sword)
    ctx.strokeStyle = c.colors.glow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(36, -50); ctx.lineTo(46, 60);
    ctx.stroke();
    // glowing top
    ctx.fillStyle = c.colors.glow;
    ctx.beginPath(); ctx.arc(36, -52, 6, 0, Math.PI*2); ctx.fill();

    ctx.restore();
  }

  function confirm(){
    const c = ClassAPI.list()[idx];
    G.player = makePlayer(c.id);
    cancelAnimationFrame(raf);
    root.remove();
    Save.write();
    Exploration.enter("tuto_aube", { tutorial:true });
  }

  function showAllSpells(){
    const c = ClassAPI.list()[idx];
    // temp fake player for preview
    if (!G.player) G.player = makePlayer(c.id);
    else G.player.classId = c.id;
    SpellBook.open();
  }

  return { show };
})();
