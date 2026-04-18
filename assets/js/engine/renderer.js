/* ===========================================================
   Renderer — isometric tile drawing with procedural decor.
   Resolution-aware (devicePixelRatio), mobile-first.
   =========================================================== */

const Renderer = (()=> {
  let canvas, ctx, W=0, H=0, dpr=1;
  let tw = 92, th = 46; // tile width / height (iso diamond), runtime-tuned
  let cam = { x:0, y:0 };

  function init(c){
    canvas = c;
    ctx = canvas.getContext("2d", { alpha:false });
    resize();
    window.addEventListener("resize", resize);
  }

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = canvas.clientWidth = window.innerWidth;
    H = canvas.clientHeight = window.innerHeight;
    canvas.width = Math.floor(W*dpr);
    canvas.height = Math.floor(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Pick a tile size based on smallest dim — keeps grid visible on phones.
    const fitW = (W - 24) / 11;        // ~11 tiles across visible
    const fitH = (H - 220) / 9;        // leave room for top/bottom HUD
    const sz = Math.min(fitW, fitH*2); // diamond ratio 2:1
    tw = Math.max(64, Math.min(120, Math.floor(sz)));
    th = Math.floor(tw/2);
  }

  function getTileSize(){ return { tw, th }; }
  function getDims(){ return { W, H }; }

  /* convert grid (gx,gy) → screen coords (px,py) — center of tile */
  function tileToScreen(gx, gy, map){
    const ox = W/2 + cam.x;
    const oy = H*0.42 + cam.y;
    const cx = (map.size.w-1)/2;
    const cy = (map.size.h-1)/2;
    const px = ox + (gx - cx - (gy - cy)) * (tw/2);
    const py = oy + (gx - cx + gy - cy) * (th/2);
    return { x:px, y:py };
  }

  /* convert screen → grid */
  function screenToTile(sx, sy, map){
    const ox = W/2 + cam.x;
    const oy = H*0.42 + cam.y;
    const cx = (map.size.w-1)/2;
    const cy = (map.size.h-1)/2;
    const dx = (sx - ox) / (tw/2);
    const dy = (sy - oy) / (th/2);
    const gx = Math.round((dx + dy) / 2 + cx);
    const gy = Math.round((dy - dx) / 2 + cy);
    return { x:gx, y:gy };
  }

  /* Draw the sky gradient (theme.sky array of colors). */
  function drawSky(theme){
    const g = ctx.createLinearGradient(0,0,0,H);
    const colors = theme.sky || ["#0a0d20","#1a2050","#3050a0"];
    colors.forEach((c,i)=> g.addColorStop(i/(colors.length-1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);
    // distant ambient glow
    const r = ctx.createRadialGradient(W*0.5, H*0.18, 10, W*0.5, H*0.18, Math.max(W,H)*0.7);
    r.addColorStop(0, hexA(theme.palette.ambient || "#ffeed0", 0.18));
    r.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = r;
    ctx.fillRect(0,0,W,H);
  }

  function hexA(hex, a){
    const v = hex.replace("#","");
    const n = parseInt(v.length===3 ? v.split("").map(s=>s+s).join("") : v, 16);
    const r=(n>>16)&255, g=(n>>8)&255, b=n&255;
    return `rgba(${r},${g},${b},${a})`;
  }

  /* Draw a single iso diamond tile. */
  function drawTile(cx, cy, kind, theme, t){
    const p = theme.palette;
    let fill = p.floor, edge = "#000", stroke = "rgba(0,0,0,0.15)";
    if (kind === "_") fill = p.path;
    if (kind === "~") fill = p.water;
    // checker variation
    const variant = ((Math.floor(cx)+Math.floor(cy))%2===0);
    if ((kind === "." || kind === "s" || kind === "m") && variant) fill = p.floor2;

    const tw2 = tw/2, th2 = th/2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - th2);
    ctx.lineTo(cx + tw2, cy);
    ctx.lineTo(cx, cy + th2);
    ctx.lineTo(cx - tw2, cy);
    ctx.closePath();

    // base fill with subtle gradient
    const g = ctx.createLinearGradient(cx, cy-th2, cx, cy+th2);
    g.addColorStop(0, lighten(fill, 0.12));
    g.addColorStop(1, darken(fill, 0.10));
    ctx.fillStyle = g;
    ctx.fill();

    // tile edge (subtle)
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (kind === "~"){
      // animated water shimmer
      const a = 0.18 + 0.08*Math.sin(t*0.003 + cx*0.05 + cy*0.05);
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, tw*0.18, th*0.18, 0, 0, Math.PI*2);
      ctx.fill();
    }
    if (kind === "x"){
      // glowing exit pad
      const a = 0.25 + 0.2*Math.sin(t*0.005 + cx*0.1);
      ctx.fillStyle = `rgba(255,210,122,${a})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - th2*0.7);
      ctx.lineTo(cx + tw2*0.7, cy);
      ctx.lineTo(cx, cy + th2*0.7);
      ctx.lineTo(cx - tw2*0.7, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  function lighten(hex, p){ return mix(hex, "#ffffff", p); }
  function darken(hex, p){ return mix(hex, "#000000", p); }
  function mix(a, b, p){
    const pa = parseInt(a.replace("#",""),16);
    const pb = parseInt(b.replace("#",""),16);
    const ar=(pa>>16)&255, ag=(pa>>8)&255, ab=pa&255;
    const br=(pb>>16)&255, bg=(pb>>8)&255, bb=pb&255;
    const r = Math.round(ar+(br-ar)*p);
    const g = Math.round(ag+(bg-ag)*p);
    const b2 = Math.round(ab+(bb-ab)*p);
    return `rgb(${r},${g},${b2})`;
  }

  /* Draw decor sprites procedurally (no external assets). */
  function drawDecor(type, cx, cy, scale, t){
    const s = scale || 1;
    switch(type){
      case "tree": return drawTree(cx, cy, s, t);
      case "bush": return drawBush(cx, cy, s);
      case "flower": return drawFlower(cx, cy, s, t);
      case "stone": return drawStone(cx, cy, s);
      case "lantern": return drawLantern(cx, cy, s, t);
      case "totem": return drawTotem(cx, cy, s, t);
      case "mushroom": return drawMushroom(cx, cy, s);
      case "shrine": return drawShrine(cx, cy, s, t);
      case "windmill": return drawWindmill(cx, cy, s, t);
      case "hay": return drawHay(cx, cy, s);
    }
  }

  function shadow(cx, cy, w, h){
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + th*0.2, w, h, 0, 0, Math.PI*2);
    ctx.fill();
  }

  function drawTree(cx, cy, s, t){
    shadow(cx, cy, 22*s, 7*s);
    // trunk
    ctx.fillStyle = "#5a3a22";
    ctx.fillRect(cx-4*s, cy-22*s, 8*s, 26*s);
    // canopy (3 puffs, sway with time)
    const sw = Math.sin(t*0.001 + cx)*1.2;
    const puffs = [
      { x:0, y:-46, r:24 },
      { x:-16, y:-36, r:18 },
      { x:16, y:-36, r:18 },
    ];
    puffs.forEach(p=>{
      const grad = ctx.createRadialGradient(cx+p.x*s, cy+p.y*s, 4, cx+p.x*s, cy+p.y*s, p.r*s);
      grad.addColorStop(0, "#7ed27a");
      grad.addColorStop(1, "#2a5a3a");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx+p.x*s + sw, cy+p.y*s, p.r*s, p.r*0.85*s, 0, 0, Math.PI*2);
      ctx.fill();
    });
  }

  function drawBush(cx, cy, s){
    shadow(cx, cy, 18*s, 5*s);
    const grad = ctx.createRadialGradient(cx, cy-10*s, 4, cx, cy-10*s, 18*s);
    grad.addColorStop(0, "#a8d98a");
    grad.addColorStop(1, "#3a6a3a");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy-8*s, 18*s, 12*s, 0, 0, Math.PI*2);
    ctx.fill();
  }

  function drawFlower(cx, cy, s, t){
    const sw = Math.sin(t*0.002 + cx)*1.5;
    ctx.strokeStyle = "#3a6a3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx+sw, cy-8*s, cx+sw, cy-14*s);
    ctx.stroke();
    ctx.fillStyle = "#ff8aa1";
    ctx.beginPath();
    ctx.arc(cx+sw, cy-14*s, 4*s, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = "#ffd27a";
    ctx.beginPath();
    ctx.arc(cx+sw, cy-14*s, 1.5*s, 0, Math.PI*2);
    ctx.fill();
  }

  function drawStone(cx, cy, s){
    shadow(cx, cy, 16*s, 6*s);
    const grad = ctx.createRadialGradient(cx-6*s, cy-12*s, 2, cx, cy-6*s, 18*s);
    grad.addColorStop(0, "#bcc4d2");
    grad.addColorStop(1, "#5a6478");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy-6*s, 14*s, 9*s, 0, 0, Math.PI*2);
    ctx.fill();
  }

  function drawLantern(cx, cy, s, t){
    // post
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(cx-2*s, cy-22*s, 4*s, 24*s);
    // glow
    const gv = 0.6 + 0.25*Math.sin(t*0.005 + cx);
    const glow = ctx.createRadialGradient(cx, cy-26*s, 1, cx, cy-26*s, 24*s);
    glow.addColorStop(0, `rgba(255,210,122,${gv})`);
    glow.addColorStop(1, "rgba(255,210,122,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy-26*s, 24*s, 0, Math.PI*2);
    ctx.fill();
    // head
    ctx.fillStyle = "#1a1208";
    ctx.fillRect(cx-5*s, cy-30*s, 10*s, 8*s);
    ctx.fillStyle = `rgba(255,235,180,${gv})`;
    ctx.fillRect(cx-3*s, cy-28*s, 6*s, 4*s);
  }

  function drawTotem(cx, cy, s, t){
    shadow(cx, cy, 18*s, 6*s);
    // stack of 3 stones
    const heights = [22, 16, 12];
    let yy = cy;
    heights.forEach((h, i)=>{
      const w = (18 - i*2)*s;
      const grad = ctx.createLinearGradient(cx, yy-h*s, cx, yy);
      grad.addColorStop(0, "#c4ccd6");
      grad.addColorStop(1, "#6a7488");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, yy - h*s/2, w, h*s/2, 0, 0, Math.PI*2);
      ctx.fill();
      yy -= h*s;
    });
    // ember on top
    const a = 0.5 + 0.4*Math.sin(t*0.006);
    ctx.fillStyle = `rgba(122,215,255,${a})`;
    ctx.beginPath();
    ctx.arc(cx, yy - 2*s, 5*s, 0, Math.PI*2);
    ctx.fill();
  }

  function drawMushroom(cx, cy, s){
    shadow(cx, cy, 12*s, 4*s);
    ctx.fillStyle = "#e8e1c9";
    ctx.fillRect(cx-2*s, cy-6*s, 4*s, 6*s);
    const grad = ctx.createRadialGradient(cx, cy-8*s, 1, cx, cy-8*s, 12*s);
    grad.addColorStop(0, "#c8a3ff");
    grad.addColorStop(1, "#5c3aa0");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy-8*s, 12*s, 7*s, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = "#fff8f0";
    [[-4,-9],[2,-11],[5,-7]].forEach(([dx,dy])=>{
      ctx.beginPath();
      ctx.arc(cx+dx*s, cy+dy*s, 1.2*s, 0, Math.PI*2);
      ctx.fill();
    });
  }

  function drawShrine(cx, cy, s, t){
    shadow(cx, cy, 22*s, 7*s);
    // base
    const grad = ctx.createLinearGradient(cx, cy-30*s, cx, cy);
    grad.addColorStop(0, "#e8e1c9");
    grad.addColorStop(1, "#7a6c52");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx-14*s, cy);
    ctx.lineTo(cx+14*s, cy);
    ctx.lineTo(cx+10*s, cy-8*s);
    ctx.lineTo(cx-10*s, cy-8*s);
    ctx.closePath();
    ctx.fill();
    // pillar
    ctx.fillRect(cx-8*s, cy-26*s, 16*s, 18*s);
    // top dome with rune glow
    ctx.fillStyle = "#5c3aa0";
    ctx.beginPath();
    ctx.arc(cx, cy-26*s, 10*s, Math.PI, 0);
    ctx.fill();
    const a = 0.5 + 0.4*Math.sin(t*0.004);
    ctx.fillStyle = `rgba(200,163,255,${a})`;
    ctx.beginPath();
    ctx.arc(cx, cy-22*s, 4*s, 0, Math.PI*2);
    ctx.fill();
  }

  function drawWindmill(cx, cy, s, t){
    shadow(cx, cy, 22*s, 7*s);
    ctx.fillStyle = "#e8e1c9";
    ctx.beginPath();
    ctx.moveTo(cx-14*s, cy);
    ctx.lineTo(cx+14*s, cy);
    ctx.lineTo(cx+8*s, cy-40*s);
    ctx.lineTo(cx-8*s, cy-40*s);
    ctx.closePath();
    ctx.fill();
    // door
    ctx.fillStyle = "#7a3a1a";
    ctx.fillRect(cx-3*s, cy-12*s, 6*s, 12*s);
    // sails
    ctx.save();
    ctx.translate(cx, cy-40*s);
    ctx.rotate(t*0.001);
    for (let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);
      ctx.fillStyle = "#fff8f0";
      ctx.fillRect(-2*s, 0, 4*s, 26*s);
    }
    ctx.restore();
  }

  function drawHay(cx, cy, s){
    shadow(cx, cy, 18*s, 6*s);
    const grad = ctx.createRadialGradient(cx, cy-10*s, 1, cx, cy-10*s, 16*s);
    grad.addColorStop(0, "#ffd27a");
    grad.addColorStop(1, "#a07a2a");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy-8*s, 16*s, 11*s, 0, 0, Math.PI*2);
    ctx.fill();
  }

  /* Character (player or monster) — simple chibi silhouette w/ class colors. */
  function drawCharacter(cx, cy, char, t){
    shadow(cx, cy, 18, 6);
    const c = char.colors || { primary:"#fff", secondary:"#222", glow:"#fff" };
    // body
    const bob = Math.sin(t*0.004 + cx*0.01) * 1.5;
    const baseY = cy - 30 + bob;
    // glow aura
    const aura = ctx.createRadialGradient(cx, baseY+10, 4, cx, baseY+10, 36);
    aura.addColorStop(0, hexA(c.glow, 0.45));
    aura.addColorStop(1, hexA(c.glow, 0));
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(cx, baseY+10, 36, 0, Math.PI*2); ctx.fill();
    // legs
    ctx.fillStyle = c.secondary;
    ctx.fillRect(cx-8, baseY+10, 6, 14);
    ctx.fillRect(cx+2, baseY+10, 6, 14);
    // body
    const grad = ctx.createLinearGradient(cx, baseY-4, cx, baseY+18);
    grad.addColorStop(0, c.primary);
    grad.addColorStop(1, c.secondary);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx-12, baseY-4, 24, 22, 6) : ctx.rect(cx-12, baseY-4, 24, 22);
    ctx.fill();
    // head
    ctx.fillStyle = "#f1d9b8";
    ctx.beginPath(); ctx.arc(cx, baseY-12, 9, 0, Math.PI*2); ctx.fill();
    // hair shadow
    ctx.fillStyle = c.secondary;
    ctx.beginPath();
    ctx.arc(cx, baseY-15, 9, Math.PI*1.05, Math.PI*1.95);
    ctx.fill();
    // eyes
    ctx.fillStyle = "#0a0d20";
    ctx.fillRect(cx-3, baseY-12, 1.5, 2);
    ctx.fillRect(cx+1.5, baseY-12, 1.5, 2);
    // name + lvl tag if char.label
    if (char.label){
      ctx.font = "700 11px Trebuchet MS";
      ctx.textAlign = "center";
      const w = ctx.measureText(char.label).width + 10;
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(cx-w/2, baseY-32, w, 14);
      ctx.fillStyle = "#fff";
      ctx.fillText(char.label, cx, baseY-22);
    }
    // hp bar (combat only)
    if (char.hp != null && char.maxHp){
      const w = 28, h = 4;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(cx-w/2, baseY+26, w, h);
      const r = Math.max(0, char.hp/char.maxHp);
      ctx.fillStyle = "#ff8a9c";
      ctx.fillRect(cx-w/2, baseY+26, w*r, h);
    }
  }

  /* Cell highlights (range, movement, hover). */
  function highlightCell(cx, cy, color, alpha=0.35){
    const tw2=tw/2, th2=th/2;
    ctx.beginPath();
    ctx.moveTo(cx, cy-th2);
    ctx.lineTo(cx+tw2, cy);
    ctx.lineTo(cx, cy+th2);
    ctx.lineTo(cx-tw2, cy);
    ctx.closePath();
    ctx.fillStyle = hexA(color, alpha);
    ctx.fill();
    ctx.strokeStyle = hexA(color, 0.8);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /* Edge arrows on exit cells */
  function drawEdgeArrow(cx, cy, dir, t){
    const a = 0.6 + 0.4*Math.sin(t*0.006);
    ctx.save();
    ctx.translate(cx, cy);
    if (dir==="north") ctx.rotate(-Math.PI/2);
    if (dir==="east") ctx.rotate(0);
    if (dir==="south") ctx.rotate(Math.PI/2);
    if (dir==="west") ctx.rotate(Math.PI);
    ctx.fillStyle = `rgba(255,210,122,${a})`;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* Public API */
  return {
    init, resize, getTileSize, getDims,
    tileToScreen, screenToTile,
    drawSky, drawTile, drawDecor, drawCharacter, highlightCell, drawEdgeArrow,
    hexA, lighten, darken,
    get ctx(){ return ctx; },
    get cam(){ return cam; },
  };
})();
