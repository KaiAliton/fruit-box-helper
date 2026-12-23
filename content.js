(() => {
  "use strict";
  const button = document.createElement("button");
  button.textContent = "Fruit Box: solve";
  button.title = "Start a new round and solve it; click again to stop";
  Object.assign(button.style, { position: "fixed", top: "12px", right: "12px", zIndex: "2147483647", padding: "10px 14px", background: "#273b29", color: "white", border: "1px solid white", borderRadius: "6px", cursor: "pointer", font: "14px sans-serif" });
  document.body.appendChild(button);
  const targetInput = document.createElement("input");
  Object.assign(targetInput, { type: "number", min: "1", max: "119", step: "0.1", placeholder: "Target s", title: "Target clear time in seconds (best effort; short targets may be missed); leave blank for default pace" });
  Object.assign(targetInput.style, { position: "fixed", top: "12px", right: "150px", width: "80px", padding: "10px", zIndex: "2147483647" });
  document.body.appendChild(targetInput);
  let roundStartedAt = 0;
  document.addEventListener("click", e => { const t = e.target instanceof Element && e.target.closest("button"); if (t && !t.disabled && ["Start challenge", "Start 120s round", "Play again", "New board"].includes(t.textContent.trim())) roundStartedAt = performance.now(); }, true);
  let running = false;
  let cancelled = false;
  const pause = ms => ms === 1 && globalThis.scheduler?.postTask ? globalThis.scheduler.postTask(() => {}, { priority: "background" }) : new Promise(resolve => setTimeout(resolve, ms));
  const gameButton = label => [...document.querySelectorAll("button")].find(b => b !== button && b.textContent.trim() === label && !b.disabled);
  document.addEventListener("click", e => { const target = e.target.closest("button"); if (e.isTrusted && target?.textContent.trim() === "Start challenge" && !target.disabled) setTimeout(() => { if (!running) button.click(); }, 500); });
  button.addEventListener("click", async event => {
    if (running) { cancelled = true; button.textContent = "Stopping…"; return; }
    const targetSeconds = targetInput.value === "" ? 0 : Number(targetInput.value);
    if (targetInput.value !== "" && (!Number.isFinite(targetSeconds) || targetSeconds < 1 || targetSeconds > 119)) { alert("Enter a target from 1 to 119 seconds."); return; }
    running = true;
    cancelled = false;
    button.textContent = "Fruit Box: stop";
    try {
    if (event.isTrusted) {
      const start = gameButton("Play again") || gameButton("Start 120s round");
      if (start) start.click();
      else {
        gameButton("New board")?.click();
        await pause(200);
        if (gameButton("Keep this round")) gameButton("New board")?.click();
      }
      await pause(targetSeconds && targetSeconds < 3 ? 100 : 500);
    }
      const canvas = document.querySelector("canvas");
      if (!canvas) throw new Error("Start a game first");
      const key = Object.keys(canvas).find(k => k.startsWith("__reactFiber"));
      if (!key) throw new Error("Game internals not found");
      let game, element;
      for (let f = canvas[key]; f; f = f.return) {
        if (!element && f.stateNode instanceof Element) {
          const pkey = Object.keys(f.stateNode).find(k => k.startsWith("__reactProps"));
          const p = f.stateNode[pkey];
          if (p && p.onPointerDown && p.onPointerMove && p.onPointerUp) element = f.stateNode;
        }
        for (let h = f.memoizedState; h && typeof h === "object"; h = h.next) {
          const classic = h.memoizedState?.rounds?.classic;
          if (!game && classic?.game?.solution) game = classic.game;
        }
      }
      if (!element || !game?.solution) throw Error("Game not found");
      const board = game.board;
      const values = board.map(c => c.value);
      const remaining = game.solution.slice(), plan = [];
      const cells = s => board.filter(c => c.row >= s.top && c.row < s.bottom && c.column >= s.left && c.column < s.right);
      while (remaining.length) {
        const i = remaining.findIndex(m => cells(m.selection).reduce((sum, c) => sum + values[c.id], 0) === 10);
        if (i < 0) break;
        const move = remaining.splice(i, 1)[0];
        cells(move.selection).forEach(c => { values[c.id] = 0; });
        plan.push(move);
      }
      if (!plan.length) throw Error("No valid moves found");
      gameButton("Resume")?.click();
      await pause(50);
      for (const move of plan) {
        if (cancelled) break;
        if (targetSeconds && move === plan[plan.length - 1]) { while (!cancelled && performance.now() < roundStartedAt + targetSeconds * 1000 + 120) await pause(Math.min(50, Math.max(1, roundStartedAt + targetSeconds * 1000 + 120 - performance.now()))); if (cancelled) break; }
        const s = move.selection, r = element.getBoundingClientRect();
        const k = Object.keys(element).find(x => x.startsWith("__reactProps"));
        if (targetSeconds && targetSeconds < 3) { const own = Object.hasOwn(element, "setPointerCapture"), capture = element.setPointerCapture; element.setPointerCapture = () => {}; const send = (type, col, row) => { const p = element[k], fake = type === "pointerdown" ? p : { ...p, onPointerDown: p[type === "pointermove" ? "onPointerMove" : "onPointerUp"] }; element[k] = fake; try { element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + col * r.width / 17, clientY: r.top + row * r.height / 10, pointerId: 1, buttons: type === "pointerup" ? 0 : 1 })); } finally { if (element[k] === fake) element[k] = p; } }; try { send("pointerdown", s.left + 0.1, s.top + 0.1); await Promise.resolve(); send("pointermove", s.right - 0.1, s.bottom - 0.1); await Promise.resolve(); send("pointerup", s.right - 0.1, s.bottom - 0.1); } finally { if (own) element.setPointerCapture = capture; else delete element.setPointerCapture; } } else { const event = (col, row) => ({ clientX: r.left + col * r.width / 17, clientY: r.top + row * r.height / 10, pointerId: 1, currentTarget: { setPointerCapture() {} } }); element[k].onPointerDown(event(s.left + 0.1, s.top + 0.1)); await pause(targetSeconds ? 4 : 12.5); element[k].onPointerMove(event(s.right - 0.1, s.bottom - 0.1)); await pause(targetSeconds ? 4 : 12.5); element[k].onPointerUp(event(s.right - 0.1, s.bottom - 0.1)); await pause(targetSeconds ? 4 : 12.5); }
      }
      if (cancelled) gameButton("Pause")?.click();
      if (!cancelled) { await pause(100); if (!gameButton("Play again")) throw new Error("Not all apples cleared; try a slower target."); }
      button.textContent = cancelled ? "Fruit Box: stopped" : "Fruit Box: done";
    } catch (error) {
      gameButton("Pause")?.click();
      button.textContent = "Fruit Box: solve";
      alert("Fruit Box Helper: " + error.message);
    } finally {
      running = false;
    }
  });
})();