/* ===========================================================
   FX — particles & ambient effects (pollen, fireflies, petals).
   Also exposes floatText() to spawn DOM-based floating numbers.
   =========================================================== */

const FX = (()=> {
  let parts = [];
  let lastSpawn = 0;

  function ensureWeather(theme){
    const W = window.innerWidth, H = window.innerHeight;
    if (parts.length < 60){
      while (parts.length < 60){
        parts.push(spawn(theme.weather, W, H));
      }
    }
  }

  function spawn(kind, W, H){
    const x = Math.random()*W;
    const y = Math.random()*H;
    if (kind === "pollen"){
      return { kind, x, y, vx:0.1+Math.random()*0.3, vy:-0.1+Math.random()*0.05,
               r:1+Math.random()*1.6, c:"#ffe9a8", a:0.5+Math.random()*0.4, ph:Math.random()*6 };
    }
    if (kind === "fireflies"){
      return { kind, x, y, vx:(Math.random()-0.5)*0.3, vy:(Math.random()-0.5)*0.2,
               r:1+Math.random()*1.4, c:"#fff39a", a:0.6, ph:Math.random()*6 };
    }
    if (kind === "petals"){
      return { kind, x, y, vx:0.4+Math.random()*0.7, vy:0.1+Math.random()*0.3,
               r:2+Math.random()*1.8, c:"#ffb0c4", a:0.7, ph:Math.random()*6 };
    }
    return { kind:"none", x, y, vx:0, vy:0, r:1, c:"#fff", a:0.5 };
  }

  function tick(ctx, theme, t){
    if (!theme.weather) return;
    ensureWeather(theme);
    const W = window.innerWidth, H = window.innerHeight;
    parts.forEach(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.ph += 0.04;
      if (p.kind === "fireflies"){
        p.x += Math.sin(p.ph)*0.4;
        p.y += Math.cos(p.ph*0.7)*0.4;
        const a = 0.4 + 0.5*Math.sin(p.ph*1.7);
        ctx.fillStyle = `rgba(255,243,154,${a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r*1.6, 0, Math.PI*2); ctx.fill();
      } else if (p.kind === "petals"){
        ctx.fillStyle = `rgba(255,176,196,${p.a})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ph);
        ctx.beginPath();
        ctx.ellipse(0,0,p.r*1.2, p.r*0.6, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(255,233,168,${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
      }
      if (p.x < -10 || p.x > W+10 || p.y < -10 || p.y > H+10){
        Object.assign(p, spawn(theme.weather, W, H));
        if (p.kind === "petals"){ p.x = -10; p.y = Math.random()*H*0.6; }
        else if (p.kind === "pollen"){ p.x = Math.random()*W; p.y = H+10; }
      }
    });
  }

  /* Spell impact ring */
  const rings = [];
  function ring(x, y, color){ rings.push({x,y,color,t:0,life:30}); }
  function tickRings(ctx){
    for (let i=rings.length-1;i>=0;i--){
      const r = rings[i];
      r.t++;
      const k = r.t/r.life;
      const rad = 8 + k*46;
      ctx.strokeStyle = `rgba(${hex2rgb(r.color)},${1-k})`;
      ctx.lineWidth = 3 - 2*k;
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI*2); ctx.stroke();
      if (r.t >= r.life) rings.splice(i,1);
    }
  }
  function hex2rgb(hex){
    const v = hex.replace("#","");
    const n = parseInt(v.length===3 ? v.split("").map(s=>s+s).join("") : v, 16);
    return `${(n>>16)&255},${(n>>8)&255},${n&255}`;
  }

  /* DOM float text */
  function floatText(x, y, text, kind="hp"){
    const el = document.createElement("div");
    el.className = "float-dmg "+kind;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.textContent = text;
    document.getElementById("overlay-layer").appendChild(el);
    setTimeout(()=>el.remove(), 1100);
  }

  function clear(){ parts = []; rings.length = 0; }

  return { tick, tickRings, ring, floatText, clear };
})();
