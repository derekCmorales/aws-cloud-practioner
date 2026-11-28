// Animated architecture diagram engine.
// A scene has groups (boxes), nodes (AWS icons), edges, and steps.
// Each step narrates one idea and animates "packets" along edges.

const NS = "http://www.w3.org/2000/svg";
const variant = (c) => (!c || c === "#ffb347" || c === "#ff9900") ? "" : c === "#34d399" ? "ok" : c === "#f87171" ? "bad" : "alt";

const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};

export function iconUrl(icon) {
  return `/icons/${icon}.svg`;
}

function textLines(parent, x, y, text, cls, size = 12.5, weight = 600) {
  const t = el("text", { x, y, "text-anchor": "middle", "font-size": size, "font-weight": weight, class: cls || "" }, parent);
  String(text).split("\n").forEach((line, i) => {
    const s = el("tspan", { x, dy: i === 0 ? 0 : size * 1.2 }, t);
    s.textContent = line;
  });
  return t;
}

export function mountScene(container, scene, opts = {}) {
  const W = scene.w || 900, H = scene.h || 480;
  container.classList.add("scene");
  container.innerHTML = `
    <div class="scene-head">
      <img class="icon sm" src="${iconUrl(scene.icon || "architecture-group/AWSCloudlogo")}" alt="">
      <h3></h3><span class="spacer"></span>
      <span class="pill">${scene.steps.length} steps</span>
    </div>
    <div class="scene-stage"></div>
    <div class="scene-cap"><div class="n">1</div><div class="tx"><b></b><span></span></div></div>
    <div class="scene-ctrl">
      <button class="btn sm ghost" data-a="prev" aria-label="Previous step">◀</button>
      <button class="btn sm" data-a="play" aria-label="Play">▶ Play</button>
      <div class="scene-dots"></div>
      <button class="btn sm ghost" data-a="replay" aria-label="Replay animation">↻</button>
      <button class="btn sm ghost" data-a="next" aria-label="Next step">▶</button>
    </div>`;
  container.querySelector("h3").textContent = scene.title;
  const stage = container.querySelector(".scene-stage");
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": scene.title }, stage);
  // groups
  const gLayer = el("g", {}, svg);
  (scene.groups || []).forEach((g) => {
    const gg = el("g", { class: "grp " + (g.kind || "box") }, gLayer);
    el("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 8 }, gg);
    const t = el("text", { x: g.x + 10, y: g.y + 17, "font-size": 11.5 }, gg);
    t.textContent = g.label || "";
  });

  // edges
  const eLayer = el("g", {}, svg);
  const nodes = new Map((scene.nodes || []).map((n) => [n.id, n]));
  const edgeEls = new Map();
  const pts = (e) => {
    const a = nodes.get(e.a), b = nodes.get(e.b);
    return [[a.x, a.y], ...(e.via || []), [b.x, b.y]];
  };
  const pathD = (p) => p.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
  (scene.edges || []).forEach((e) => {
    const id = e.id || `${e.a}-${e.b}`;
    const p = el("path", { d: pathD(pts(e)), class: "edge" + (e.hidden ? " hidden" : ""), "stroke-dasharray": e.dashed ? "4 5" : "" }, eLayer);
    edgeEls.set(id, { el: p, e });
    if (e.label) {
      const P = pts(e); const mid = P[Math.floor(P.length / 2) - (P.length % 2 ? 0 : 1)];
      const nxt = P[Math.min(P.length - 1, Math.floor(P.length / 2))];
      const lx = (mid[0] + nxt[0]) / 2, ly = (mid[1] + nxt[1]) / 2 - 6;
      const t = el("text", { x: lx, y: ly, "text-anchor": "middle", "font-size": 10.5, "font-weight": 500, class: "elabel" }, eLayer);
      t.textContent = e.label;
    }
  });

  // nodes
  const nLayer = el("g", {}, svg);
  const nodeEls = new Map();
  (scene.nodes || []).forEach((n) => {
    const s = n.size || 52;
    const g = el("g", { class: "node", transform: `translate(${n.x},${n.y})` }, nLayer);
    el("rect", { class: "halo", x: -s / 2 - 6, y: -s / 2 - 6, width: s + 12, height: s + 12, rx: 12 }, g);
    el("rect", { class: "nbg" + (/^(resource|architecture-group)\//.test(n.icon) ? " outline" : ""), x: -s / 2 - 2, y: -s / 2 - 2, width: s + 4, height: s + 4, rx: 10 }, g);
    el("image", { href: iconUrl(n.icon), x: -s / 2, y: -s / 2, width: s, height: s }, g);
    if (n.label) textLines(g, 0, s / 2 + 17, n.label, "", 12, 600);
    if (n.sub) textLines(g, 0, s / 2 + 17 + 15 * String(n.label || "").split("\n").length, n.sub, "sub", 10.5, 500);
    nodeEls.set(n.id, { g, n });
  });

  const fxLayer = el("g", {}, svg);

  // controls
  const capN = container.querySelector(".scene-cap .n");
  const capB = container.querySelector(".scene-cap b");
  const capS = container.querySelector(".scene-cap span");
  const dots = container.querySelector(".scene-dots");
  scene.steps.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Step ${i + 1}`);
    b.onclick = () => go(i, true);
    dots.appendChild(b);
  });
  const playBtn = container.querySelector('[data-a="play"]');

  let cur = 0, playing = false, playTimer = null, flowTimer = null, raf = null, alive = true;

  function stateAt(i) {
    const hidden = new Set((scene.nodes || []).filter((n) => n.hidden).map((n) => n.id));
    const failed = new Set();
    const hiddenEdges = new Set((scene.edges || []).filter((e) => e.hidden).map((e) => e.id || `${e.a}-${e.b}`));
    for (let k = 0; k <= i; k++) {
      const s = scene.steps[k];
      (s.show || []).forEach((id) => { hidden.delete(id); hiddenEdges.delete(id); });
      (s.hide || []).forEach((id) => { if (nodes.has(id)) hidden.add(id); else hiddenEdges.add(id); });
      (s.fail || []).forEach((id) => failed.add(id));
      (s.heal || []).forEach((id) => failed.delete(id));
    }
    return { hidden, failed, hiddenEdges };
  }

  function findEdge(a, b) {
    for (const [id, v] of edgeEls) {
      if (v.e.a === a && v.e.b === b) return { id, path: pts(v.e) };
      if (v.e.a === b && v.e.b === a) return { id, path: pts(v.e).slice().reverse() };
    }
    const A = nodes.get(a), B = nodes.get(b);
    return { id: null, path: [[A.x, A.y], [B.x, B.y]] };
  }

  function clearFx() {
    cancelAnimationFrame(raf); clearTimeout(flowTimer);
    fxLayer.innerHTML = "";
  }

  function render(i) {
    const s = scene.steps[i];
    clearFx();
    const st = stateAt(i);
    capN.textContent = i + 1;
    capB.textContent = s.t;
    capS.textContent = s.d || "";
    [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
    const hl = new Set(s.hl || []), dim = new Set(s.dim || []);
    for (const [id, { g }] of nodeEls) {
      g.style.opacity = st.hidden.has(id) ? 0 : "";
      g.classList.toggle("hl", hl.has(id));
      g.classList.toggle("dimmed", dim.has(id));
      g.classList.toggle("failed", st.failed.has(id));
    }
    const onEdges = new Set();
    (s.flow || []).forEach((f) => { const fe = findEdge(f[0], f[1]); if (fe.id) onEdges.add(fe.id); });
    (s.on || []).forEach((id) => onEdges.add(id));
    for (const [id, { el: p }] of edgeEls) {
      p.classList.toggle("on", onEdges.has(id));
      p.classList.toggle("hidden", st.hiddenEdges.has(id));
    }
    // failure X marks
    st.failed.forEach((id) => {
      const n = nodes.get(id); if (!n) return;
      const g = el("g", { transform: `translate(${n.x + 20},${n.y - 22})` }, fxLayer);
      const inner = el("g", { class: "xm pop" }, g);
      el("circle", { r: 10 }, inner);
      el("path", { d: "M-4,-4 L4,4 M4,-4 L-4,4", "stroke-width": 2.4, "stroke-linecap": "round" }, inner);
    });
    // badges
    (s.badge || []).forEach((b) => {
      const n = nodes.get(b.at); if (!n) return;
      const w = Math.max(54, b.text.length * 6.6 + 18);
      const bx = n.x + (b.dx ?? 0), by = n.y + (b.dy ?? -50);
      const g = el("g", { transform: `translate(${bx},${by})` }, fxLayer);
      const inner = el("g", { class: "bdg pop " + variant(b.color) }, g);
      el("rect", { x: -w / 2, y: -11, width: w, height: 22, rx: 11 }, inner);
      const t = el("text", { x: 0, y: 4, "text-anchor": "middle", "font-size": 11, "font-weight": 700 }, inner);
      t.textContent = b.text;
    });
    if (s.flow && s.flow.length) animateFlows(s.flow);
  }

  function animateFlows(flow) {
    const segs = flow.map((f) => ({ ...findEdge(f[0], f[1]), cls: variant(f[2]), parallel: f[3] === "||" }));
    // group consecutive parallel segments
    const batches = [];
    segs.forEach((sg) => { if (sg.parallel && batches.length) batches[batches.length - 1].push(sg); else batches.push([sg]); });
    let bi = 0;
    const runBatch = () => {
      if (!alive) return;
      if (bi >= batches.length) { bi = 0; flowTimer = setTimeout(runBatch, 1100); return; }
      const batch = batches[bi++];
      const dots = batch.map((sg) => {
        const c = el("circle", { r: 5.5, class: "pkt " + sg.cls }, fxLayer);
        const lens = []; let total = 0;
        for (let k = 1; k < sg.path.length; k++) { const d = Math.hypot(sg.path[k][0] - sg.path[k - 1][0], sg.path[k][1] - sg.path[k - 1][1]); lens.push(d); total += d; }
        return { c, sg, lens, total };
      });
      const dur = 750; const t0 = performance.now();
      const tick = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / dur);
        const ease = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        dots.forEach(({ c, sg, lens, total }) => {
          let dist = ease * total, k = 0;
          while (k < lens.length - 1 && dist > lens[k]) { dist -= lens[k]; k++; }
          const a = sg.path[k], b = sg.path[k + 1]; const r = lens[k] ? dist / lens[k] : 1;
          c.setAttribute("cx", a[0] + (b[0] - a[0]) * r); c.setAttribute("cy", a[1] + (b[1] - a[1]) * r);
        });
        if (p < 1) raf = requestAnimationFrame(tick);
        else { dots.forEach(({ c }) => c.remove()); flowTimer = setTimeout(runBatch, 120); }
      };
      raf = requestAnimationFrame(tick);
    };
    runBatch();
  }

  function go(i, user) {
    cur = (i + scene.steps.length) % scene.steps.length;
    render(cur);
    if (user && playing) schedule();
  }
  function schedule() {
    clearTimeout(playTimer);
    playTimer = setTimeout(() => { go(cur + 1); schedule(); }, scene.steps[cur].ms || 5200);
  }
  function setPlaying(p) {
    playing = p;
    playBtn.textContent = p ? "❚❚ Pause" : "▶ Play";
    if (p) schedule(); else clearTimeout(playTimer);
  }
  container.querySelector('[data-a="prev"]').onclick = () => go(cur - 1, true);
  container.querySelector('[data-a="next"]').onclick = () => go(cur + 1, true);
  container.querySelector('[data-a="replay"]').onclick = () => go(cur, true);
  playBtn.onclick = () => setPlaying(!playing);
  render(0);
  if (opts.autoplay) setPlaying(true);
  return { destroy() { alive = false; clearFx(); clearTimeout(playTimer); } };
}
