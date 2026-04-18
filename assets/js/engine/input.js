/* Input manager — unifies touch + mouse. */
const Input = (()=> {
  const listeners = { tap:new Set(), drag:new Set() };
  let stage, rect, down=null, moved=false;

  function attach(canvas){
    stage = canvas;
    const opt = { passive:false };
    stage.addEventListener("pointerdown", onDown, opt);
    stage.addEventListener("pointermove", onMove, opt);
    stage.addEventListener("pointerup", onUp, opt);
    stage.addEventListener("pointercancel", onUp, opt);
    window.addEventListener("resize", refresh);
    refresh();
  }
  function refresh(){ if (stage) rect = stage.getBoundingClientRect(); }

  function pos(e){
    if (!rect) refresh();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function onDown(e){
    e.preventDefault();
    refresh();
    down = { ...pos(e), t:performance.now() };
    moved = false;
    stage.setPointerCapture?.(e.pointerId);
  }
  function onMove(e){
    if (!down) return;
    const p = pos(e);
    const dx = p.x-down.x, dy = p.y-down.y;
    if (Math.hypot(dx,dy) > 8) moved = true;
    listeners.drag.forEach(fn=>fn({ start:down, cur:p, dx, dy }));
  }
  function onUp(e){
    if (!down) return;
    const p = pos(e);
    const dt = performance.now() - down.t;
    if (!moved && dt < 500){
      listeners.tap.forEach(fn=>fn(p));
    }
    down = null;
  }
  return {
    attach,
    onTap(fn){ listeners.tap.add(fn); return ()=>listeners.tap.delete(fn); },
    onDrag(fn){ listeners.drag.add(fn); return ()=>listeners.drag.delete(fn); },
    refresh,
  };
})();
