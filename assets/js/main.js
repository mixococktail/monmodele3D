/* Main bootstrap. */
(function(){
  function boot(){
    const stage = document.getElementById("stage");
    Renderer.init(stage);
    Input.attach(stage);
    HUD.mount();

    // Tap routing per scene
    Input.onTap(p=>{
      if (G.scene === "exploration") Exploration.onTap(p);
      else if (G.scene === "combat") Combat.onTap(p);
    });

    // Boot fade
    const bootEl = document.getElementById("boot");
    setTimeout(()=>{
      bootEl.style.transition = "opacity .4s ease";
      bootEl.style.opacity = "0";
      setTimeout(()=>{
        bootEl.remove();
        document.getElementById("game").hidden = false;
        Renderer.resize();
        // No save: go to class select. Saved game: resume into exploration.
        const saved = Save.read();
        if (saved && saved.player){
          G.player = saved.player;
          G.map = saved.map || "tuto_aube";
          G.pos = saved.pos || MapAPI.spawnOf(MapAPI.get(G.map));
          G.tutorial = saved.tutorial || { step:0, done:false };
          Exploration.enter(G.map);
        } else {
          ClassSelect.show();
        }
      }, 400);
    }, 1500);

    // Prevent context menu / pinch-zoom on mobile
    document.addEventListener("contextmenu", e=>e.preventDefault());
    document.addEventListener("gesturestart", e=>e.preventDefault());
    document.addEventListener("touchmove", e=>{ if (e.touches.length>1) e.preventDefault(); }, {passive:false});
  }

  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
