(() => {
  "use strict";
  const root = document.querySelector("#advanced-labs");
  if (!root) return;
  const $ = id => {
    const node = document.getElementById(id);
    if (!node) throw new Error("交互实验室缺少元素：" + id);
    return node;
  };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => media.matches || document.documentElement.dataset.reducedMotion === "true";
  const labs = new Map([...root.querySelectorAll("[data-fx]")].map(node => [node.dataset.fx, node]));
  const good = key => labs.get(key).dataset.quality === "good";
  const resets = new Map();
  const visible = new WeakMap();
  const active = new Set();
  const springs = [];
  const demos = new Map();
  let frame = 0;
  let lastTime = 0;

  // One bounded scheduler; no frame work remains once every spring has settled.
  function schedule() {
    if (!frame && active.size && !document.hidden) {
      // A new burst starts with one normal frame, not elapsed idle time.
      if (lastTime === 0) lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(time) {
    frame = 0;
    const dt = Math.min((time - lastTime) / 1000 || 1 / 60, 1 / 30);
    lastTime = time;
    for (const spring of [...active]) {
      if (reduced() || visible.get(spring.lab) === false) {
        spring.snap();
        continue;
      }
      let resting = true;
      for (let i = 0; i < spring.value.length; i++) {
        const acceleration = (spring.target[i] - spring.value[i]) * 220 - spring.velocity[i] * 24;
        spring.velocity[i] += acceleration * dt;
        spring.value[i] += spring.velocity[i] * dt;
        if (Math.abs(spring.target[i] - spring.value[i]) > .01 || Math.abs(spring.velocity[i]) > .03) resting = false;
      }
      if (resting) spring.snap();
      else spring.render(spring.value);
    }
    if (!active.size) lastTime = 0;
    schedule();
  }
  function makeSpring(key, initial, render) {
    const spring = {
      lab: labs.get(key), value: [...initial], target: [...initial], velocity: initial.map(() => 0), render,
      set(values, immediate = false) {
        this.target = [...values];
        if (immediate || reduced() || document.hidden || visible.get(this.lab) === false) this.snap();
        else { active.add(this); schedule(); }
      },
      snap() {
        this.value = [...this.target]; this.velocity.fill(0); active.delete(this); this.render(this.value);
      }
    };
    springs.push(spring); render(initial);
    return spring;
  }
  function cancelDemo(key) {
    const demo = demos.get(key);
    if (demo) { demo.forEach(clearTimeout); demos.delete(key); }
  }
  function sequence(key, steps) {
    cancelDemo(key);
    if (reduced()) {
      steps[steps.length - 1][1]();
      labs.get(key).querySelector(".fx-live").textContent = "已启用减少动态效果；显示最终状态，仍可使用参数与键盘操作。";
      return;
    }
    const timers = steps.map(([delay, action], index) => setTimeout(() => {
      if (!document.hidden && visible.get(labs.get(key)) !== false) action();
      if (index === steps.length - 1) demos.delete(key);
    }, delay));
    demos.set(key, timers);
  }
  function bindRange(id, suffix, change, divisor = 1) {
    const input = $(id);
    const refresh = () => {
      const value = Number(input.value) / divisor;
      $(id + "-value").textContent = (divisor === 100 ? value.toFixed(2) : value) + suffix;
      change(value);
    };
    input.addEventListener("input", () => {
      // A manual parameter change owns the result from this point onward.
      cancelDemo(input.closest("[data-fx]").dataset.fx);
      refresh();
    });
    return refresh;
  }
  const badNotes = {
    liquid: "问题示例：没有桥接，状态球直接跳到终点，空间关系突然改变。",
    rubber: "问题示例：倾角绑定位置而非速度，越界直接截断，反馈互相矛盾。",
    magnetic: "问题示例：整个区域都生硬追随，位移过大，按钮位置变得难以预期。",
    dock: "问题示例：只放大最近的一个图标，跨越中线时大小突然换手。",
    archive: "问题示例：短距离滑动也会提交，没有阈值预告，行高突然消失。",
    titanium: "问题示例：倾角过大、高光反向而且太强，光线与材质缺少一致关系。"
  };
  for (const [key, lab] of labs) {
    const note = lab.querySelector(".fx-mode-note");
    const goodNote = note.textContent;
    lab.querySelectorAll("[data-fx-quality]").forEach(button => button.addEventListener("click", () => {
      cancelDemo(key);
      lab.dataset.quality = button.dataset.fxQuality;
      lab.querySelectorAll("[data-fx-quality]").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
      note.textContent = good(key) ? goodNote : badNotes[key];
      resets.get(key)?.();
    }));
  }

  // Liquid geometry is kept separate from the crisp text layer.
  let liquidSeparated = false;
  const liquid = makeSpring("liquid", [0], ([progress]) => {
    const x = 315 + Number($("fx-liquid-distance").value) * progress;
    $("fx-liquid-ball").setAttribute("cx", x);
    $("fx-liquid-symbol").setAttribute("x", x);
  });
  function liquidState() {
    $("fx-liquid-toggle").setAttribute("aria-pressed", String(liquidSeparated));
    $("fx-liquid-toggle").textContent = liquidSeparated ? "融合回主胶囊" : "分离状态球";
    $("fx-liquid-status").textContent = liquidSeparated ? "已分离：次级状态独立显示，仍与主任务相关。" : "已融合：次级状态收纳在胶囊内。";
    liquid.set([liquidSeparated ? 1 : 0], !good("liquid"));
  }
  $("fx-liquid-toggle").addEventListener("click", () => { liquidSeparated = !liquidSeparated; liquidState(); });
  const refreshLiquidDistance = bindRange("fx-liquid-distance", "px", () => liquidState());
  const refreshLiquidSoftness = bindRange("fx-liquid-softness", "", value => $("fx-goo-blur").setAttribute("stdDeviation", value));
  $("fx-liquid-reset").addEventListener("click", () => {
    liquidSeparated = false;
    $("fx-liquid-distance").value = "96";
    $("fx-liquid-softness").value = "9";
    refreshLiquidDistance(); refreshLiquidSoftness();
  });
  resets.set("liquid", liquidState);

  let rubberValue = 50;
  let rubberPointer = null;
  let lastPointerX = 0, lastPointerTime = 0, smoothVelocity = 0;
  let tiltRestTimer = 0;
  const rubber = makeSpring("rubber", [0, 0, 1], ([offset, tilt, stretch]) => {
    const thumb = $("fx-rubber-thumb");
    thumb.style.transform = "translateX(" + offset + "px) scale(" + stretch + "," + 1 / stretch + ")";
    $("fx-rubber-bubble").style.transform = "rotate(" + tilt + "deg)";
  });
  function rubberData(value) {
    rubberValue = clamp(Math.round(value), 0, 100);
    $("fx-rubber-track").setAttribute("aria-valuenow", String(rubberValue));
    $("fx-rubber-track").setAttribute("aria-valuetext", rubberValue + "%");
    $("fx-rubber-thumb").style.left = rubberValue + "%";
    $("fx-rubber-fill").style.width = rubberValue + "%";
    $("fx-rubber-bubble").textContent = String(rubberValue);
  }
  function rubberFeedback(raw, width, velocity) {
    const limited = clamp(raw, 0, width);
    const overflow = raw - limited;
    const maxTilt = Number($("fx-rubber-tilt").value);
    const offset = good("rubber") ? clamp(overflow * Number($("fx-rubber-resistance").value) / 100, -45, 45) : 0;
    const tilt = good("rubber") ? clamp(velocity * 12, -maxTilt, maxTilt) : (rubberValue / 100 - .5) * maxTilt * 2;
    rubber.set(reduced() ? [0, 0, 1] : [offset, tilt, 1 + Math.min(Math.abs(offset) / 120, .35)], !good("rubber"));
    clearTimeout(tiltRestTimer);
    tiltRestTimer = setTimeout(() => {
      if (rubberPointer !== null && good("rubber")) rubber.set([offset, 0, 1 + Math.min(Math.abs(offset) / 120, .35)]);
    }, 110);
  }
  function rubberMove(event) {
    const track = $("fx-rubber-track").getBoundingClientRect();
    const raw = event.clientX - track.left;
    const dt = Math.max(event.timeStamp - lastPointerTime, 1);
    const velocity = (event.clientX - lastPointerX) / dt;
    smoothVelocity = smoothVelocity * .55 + velocity * .45;
    lastPointerX = event.clientX; lastPointerTime = event.timeStamp;
    rubberData(raw / track.width * 100);
    rubberFeedback(raw, track.width, smoothVelocity);
  }
  function releaseRubber() {
    clearTimeout(tiltRestTimer);
    const pointer = rubberPointer;
    rubberPointer = null; smoothVelocity = 0;
    if (pointer !== null && rubberTrack.hasPointerCapture(pointer)) rubberTrack.releasePointerCapture(pointer);
    rubber.set([0, good("rubber") ? 0 : (rubberValue / 100 - .5) * Number($("fx-rubber-tilt").value) * 2, 1]);
    $("fx-rubber-status").textContent = "当前音量 " + rubberValue + "%。数值保持在 0 到 100 的有效范围内。";
  }
  const rubberTrack = $("fx-rubber-track");
  rubberTrack.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    cancelDemo("rubber");
    rubberPointer = event.pointerId; lastPointerX = event.clientX; lastPointerTime = event.timeStamp;
    rubberTrack.setPointerCapture(event.pointerId); rubberTrack.focus(); rubberMove(event);
  });
  rubberTrack.addEventListener("pointermove", event => { if (event.pointerId === rubberPointer) rubberMove(event); });
  rubberTrack.addEventListener("pointerup", event => { if (event.pointerId === rubberPointer) releaseRubber(); });
  rubberTrack.addEventListener("pointercancel", event => { if (event.pointerId === rubberPointer) releaseRubber(); });
  rubberTrack.addEventListener("lostpointercapture", () => { if (rubberPointer !== null) releaseRubber(); });
  rubberTrack.addEventListener("keydown", event => {
    const delta = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 10, PageDown: -10 };
    if (!(event.key in delta) && !["Home", "End"].includes(event.key)) return;
    event.preventDefault(); cancelDemo("rubber");
    rubberData(event.key === "Home" ? 0 : event.key === "End" ? 100 : rubberValue + delta[event.key]);
    releaseRubber();
  });
  bindRange("fx-rubber-resistance", "", () => releaseRubber(), 100);
  bindRange("fx-rubber-tilt", "°", () => releaseRubber());
  $("fx-rubber-reset").addEventListener("click", () => { cancelDemo("rubber"); rubberData(50); releaseRubber(); });
  $("fx-rubber-demo").addEventListener("click", () => sequence("rubber", [
    [0, () => { rubberData(50); rubber.set([0, 0, 1], true); }],
    [250, () => { rubberData(100); rubberFeedback(430, 360, 2); }],
    [850, releaseRubber],
    [1350, () => { rubberData(50); releaseRubber(); }]
  ]));
  resets.set("rubber", releaseRubber);

  const magnet = makeSpring("magnetic", [0, 0], ([x, y]) => {
    $("fx-magnetic-button").style.transform = "translate(" + x + "px," + y + "px)";
    $("fx-magnetic-text").style.transform = "translate(" + x * .45 + "px," + y * .45 + "px)";
  });
  function magneticInput(dx, dy) {
    if (reduced()) { magnet.set([0, 0], true); return; }
    const radius = Number($("fx-magnetic-radius").value);
    const distance = Math.hypot(dx, dy);
    const weight = good("magnetic") ? Math.max(0, 1 - distance / radius) ** 2 : 1;
    const intensity = good("magnetic") ? Number($("fx-magnetic-strength").value) / 100 : .7;
    magnet.set([clamp(dx * intensity * weight, -85, 85), clamp(dy * intensity * weight, -60, 60)], !good("magnetic"));
  }
  const resetMagnet = () => magnet.set([0, 0]);
  $("fx-magnetic-area").addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    cancelDemo("magnetic");
    const bounds = labs.get("magnetic").querySelector(".fx-magnetic-anchor").getBoundingClientRect();
    magneticInput(event.clientX - bounds.left - bounds.width / 2, event.clientY - bounds.top - bounds.height / 2);
  });
  for (const type of ["pointerleave", "pointercancel"]) $("fx-magnetic-area").addEventListener(type, () => { cancelDemo("magnetic"); resetMagnet(); });
  $("fx-magnetic-button").addEventListener("focus", () => { cancelDemo("magnetic"); resetMagnet(); });
  $("fx-magnetic-button").addEventListener("click", () => {
    cancelDemo("magnetic");
    resetMagnet();
    $("fx-magnetic-status").textContent = "设计笔记已打开：一次有效的反馈，应先保证按钮容易点到。";
  });
  const refreshMagnetRadius = bindRange("fx-magnetic-radius", "px", value => {
    $("fx-magnet-radius").style.width = value * 2 + "px"; $("fx-magnet-radius").style.height = value * 2 + "px"; resetMagnet();
  });
  const refreshMagnetStrength = bindRange("fx-magnetic-strength", "", resetMagnet, 100);
  $("fx-magnetic-reset").addEventListener("click", () => {
    cancelDemo("magnetic"); $("fx-magnetic-radius").value = "120"; $("fx-magnetic-strength").value = "24";
    refreshMagnetRadius(); refreshMagnetStrength();
    $("fx-magnetic-status").textContent = "引力半径内柔和响应，离开后回到原位。";
  });
  $("fx-magnetic-demo").addEventListener("click", () => sequence("magnetic", [
    [0, () => magneticInput(180, 20)], [350, () => magneticInput(65, -35)],
    [750, () => magneticInput(-55, 30)], [1200, resetMagnet]
  ]));
  resets.set("magnetic", resetMagnet);

  const dockButtons = [...root.querySelectorAll("[data-fx-dock-index]")];
  function dockGeometry() {
    const stage = labs.get("dock").querySelector(".fx-stage");
    const bar = $("fx-dock-bar");
    const stageStyle = getComputedStyle(stage);
    const barStyle = getComputedStyle(bar);
    const number = value => Number.parseFloat(value) || 0;
    const stageWidth = stage.clientWidth;
    const base = stageWidth < 350 ? 30 : 38;
    const gap = number(barStyle.columnGap);
    const available = stageWidth - number(stageStyle.paddingLeft) - number(stageStyle.paddingRight)
      - number(barStyle.paddingLeft) - number(barStyle.paddingRight)
      - number(barStyle.borderLeftWidth) - number(barStyle.borderRightWidth) - gap * 4;
    return { stage, base, gap, available: Math.max(100, available) };
  }
  const dock = makeSpring("dock", [0, 0, 0, 0, 0], values => {
    const { base, available } = dockGeometry();
    // Keep the largest possible wave inside the stage, even on a 320px viewport.
    const natural = values.reduce((sum, value) => sum + base + value, 0);
    const fit = Math.min(1, available / natural);
    dockButtons.forEach((button, index) => { button.style.width = (base + values[index]) * fit + "px"; });
  });
  let dockIndex = null;
  function dockInput(index) {
    dockIndex = index;
    const sigma = Number($("fx-dock-spread").value);
    const amplitude = Number($("fx-dock-growth").value);
    const sizes = dockButtons.map((_, i) => {
      if (index === null || reduced()) return 0;
      return good("dock") ? amplitude * Math.exp(-(((i - index) * 48) ** 2) / (2 * sigma ** 2)) : Math.round(index) === i ? amplitude : 0;
    });
    dock.set(sizes, !good("dock"));
  }
  $("fx-dock-bar").addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    cancelDemo("dock");
    // Measure a stationary stage and baseline centers, not the animated bar width.
    const { stage, base, gap } = dockGeometry();
    const bounds = stage.getBoundingClientRect();
    dockInput(clamp((event.clientX - bounds.left - bounds.width / 2) / (base + gap) + 2, 0, 4));
  });
  $("fx-dock-bar").addEventListener("pointerleave", () => { cancelDemo("dock"); dockInput(null); });
  $("fx-dock-bar").addEventListener("pointercancel", () => { cancelDemo("dock"); dockInput(null); });
  dockButtons.forEach((button, index) => {
    button.addEventListener("focus", () => { cancelDemo("dock"); dockInput(index); });
    button.addEventListener("blur", () => dockInput(null));
    button.addEventListener("click", () => {
      cancelDemo("dock");
      dockButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      $("fx-dock-status").textContent = "当前工具：" + button.getAttribute("aria-label") + "。这是本地工具切换演示。";
    });
    button.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? 4 : (index + (event.key === "ArrowRight" ? 1 : -1) + 5) % 5;
      dockButtons[next].focus();
    });
  });
  const refreshDockSpread = bindRange("fx-dock-spread", "px", () => dockInput(dockIndex));
  const refreshDockGrowth = bindRange("fx-dock-growth", "px", () => dockInput(dockIndex));
  $("fx-dock-reset").addEventListener("click", () => {
    cancelDemo("dock"); $("fx-dock-spread").value = "70"; $("fx-dock-growth").value = "24";
    dockIndex = null; refreshDockSpread(); refreshDockGrowth();
    dockButtons.forEach((button, index) => button.setAttribute("aria-pressed", String(index === 2)));
    $("fx-dock-status").textContent = "当前工具：素材。移动指针，观察相邻图标的响应。";
  });
  $("fx-dock-demo").addEventListener("click", () => sequence("dock", [[0, () => dockInput(0)], [230, () => dockInput(1)], [460, () => dockInput(2)], [690, () => dockInput(3)], [920, () => dockInput(4)], [1400, () => dockInput(null)]]));
  resets.set("dock", () => dockInput(null));

  let archived = false, archivePointer = null, archiveStartX = 0, archiveDrag = 0, armed = false;
  let badgeAnimation;
  const archive = makeSpring("archive", [0], ([x]) => { $("fx-archive-card").style.transform = "translateX(" + x + "px)"; });
  function archiveArmed(next) {
    if (next === armed) return;
    armed = next;
    $("fx-archive-badge").textContent = next ? "✓ 松开归档" : "▣ 继续拖动";
    labs.get("archive").querySelector(".fx-archive-reveal").classList.toggle("fx-armed", next);
    if (badgeAnimation) badgeAnimation.cancel();
    if (next && good("archive") && !reduced() && typeof $("fx-archive-badge").animate === "function") {
      badgeAnimation = $("fx-archive-badge").animate([{ transform: "scale(.8)" }, { transform: "scale(1.12)", offset: .55 }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
    }
  }
  function archiveCommit() {
    if (archived) return;
    const pointer = archivePointer;
    archived = true; archivePointer = null;
    if (pointer !== null && archiveCard.hasPointerCapture(pointer)) archiveCard.releasePointerCapture(pointer);
    archive.set([$("fx-archive-card").getBoundingClientRect().width + 20], !good("archive"));
    $("fx-archive-row").classList.add("fx-archived");
    $("fx-archive-undo").disabled = false;
    $("fx-archive-undo").focus({ preventScroll: true });
    $("fx-archive-row").inert = true;
    $("fx-archive-row").setAttribute("aria-hidden", "true");
    $("fx-archive-commit").disabled = true;
    $("fx-archive-status").textContent = "已归档“周五的设计评审”，剩余 2 项。可撤销此次操作。";
  }
  function archiveCancel() {
    const pointer = archivePointer;
    archivePointer = null;
    if (pointer !== null && archiveCard.hasPointerCapture(pointer)) archiveCard.releasePointerCapture(pointer);
    if (archived) return;
    archiveDrag = 0; archiveArmed(false); archive.set([0]);
    $("fx-archive-status").textContent = "未达到阈值，归档已取消。3 项待处理。";
  }
  const archiveCard = $("fx-archive-card");
  archiveCard.addEventListener("pointerdown", event => {
    if (archived || !event.isPrimary || event.button !== 0) return;
    archivePointer = event.pointerId; archiveStartX = event.clientX; archiveDrag = 0;
    archiveCard.setPointerCapture(event.pointerId);
  });
  archiveCard.addEventListener("pointermove", event => {
    if (event.pointerId !== archivePointer) return;
    const width = archiveCard.getBoundingClientRect().width;
    archiveDrag = clamp(event.clientX - archiveStartX, 0, width);
    archive.set([archiveDrag], true);
    if (good("archive")) archiveArmed(archiveDrag / width >= Number($("fx-archive-threshold").value) / 100);
  });
  archiveCard.addEventListener("pointerup", event => {
    if (event.pointerId !== archivePointer) return;
    archivePointer = null;
    const commit = good("archive") ? armed : archiveDrag > 5;
    if (commit) archiveCommit(); else archiveCancel();
  });
  archiveCard.addEventListener("pointercancel", event => { if (event.pointerId === archivePointer) archiveCancel(); });
  archiveCard.addEventListener("lostpointercapture", () => { if (archivePointer !== null) archiveCancel(); });
  $("fx-archive-handle").addEventListener("click", event => { if (event.detail === 0) archiveCommit(); });
  $("fx-archive-commit").addEventListener("click", archiveCommit);
  $("fx-archive-undo").addEventListener("click", () => {
    archived = false; archivePointer = null; archiveDrag = 0;
    $("fx-archive-row").inert = false;
    $("fx-archive-row").removeAttribute("aria-hidden");
    archive.set([0], true);
    $("fx-archive-row").classList.remove("fx-archived");
    $("fx-archive-commit").disabled = false;
    $("fx-archive-commit").focus({ preventScroll: true });
    $("fx-archive-undo").disabled = true;
    archiveArmed(false);
    $("fx-archive-status").textContent = "归档已撤销，3 项待处理。原项目已恢复。";
  });
  bindRange("fx-archive-threshold", "%", () => { if (!archived) archiveCancel(); });
  resets.set("archive", () => { if (!archived) archiveCancel(); });

  let titaniumX = 0, titaniumY = 0;
  const titanium = makeSpring("titanium", [0, 0], ([x, y]) => {
    const angle = Number($("fx-titanium-angle").value) * (good("titanium") ? 1 : 2.2);
    const direction = good("titanium") ? 1 : -1;
    const card = $("fx-titanium-card");
    card.style.transform = "rotateX(" + -y * angle + "deg) rotateY(" + x * angle + "deg)";
    card.style.setProperty("--fx-light-x", (x * direction + 1) * 50 + "%");
    card.style.setProperty("--fx-light-y", (y * direction + 1) * 50 + "%");
    card.style.setProperty("--fx-light-alpha", Number($("fx-titanium-light").value) / 100 * (good("titanium") ? 1 : 2));
  });
  function titaniumInput(x, y) {
    titaniumX = clamp(x, -1, 1); titaniumY = clamp(y, -1, 1);
    titanium.set(reduced() ? [0, 0] : [titaniumX, titaniumY], !good("titanium"));
  }
  const resetTitanium = () => titaniumInput(0, 0);
  $("fx-titanium-area").addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    cancelDemo("titanium");
    const bounds = labs.get("titanium").querySelector(".fx-titanium-perspective").getBoundingClientRect();
    titaniumInput((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
  });
  $("fx-titanium-area").addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse") return;
    cancelDemo("titanium");
    const bounds = labs.get("titanium").querySelector(".fx-titanium-perspective").getBoundingClientRect();
    titaniumInput((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
  });
  for (const type of ["pointerleave", "pointercancel"]) $("fx-titanium-area").addEventListener(type, () => { cancelDemo("titanium"); resetTitanium(); });
  $("fx-titanium-card").addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) return;
    event.preventDefault(); cancelDemo("titanium");
    if (event.key === "Home") resetTitanium();
    else titaniumInput(titaniumX + (event.key === "ArrowRight" ? .25 : event.key === "ArrowLeft" ? -.25 : 0), titaniumY + (event.key === "ArrowDown" ? .25 : event.key === "ArrowUp" ? -.25 : 0));
    $("fx-titanium-status").textContent = "当前倾斜坐标：" + titaniumX.toFixed(2) + " / " + titaniumY.toFixed(2) + "。按 Home 回到正面。";
  });
  $("fx-titanium-card").addEventListener("blur", resetTitanium);
  bindRange("fx-titanium-angle", "°", () => titaniumInput(titaniumX, titaniumY));
  bindRange("fx-titanium-light", "", () => titaniumInput(titaniumX, titaniumY), 100);
  $("fx-titanium-reset").addEventListener("click", () => { cancelDemo("titanium"); resetTitanium(); });
  $("fx-titanium-demo").addEventListener("click", () => sequence("titanium", [[0, () => titaniumInput(-.7, -.5)], [400, () => titaniumInput(.7, -.5)], [800, () => titaniumInput(.7, .5)], [1200, () => titaniumInput(-.7, .5)], [1600, resetTitanium]]));
  resets.set("titanium", resetTitanium);

  function settleAll() {
    for (const key of demos.keys()) cancelDemo(key);
    clearTimeout(tiltRestTimer);
    resets.forEach(reset => reset());
    springs.forEach(spring => spring.snap());
    if (badgeAnimation) badgeAnimation.cancel();
    if (frame) cancelAnimationFrame(frame);
    frame = 0; lastTime = 0;
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        visible.set(entry.target, entry.isIntersecting);
        if (!entry.isIntersecting) {
          const key = entry.target.dataset.fx;
          cancelDemo(key); resets.get(key)?.();
          springs.filter(spring => spring.lab === entry.target).forEach(spring => spring.snap());
        }
      });
    }, { rootMargin: "100px 0px", threshold: 0 });
    labs.forEach(lab => observer.observe(lab));
  }
  media.addEventListener("change", settleAll);
  new MutationObserver(records => {
    if (records.some(record => record.attributeName === "data-reduced-motion")) settleAll();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-reduced-motion"] });
  document.addEventListener("visibilitychange", () => { if (document.hidden) settleAll(); });
  window.addEventListener("blur", settleAll);
  window.addEventListener("resize", () => { releaseRubber(); dockInput(null); resetMagnet(); resetTitanium(); });
})();
