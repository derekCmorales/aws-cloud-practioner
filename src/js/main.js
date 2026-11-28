import { store } from "./store.js";
import { mountScene, iconUrl } from "./diagram.js";
import { TRACKS } from "../content/index.js";

const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LETTERS = "ABCDEFGH";
const ex = (t) => esc(String(t).replace(/^Correct\.\s*/, ""));
let TRACK, DOMAINS, LESSONS, QUESTIONS, SCENES, CHEATS, KEYWORDS, EXAM, qById, lessonById, sceneById, topics;
function setTrack(id) {
  TRACK = TRACKS[id] || TRACKS.clf;
  ({ DOMAINS, LESSONS, QUESTIONS, SCENES, CHEATS, KEYWORDS, EXAM } = TRACK);
  qById = new Map(QUESTIONS.map((q) => [q.id, q]));
  lessonById = new Map(LESSONS.map((l) => [l.id, l]));
  sceneById = new Map(SCENES.map((s) => [s.id, s]));
  topics = [...new Set(QUESTIONS.flatMap((q) => q.tags))].sort();
  try { localStorage.setItem("aws-track", TRACK.id); } catch {}
  document.querySelectorAll("[data-track]").forEach((b) => b.classList.toggle("on", b.dataset.track === TRACK.id));
  document.title = `${TRACK.code} · AWS Foundations Academy`;
}
let savedTrack = "clf"; try { savedTrack = localStorage.getItem("aws-track") || "clf"; } catch {}
setTrack(savedTrack);
const dom = (d) => DOMAINS.find((x) => x.id === d);
let cleanup = [];

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2400); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const fmtTime = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(h ? 2 : 1, "0") + ":" + String(x).padStart(2, "0"); };

// ---------- metrics ----------
function metrics() {
  const st = store.get();
  const per = {};
  DOMAINS.filter((d) => d.weight).forEach((d) => { per[d.id] = { bank: 0, seen: 0, right: 0, att: 0, cor: 0 }; });
  QUESTIONS.forEach((q) => {
    const p = per[q.d]; if (!p) return; p.bank++;
    const r = st.q[q.id]; if (r && r.n) { p.seen++; p.att += r.n; p.cor += r.c; if (r.last) p.right++; }
  });
  let readiness = 0;
  DOMAINS.filter((d) => d.weight).forEach((d) => { const p = per[d.id]; p.mastery = p.bank ? p.right / p.bank : 0; readiness += d.weight * p.mastery; });
  const att = Object.values(per).reduce((a, p) => a + p.att, 0), cor = Object.values(per).reduce((a, p) => a + p.cor, 0);
  const lessonsDone = LESSONS.filter((l) => st.lessons[l.id]).length;
  const mocks = st.exams.filter((e) => e.mode === "exam" && (e.track || "clf") === TRACK.id);
  return { per, readiness: Math.round(readiness), accuracy: att ? Math.round((cor / att) * 100) : 0, att, lessonsDone, mocks, streak: store.streak() };
}

function gauge(pct, label = "readiness", size = 150) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return `<div class="gauge" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}">
    <circle class="gtrack" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="8" fill="none"/>
    <circle class="gfill" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - pct / 100)}"/></svg>
    <div class="val"><div><b>${pct}%</b><small>${label}</small></div></div></div>`;
}
function animateGauges() { requestAnimationFrame(() => setTimeout(() => document.querySelectorAll(".gfill").forEach((g) => g.setAttribute("stroke-dashoffset", g.dataset.off)), 60)); }
function bar(pct, color) { return `<div class="bar"><span style="width:0%;${color ? `background:${color}` : ""}" data-w="${pct}"></span></div>`; }
function animateBars() { requestAnimationFrame(() => setTimeout(() => document.querySelectorAll(".bar>span[data-w]").forEach((b) => (b.style.width = b.dataset.w + "%")), 60)); }

function updateMini() {
  const m = metrics();
  $("#readyMini").innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:4px"><b style="font-size:.78rem;color:var(--text)">Exam readiness</b><b style="color:var(--text)">${m.readiness}%</b></div>${bar(m.readiness)}`;
}

// ---------- views ----------
function viewHome() {
  const m = metrics(), st = store.get();
  const next = LESSONS.find((l) => !st.lessons[l.id]) || LESSONS[0];
  const orbitIcons = TRACK.orbit.outer, inner = TRACK.orbit.inner;
  const place = (list, rad) => list.map((ic, i) => { const a = (i / list.length) * 2 * Math.PI; return `<img src="${iconUrl(ic)}" alt="" style="left:calc(50% + ${Math.cos(a) * rad}% - 22px);top:calc(50% + ${Math.sin(a) * rad}% - 22px)">`; }).join("");
  const last = m.mocks.slice(-1)[0];
  return `<div class="view">
  <section class="hero">
    <div>
      <div class="eyebrow">${esc(TRACK.name)} · ${TRACK.code}</div>
      <h1>${TRACK.headline}</h1>
      <p class="lead">Lessons that explain the <em>why</em>, animated architectures you can step through, and exam-style scenarios with an explanation for every option.</p>
      <div class="row" style="margin-top:18px">
        <a class="btn primary" href="#/lesson/${next.id}">${st.lessons[LESSONS[0].id] ? "Continue: " : "Start: "}${esc(next.title)} →</a>
        <a class="btn" href="#/practice">Practice exam</a>
      </div>
      <div class="row" style="gap:28px;margin-top:26px">
        <div class="stat"><b>${LESSONS.length}</b><small>lessons</small></div>
        <div class="stat"><b>${SCENES.length}</b><small>animated labs</small></div>
        <div class="stat"><b>${QUESTIONS.length}</b><small>exam questions</small></div>
        <div class="stat"><b>${LESSONS.reduce((a, l) => a + (l.cards?.length || 0), 0)}</b><small>flashcards</small></div>
      </div>
    </div>
    <div class="orbit" aria-hidden="true"><div class="ring">${place(orbitIcons, 50)}</div><div class="ring r2">${place(inner, 50)}</div><div class="ring r3"></div><div class="core"><b>${TRACK.short}</b></div></div>
  </section>

  <div class="grid g2 section">
    <div class="card row" style="gap:22px;align-items:center">
      ${gauge(m.readiness)}
      <div style="flex:1;min-width:180px">
        <h3>Exam readiness</h3>
        <p class="muted" style="font-size:.9rem">Weighted by the official domain weights: the share of the question bank you currently answer correctly. Aim for <b>80%+</b> here and <b>80%+</b> on two full mock exams in a row.</p>
        <div class="row" style="gap:22px">
          <div class="stat"><b>${m.accuracy}%</b><small>accuracy</small></div>
          <div class="stat"><b>${m.att}</b><small>answers</small></div>
          <div class="stat"><b>${m.streak}</b><small>day streak</small></div>
        </div>
      </div>
    </div>
    <div class="card">
      <h3>Domain mastery</h3>
      ${DOMAINS.filter((d) => d.weight).map((d) => { const p = m.per[d.id]; return `<div style="margin:12px 0"><div class="row" style="justify-content:space-between;font-size:.88rem"><span><b style="color:${d.color}">D${d.id}</b> ${esc(d.name)} <span class="dim">· ${d.weight}%</span></span><span class="muted">${p.right}/${p.bank}</span></div>${bar(Math.round(p.mastery * 100), d.color)}</div>`; }).join("")}
    </div>
  </div>

  <div class="section">
    <div class="section-head"><h2>Your study path</h2><a href="#/learn">All lessons →</a></div>
    <div class="grid g4">
      ${DOMAINS.map((d) => { const ls = LESSONS.filter((l) => l.domain === d.id); const done = ls.filter((l) => st.lessons[l.id]).length; return `<a class="card hover domain-card" style="--c:${d.color}" href="#/learn#d${d.id}"><div class="num">${d.id ? "DOMAIN " + d.id : "START HERE"}${d.weight ? " · " + d.weight + "%" : ""}</div><h3 style="margin:6px 0">${esc(d.name)}</h3><p class="muted" style="font-size:.86rem">${esc(d.blurb)}</p>${bar(ls.length ? Math.round((done / ls.length) * 100) : 0, d.color)}<small class="dim">${done}/${ls.length} lessons</small></a>`; }).join("")}
    </div>
  </div>

  <div class="grid g2 section">
    <div class="card">
      <h3>Recommended study plan</h3>
      <ol class="muted" style="padding-left:1.2em;font-size:.92rem;margin:0">${TRACK.plan.map((p) => `<li>${p}</li>`).join("")}</ol>
    </div>
    <div class="card">
      <h3>Latest mock exam</h3>
      ${last ? `<div class="row" style="gap:18px"><div class="score-big" style="color:${last.pct >= EXAM.pass ? "var(--ok)" : "var(--bad)"}">${last.pct}%</div><div><div>${esc(last.title)}</div><small class="muted">${new Date(last.date).toLocaleString()} · ${last.correct}/${last.total}</small><div style="margin-top:6px"><a href="#/results/${store.get().exams.length - 1}">Review answers →</a></div></div></div>` : `<p class="muted">No mock exam yet. Finish a few lessons first, then take a full 65-question timed exam.</p><a class="btn sm" href="#/practice">Go to practice</a>`}
    </div>
  </div>
  </div>`;
}

function viewLearn() {
  const st = store.get();
  return `<div class="view">
    <div class="eyebrow">Learn</div><h1>Lessons by exam domain</h1>
    <p class="lead">Each lesson maps to task statements from the official ${TRACK.code} exam guide. Read it, step through its animated lab, then take the check quiz.</p>
    ${DOMAINS.map((d) => { const ls = LESSONS.filter((l) => l.domain === d.id); if (!ls.length) return ""; return `<div class="section" id="d${d.id}">
      <div class="section-head"><div><div class="eyebrow" style="color:${d.color}">${d.id ? "Domain " + d.id + " · " + d.weight + "% of the exam" : "Start here"}</div><h2>${esc(d.name)}</h2></div>${d.weight ? `<button class="btn sm" data-dexam="${d.id}">⏱ Domain ${d.id} mini-exam</button>` : ""}</div>
      <div class="grid g2">${ls.map((l) => `<a class="lesson-item" href="#/lesson/${l.id}">
        <img class="icon" src="${iconUrl(l.icon)}" alt=""><div style="flex:1"><div class="t">${esc(l.title)}</div><div class="s">${esc(l.summary)}</div><div class="row" style="margin-top:6px;gap:6px">${l.task ? `<span class="pill d${d.id}">Task ${esc(l.task)}</span>` : ""}<span class="pill">${l.minutes} min</span>${l.scenes?.length ? `<span class="pill">▶ ${l.scenes.length} lab${l.scenes.length > 1 ? "s" : ""}</span>` : ""}</div></div>
        <span class="check ${st.lessons[l.id] ? "done" : ""}">${st.lessons[l.id] ? "✓" : ""}</span></a>`).join("")}</div></div>`; }).join("")}
  </div>`;
}

function renderBlocks(blocks) {
  let html = "", toc = [];
  for (const [type, v] of blocks) {
    if (type === "h") { const id = "s-" + toc.length; toc.push([id, v]); html += `<h2 id="${id}">${v}</h2>`; }
    else if (type === "p") html += `<p>${v}</p>`;
    else if (type === "ul") html += `<ul>${v.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    else if (type === "ol") html += `<ol>${v.map((x) => `<li>${x}</li>`).join("")}</ol>`;
    else if (["trap", "tip", "key", "info"].includes(type)) { const ic = { trap: "!", tip: "+", key: "→", info: "i" }[type]; const lab = { trap: "Exam trap", tip: "Tip", key: "Remember", info: "Note" }[type]; html += `<div class="callout ${type}"><span class="ci">${ic}</span><div><b>${lab}.</b> ${v}</div></div>`; }
    else if (type === "svc") html += `<div class="svc-grid">${v.map(([ic, name, d]) => `<div class="svc"><img class="icon" src="${iconUrl(ic)}" alt=""><div><b>${name}</b><span>${d}</span></div></div>`).join("")}</div>`;
    else if (type === "tbl") html += `<div class="tbl-wrap"><table class="cmp"><thead><tr>${v.head.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${v.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    else if (type === "dec") html += `<div class="decision">${v.map(([a, b]) => `<div><span>${a}</span><i>→</i><b>${b}</b></div>`).join("")}</div>`;
    else if (type === "scene") html += `<div class="scene-slot" data-scene="${v}"></div>`;
    else if (type === "html") html += v;
  }
  return { html, toc };
}

function mountScenesIn(root) {
  root.querySelectorAll(".scene-slot").forEach((slot) => {
    const sc = sceneById.get(slot.dataset.scene);
    if (!sc) { slot.innerHTML = `<div class="empty">Missing lab: ${esc(slot.dataset.scene)}</div>`; return; }
    const ctl = mountScene(slot, sc);
    store.seenScene(sc.id);
    cleanup.push(() => ctl.destroy());
  });
}

function viewLesson(id) {
  const l = lessonById.get(id); if (!l) return viewNotFound();
  const st = store.get(); const d = dom(l.domain);
  const idx = LESSONS.indexOf(l), prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
  const { html, toc } = renderBlocks(l.blocks);
  const qs = QUESTIONS.filter((q) => q.tags.some((t) => (l.quiz || []).includes(t)));
  return { html: `<div class="view">
    <div class="row" style="gap:8px;margin-bottom:10px"><a href="#/learn" class="dim">Learn</a><span class="dim">/</span><span class="pill d${l.domain}">${d.id ? "Domain " + d.id : "Start here"}</span>${l.task ? `<span class="pill">Task ${esc(l.task)}</span>` : ""}<span class="pill">${l.minutes} min read</span></div>
    <div class="row" style="gap:16px;align-items:center;margin-bottom:8px"><img class="icon lg" src="${iconUrl(l.icon)}" alt=""><h1 style="margin:0">${esc(l.title)}</h1></div>
    <p class="lead">${l.summary}</p>
    <div class="lesson" style="margin-top:26px">
      <article class="lesson-body">${html}
        ${l.cards?.length ? `<h2 id="s-cards">Key facts to memorize</h2><div class="grid g2">${l.cards.map(([f, b]) => `<div class="card" style="padding:14px 16px"><b style="font-size:.93rem">${f}</b><div class="muted" style="font-size:.88rem;margin-top:4px">${b}</div></div>`).join("")}</div>` : ""}
        <div class="card section">
          <h3>Check your understanding</h3>
          <p class="muted">${qs.length ? `${qs.length} exam-style question${qs.length > 1 ? "s" : ""} cover this lesson.` : "Questions for this lesson are coming soon."}</p>
          <div class="row">
            ${qs.length ? `<button class="btn primary" id="lessonQuiz">Start lesson quiz (${Math.min(qs.length, 10)})</button>` : ""}
            ${l.cards?.length ? `<a class="btn" href="#/flashcards/${l.id}">Flashcards</a>` : ""}
            <button class="btn ${st.lessons[l.id] ? "" : "ghost"}" id="markDone">${st.lessons[l.id] ? "✓ Completed" : "Mark as complete"}</button>
          </div>
        </div>
        <div class="row" style="justify-content:space-between">
          ${prev ? `<a class="btn ghost" href="#/lesson/${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}
          ${next ? `<a class="btn" href="#/lesson/${next.id}">${esc(next.title)} →</a>` : ""}
        </div>
      </article>
      <nav class="toc"><div class="eyebrow">On this page</div>${toc.map(([i, t]) => `<a href="javascript:void 0" data-to="${i}">${t.replace(/<[^>]+>/g, "")}</a>`).join("")}${l.cards?.length ? `<a href="javascript:void 0" data-to="s-cards">Key facts</a>` : ""}</nav>
    </div></div>`,
    after() {
      mountScenesIn(app);
      app.querySelectorAll("[data-to]").forEach((a) => (a.onclick = () => document.getElementById(a.dataset.to)?.scrollIntoView({ behavior: "smooth" })));
      $("#markDone").onclick = () => { const done = !!store.get().lessons[l.id]; store.completeLesson(l.id, !done); toast(done ? "Marked as not complete" : "Lesson complete! 🎉"); route(); };
      const lq = $("#lessonQuiz"); if (lq) lq.onclick = () => startSession({ mode: "study", title: "Lesson quiz: " + l.title, ids: shuffle(qs.map((q) => q.id)).slice(0, 10) });
    } };
}

function viewLabs() {
  return `<div class="view"><div class="eyebrow">Visual Labs</div><h1>Animated architectures</h1>
  <p class="lead">Step through how requests, data and failures move through real AWS designs. Press <b>Play</b> or use the arrows. Each step explains <em>why</em> the design works.</p>
  <div class="grid g3 section">${SCENES.map((s) => `<a class="card hover" href="#/lab/${s.id}"><div class="row" style="gap:12px;margin-bottom:10px"><img class="icon" src="${iconUrl(s.icon)}" alt=""><span class="pill d${s.domain}">D${s.domain}</span><span class="pill">${s.steps.length} steps</span>${store.get().scenes[s.id] ? '<span class="pill">✓ seen</span>' : ""}</div><h3>${esc(s.title)}</h3><p class="muted" style="font-size:.88rem;margin:0">${esc(s.desc)}</p></a>`).join("")}</div></div>`;
}
function viewLab(id) {
  const s = sceneById.get(id); if (!s) return viewNotFound();
  const ls = LESSONS.filter((l) => (l.scenes || []).includes(id));
  return { html: `<div class="view"><div class="row" style="gap:8px;margin-bottom:10px"><a href="#/labs" class="dim">Visual Labs</a><span class="dim">/</span><span class="pill d${s.domain}">Domain ${s.domain}</span></div>
    <h1>${esc(s.title)}</h1><p class="lead">${esc(s.desc)}</p><div class="scene-slot" data-scene="${s.id}"></div>
    ${ls.length ? `<p class="muted">Covered in: ${ls.map((l) => `<a href="#/lesson/${l.id}">${esc(l.title)}</a>`).join(", ")}</p>` : ""}</div>`,
    after() { mountScenesIn(app); } };
}

// ---------- practice ----------
function pickWeighted(dist) {
  const st = store.get(); const ids = [];
  for (const [d, n] of Object.entries(dist)) {
    const pool = shuffle(QUESTIONS.filter((q) => q.d === +d)).sort((a, b) => (st.q[a.id]?.n || 0) - (st.q[b.id]?.n || 0));
    ids.push(...pool.slice(0, n).map((q) => q.id));
  }
  return shuffle(ids);
}

function viewPractice() {
  const st = store.get();
  const missed = QUESTIONS.filter((q) => st.q[q.id]?.n && !st.q[q.id].last).length;
  const flagged = QUESTIONS.filter((q) => st.q[q.id]?.flag).length;
  const unseen = QUESTIONS.filter((q) => !st.q[q.id]?.n).length;
  const total = Math.min(65, QUESTIONS.length);
  return { html: `<div class="view"><div class="eyebrow">Practice</div><h1>Exam practice</h1>
  <p class="lead">${QUESTIONS.length} original scenario questions written against the ${TRACK.code} exam guide. Every option has an explanation, so you learn why the distractors are wrong too.</p>
  ${st.session && !st.session.done && (st.session.track || "clf") === TRACK.id ? `<div class="card section row"><div style="flex:1"><b>Session in progress:</b> ${esc(st.session.title)} <span class="muted">(${Object.keys(st.session.ans).length}/${st.session.ids.length} answered)</span></div><button class="btn primary" id="resume">Resume</button><button class="btn ghost" id="discard">Discard</button></div>` : ""}
  <div class="grid g3 section">
    <div class="card mode-card"><div class="ic">⏱</div><h3>Full mock exam</h3><p class="muted" style="font-size:.9rem;margin:0">${total} questions weighted like the real exam (${DOMAINS.filter((d) => d.weight).map((d) => d.weight).join("/")}), ${Math.round((total / 65) * EXAM.minutes)} minutes, no hints until you submit. Pass mark here: ${EXAM.pass}%.</p><span class="spacer"></span><button class="btn primary" data-start="exam">Start timed exam</button></div>
    <div class="card mode-card"><div class="ic">📚</div><h3>Domain mini-exam</h3><p class="muted" style="font-size:.9rem;margin:0">20 timed questions from one domain (2 min each), scored like a mock. Do one after finishing each domain's lessons.</p>
      <select id="dmSel">${DOMAINS.filter((d) => d.weight).map((d) => `<option value="${d.id}">D${d.id} · ${esc(d.name)} (${QUESTIONS.filter((q) => q.d === d.id).length} in bank)</option>`).join("")}</select>
      <button class="btn" data-start="domain">Start mini-exam</button></div>
    <div class="card mode-card"><div class="ic">🎯</div><h3>Review mode</h3><p class="muted" style="font-size:.9rem;margin:0">Instant feedback and full explanations after each question. Best for learning.</p>
      <div class="row"><select id="rvDomain"><option value="0">All domains</option>${DOMAINS.filter((d) => d.weight).map((d) => `<option value="${d.id}">D${d.id} · ${esc(d.name)}</option>`).join("")}</select>
      <select id="rvCount"><option>10</option><option selected>20</option><option>40</option><option value="999">All</option></select></div>
      <button class="btn" data-start="review">Start review</button></div>
    <div class="card mode-card"><div class="ic">🧩</div><h3>Topic drill</h3><p class="muted" style="font-size:.9rem;margin:0">Focus on one service or concept.</p>
      <select id="tpSel">${topics.map((t) => `<option>${esc(t)}</option>`).join("")}</select>
      <button class="btn" data-start="topic">Drill topic</button></div>
    <div class="card mode-card"><div class="ic">↺</div><h3>Missed questions</h3><p class="muted" style="font-size:.9rem;margin:0">${missed} question${missed === 1 ? "" : "s"} you got wrong last time. Retake until all are green.</p><button class="btn" data-start="missed" ${missed ? "" : "disabled"}>Retry missed</button></div>
    <div class="card mode-card"><div class="ic">⚑</div><h3>Flagged</h3><p class="muted" style="font-size:.9rem;margin:0">${flagged} flagged for later review.</p><button class="btn" data-start="flagged" ${flagged ? "" : "disabled"}>Review flagged</button></div>
    <div class="card mode-card"><div class="ic">✦</div><h3>Unseen questions</h3><p class="muted" style="font-size:.9rem;margin:0">${unseen} you haven't attempted yet.</p><button class="btn" data-start="unseen" ${unseen ? "" : "disabled"}>Practice unseen</button></div>
  </div>
  <div class="section"><div class="section-head"><h2>History</h2>${st.exams.length ? `<button class="btn sm ghost" id="exportBtn">Export progress</button>` : ""}</div>
  ${st.exams.some((e) => (e.track || "clf") === TRACK.id) ? `<div class="grid">${st.exams.map((e, i) => ({ e, i })).filter(({ e }) => (e.track || "clf") === TRACK.id).reverse().slice(0, 20).map(({ e, i }) => `<a class="lesson-item" href="#/results/${i}"><div class="score-big" style="font-size:1.6rem;width:72px;color:${e.pct >= EXAM.pass ? "var(--ok)" : "var(--bad)"}">${e.pct}%</div><div style="flex:1"><div class="t">${esc(e.title)}</div><div class="s">${new Date(e.date).toLocaleString()} · ${e.correct}/${e.total}${e.secs ? " · " + fmtTime(e.secs) : ""}</div></div><span class="pill">${e.mode === "exam" ? "Mock" : "Review"}</span></a>`).join("")}</div>` : `<div class="empty">No sessions yet.</div>`}
  </div></div>`,
  after() {
    const r = $("#resume"); if (r) r.onclick = () => (location.hash = "#/quiz");
    const ds = $("#discard"); if (ds) ds.onclick = () => { store.setSession(null); route(); };
    const exb = $("#exportBtn"); if (exb) exb.onclick = () => { const b = new Blob([store.exportJSON()], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "saa-progress.json"; a.click(); };
    app.querySelectorAll("[data-start]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.start, st = store.get();
      if (k === "exam") startSession({ mode: "exam", title: "Full mock exam", ids: pickWeighted(EXAM.dist), limit: Math.round((Math.min(65, QUESTIONS.length) / 65) * EXAM.minutes * 60) });
      if (k === "domain") startDomainExam(+$("#dmSel").value);
      if (k === "review") { const d = +$("#rvDomain").value, n = +$("#rvCount").value; const pool = QUESTIONS.filter((q) => !d || q.d === d); startSession({ mode: "study", title: "Review" + (d ? ": " + dom(d).name : ": all domains"), ids: shuffle(pool.map((q) => q.id)).slice(0, n) }); }
      if (k === "topic") { const t = $("#tpSel").value; startSession({ mode: "study", title: "Topic drill: " + t, ids: shuffle(QUESTIONS.filter((q) => q.tags.includes(t)).map((q) => q.id)) }); }
      if (k === "missed") startSession({ mode: "study", title: "Missed questions", ids: shuffle(QUESTIONS.filter((q) => st.q[q.id]?.n && !st.q[q.id].last).map((q) => q.id)) });
      if (k === "flagged") startSession({ mode: "study", title: "Flagged questions", ids: QUESTIONS.filter((q) => st.q[q.id]?.flag).map((q) => q.id) });
      if (k === "unseen") startSession({ mode: "study", title: "Unseen questions", ids: shuffle(QUESTIONS.filter((q) => !st.q[q.id]?.n).map((q) => q.id)).slice(0, 20) });
    }));
  } };
}

function startDomainExam(d) {
  const ids = pickWeighted({ [d]: 20 });
  startSession({ mode: "exam", title: `Domain ${d} mini-exam: ${dom(d).name}`, ids, limit: ids.length * 120 });
}

function startSession({ mode, title, ids, limit = null }) {
  if (!ids.length) return toast("No questions available for that selection yet.");
  const order = {}; ids.forEach((id) => (order[id] = shuffle(qById.get(id).o.map((_, i) => i))));
  store.setSession({ track: TRACK.id, mode, title, ids, order, ans: {}, checked: {}, flags: {}, i: 0, start: Date.now(), limit, done: false });
  location.hash = "#/quiz";
  if (location.hash === "#/quiz") route();
}

function viewQuiz() {
  const s = store.get().session;
  if (s && s.track && s.track !== TRACK.id) setTrack(s.track);
  if (!s || s.done) return `<div class="view"><div class="empty">No active session. <a href="#/practice">Start one</a>.</div></div>`;
  const id = s.ids[s.i], q = qById.get(id);
  if (!q) { s.ids = s.ids.filter((x) => qById.has(x)); s.i = 0; store.setSession(s); return viewQuiz(); }
  const multi = q.a.length > 1, chosen = s.ans[id] || [], checked = s.mode === "study" && s.checked[id];
  const ord = s.order[id] || q.o.map((_, i) => i);
  const flagged = store.get().q[id]?.flag;
  const ok = checked && sameSet(chosen, q.a);
  return { html: `<div class="view">
    <div class="quiz-top">
      <b style="max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.title)}</b>
      <span class="pill">Question ${s.i + 1} / ${s.ids.length}</span>
      <span class="pill d${q.d}">D${q.d} · ${esc(dom(q.d).short)}</span>
      <span class="spacer"></span>
      ${s.limit ? `<span class="timer" id="timer">--:--</span>` : ""}
      <button class="btn sm ghost" id="flagBtn">${flagged ? "⚑ Flagged" : "⚐ Flag"}</button>
      ${s.mode === "exam" ? `<button class="btn sm" id="navToggle">Questions</button>` : ""}
      <button class="btn sm ${s.mode === "exam" ? "primary" : "ghost"}" id="finishBtn">${s.mode === "exam" ? "Submit exam" : "End session"}</button>
    </div>
    <div id="navPanel" class="card" style="display:none;margin-bottom:16px"><div class="qnav">${s.ids.map((x, k) => `<button data-go="${k}" class="${s.ans[x]?.length ? "ans" : ""} ${s.flags[x] ? "flag" : ""} ${k === s.i ? "cur" : ""}">${k + 1}</button>`).join("")}</div><small class="dim">Underlined = flagged in this exam.</small></div>
    <div class="qcard">
      <div class="qtext">${esc(q.q)}</div>
      ${multi ? `<p class="muted" style="font-size:.88rem;margin-top:-6px">Select <b>${q.a.length}</b> answers.</p>` : ""}
      <div class="opts">${ord.map((oi, k) => {
        let cls = chosen.includes(oi) ? "sel" : "";
        if (checked) { if (q.a.includes(oi)) cls = "right"; else if (chosen.includes(oi)) cls = "wrong"; else cls = ""; }
        return `<button class="opt ${cls}" data-o="${oi}" ${checked ? "disabled" : ""}><span class="lt">${LETTERS[k]}</span><span>${esc(q.o[oi])}</span></button>`; }).join("")}</div>
      ${checked ? `<div class="expl"><div class="verdict ${ok ? "ok" : "no"}">${ok ? "✓ Correct" : "✗ Not quite"}</div>
        ${ord.map((oi, k) => `<div class="expl-item ${q.a.includes(oi) ? "right" : chosen.includes(oi) ? "wrong" : ""}"><b>${LETTERS[k]} · ${q.a.includes(oi) ? "Correct" : "Incorrect"}${chosen.includes(oi) ? " · your choice" : ""}</b>${ex(q.e[oi])}</div>`).join("")}
        <div class="callout key"><span class="ci">→</span><div><b>Takeaway.</b> ${esc(q.k)}${q.es ? `<div class="tip-es">ES · ${esc(q.es)}</div>` : ""}</div></div>
        ${relatedLessons(q)}</div>` : ""}
      <div class="row" style="margin-top:22px">
        <button class="btn ghost" id="prevQ" ${s.i === 0 ? "disabled" : ""}>← Previous</button>
        <span class="spacer"></span>
        ${s.mode === "study" && !checked ? `<button class="btn primary" id="checkQ" ${chosen.length ? "" : "disabled"}>Check answer</button>` : ""}
        ${(s.mode === "exam" || checked) ? (s.i < s.ids.length - 1 ? `<button class="btn ${checked ? "primary" : ""}" id="nextQ">Next →</button>` : `<button class="btn primary" id="finishBtn2">${s.mode === "exam" ? "Review & submit" : "See results"}</button>`) : ""}
      </div>
    </div></div>`,
  after() {
    const S = () => store.get().session;
    app.querySelectorAll(".opt[data-o]").forEach((b) => (b.onclick = () => {
      const s2 = S(), oi = +b.dataset.o; let cur = s2.ans[id] || [];
      if (multi) cur = cur.includes(oi) ? cur.filter((x) => x !== oi) : [...cur, oi]; else cur = [oi];
      s2.ans[id] = cur; store.setSession(s2); route(true);
    }));
    const go = (k) => { const s2 = S(); s2.i = Math.max(0, Math.min(s2.ids.length - 1, k)); store.setSession(s2); route(true); window.scrollTo({ top: 0 }); };
    $("#prevQ").onclick = () => go(S().i - 1);
    const nx = $("#nextQ"); if (nx) nx.onclick = () => go(S().i + 1);
    const ck = $("#checkQ"); if (ck) ck.onclick = () => { const s2 = S(); s2.checked[id] = true; store.setSession(s2); store.recordAnswer(id, sameSet(s2.ans[id] || [], q.a)); route(true); };
    $("#flagBtn").onclick = () => { const f = store.toggleFlag(id); const s2 = S(); s2.flags[id] = f; store.setSession(s2); route(true); };
    const nt = $("#navToggle"); if (nt) nt.onclick = () => { const p = $("#navPanel"); p.style.display = p.style.display === "none" ? "block" : "none"; };
    app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
    const fin = () => {
      const s2 = S(); const unanswered = s2.ids.filter((x) => !(s2.ans[x] || []).length).length;
      if (s2.mode === "exam" && unanswered && !confirmInline(unanswered)) return;
      finishSession();
    };
    $("#finishBtn").onclick = fin; const f2 = $("#finishBtn2"); if (f2) f2.onclick = fin;
    if (s.limit) {
      const t = $("#timer");
      const tick = () => { const s2 = S(); if (!s2 || s2.done) return; const left = s2.limit - (Date.now() - s2.start) / 1000; t.textContent = fmtTime(left); t.classList.toggle("warn", left < 600); if (left <= 0) { toast("Time is up! Submitting."); finishSession(); } };
      tick(); const iv = setInterval(tick, 1000); cleanup.push(() => clearInterval(iv));
    }
  } };
}
let pendingConfirm = 0;
function confirmInline(n) {
  if (pendingConfirm && Date.now() - pendingConfirm < 4000) { pendingConfirm = 0; return true; }
  pendingConfirm = Date.now(); toast(`${n} unanswered. Click submit again to finish anyway.`); return false;
}
function relatedLessons(q) {
  const ls = LESSONS.filter((l) => (l.quiz || []).some((t) => q.tags.includes(t))).slice(0, 3);
  return ls.length ? `<div class="muted" style="font-size:.88rem">📘 Study: ${ls.map((l) => `<a href="#/lesson/${l.id}">${esc(l.title)}</a>`).join(" · ")}</div>` : "";
}

function finishSession() {
  const s = store.get().session; if (!s) return;
  const byDomain = {}; let correct = 0;
  s.ids.forEach((id) => {
    const q = qById.get(id); const ok = sameSet(s.ans[id] || [], q.a);
    byDomain[q.d] = byDomain[q.d] || [0, 0]; byDomain[q.d][1]++; if (ok) { byDomain[q.d][0]++; correct++; }
    if (s.mode === "exam") store.recordAnswer(id, ok);
    else if (!s.checked[id] && (s.ans[id] || []).length) store.recordAnswer(id, ok);
  });
  const rec = { track: TRACK.id, date: Date.now(), title: s.title, mode: s.mode, ids: s.ids, ans: s.ans, order: s.order, correct, total: s.ids.length, pct: Math.round((correct / s.ids.length) * 100), byDomain, secs: Math.round((Date.now() - s.start) / 1000) };
  store.addExam(rec); store.setSession(null);
  location.hash = "#/results/" + (store.get().exams.length - 1);
}

function viewResults(i) {
  const e = store.get().exams[+i]; if (!e) return viewNotFound();
  if (e.track && e.track !== TRACK.id) setTrack(e.track);
  const scaled = Math.round(100 + 900 * (e.correct / e.total));
  const pass = e.pct >= EXAM.pass;
  return { html: `<div class="view"><div class="eyebrow">Results</div><h1>${esc(e.title)}</h1>
    <div class="grid g2 section">
      <div class="card row" style="gap:24px">${gauge(e.pct, "score")}<div><div class="verdict ${pass ? "ok" : "no"}" style="font-size:1.4rem">${pass ? "PASS" : "Keep going"}</div><p class="muted" style="margin:6px 0">${e.correct} of ${e.total} correct · ${fmtTime(e.secs)}</p>${e.mode === "exam" ? `<p class="muted" style="font-size:.85rem;margin:0">Rough scaled estimate: <b>${scaled}</b>/1000 (real exam pass = ${EXAM.passScaled}; AWS scaling is not public, so treat this as a guide).</p>` : ""}</div></div>
      <div class="card"><h3>By domain</h3>${Object.entries(e.byDomain).sort().map(([d, [c, t]]) => `<div style="margin:10px 0"><div class="row" style="justify-content:space-between;font-size:.88rem"><span><b style="color:${dom(+d).color}">D${d}</b> ${esc(dom(+d).name)}</span><span>${c}/${t} · ${Math.round((c / t) * 100)}%</span></div>${bar(Math.round((c / t) * 100), dom(+d).color)}</div>`).join("")}</div>
    </div>
    <div class="row section"><a class="btn primary" href="#/practice">Back to practice</a><button class="btn" id="retryWrong">Retry the ones I missed</button></div>
    <h2>Answer review</h2>
    <div class="grid">${e.ids.map((id, k) => { const q = qById.get(id); if (!q) return ""; const ch = e.ans[id] || []; const ok = sameSet(ch, q.a); const ord = e.order?.[id] || q.o.map((_, i) => i);
      return `<details class="card" ${ok ? "" : ""}><summary style="cursor:pointer;list-style:none" class="row"><span class="verdict ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"}</span><b>Q${k + 1}</b><span class="pill d${q.d}">D${q.d}</span><span class="muted" style="flex:1;min-width:200px;font-size:.92rem">${esc(q.q.slice(0, 140))}…</span></summary>
      <div style="margin-top:14px"><div class="qtext" style="font-size:.98rem">${esc(q.q)}</div>
      ${ord.map((oi, kk) => `<div class="expl-item ${q.a.includes(oi) ? "right" : ch.includes(oi) ? "wrong" : ""}" style="margin:8px 0"><b>${LETTERS[kk]} · ${q.a.includes(oi) ? "Correct" : "Incorrect"}${ch.includes(oi) ? " · your choice" : ""}</b><div style="color:var(--text);margin-bottom:4px">${esc(q.o[oi])}</div>${ex(q.e[oi])}</div>`).join("")}
      <div class="callout key"><span class="ci">→</span><div><b>Takeaway.</b> ${esc(q.k)}${q.es ? `<div class="tip-es">ES · ${esc(q.es)}</div>` : ""}</div></div>${relatedLessons(q)}</div></details>`; }).join("")}</div></div>`,
    after() { animateBars(); $("#retryWrong").onclick = () => { const w = e.ids.filter((id) => qById.has(id) && !sameSet(e.ans[id] || [], qById.get(id).a)); startSession({ mode: "study", title: "Retry missed from: " + e.title, ids: w }); }; } };
}

// ---------- flashcards ----------
function allCards(lessonId) {
  return LESSONS.filter((l) => !lessonId || l.id === lessonId).flatMap((l) => (l.cards || []).map(([f, b], i) => ({ id: `${l.id}#${i}`, f, b, l })));
}
function viewFlashcards(lessonId) {
  const deckAll = allCards(lessonId);
  const now = Date.now();
  const due = deckAll.filter((c) => store.fcGet(c.id).due <= now);
  const deck = shuffle(due.length ? due : deckAll);
  let i = 0;
  const mastered = deckAll.filter((c) => store.fcGet(c.id).box >= 3).length;
  return { html: `<div class="view"><div class="eyebrow">Flashcards · spaced repetition</div><h1>${lessonId ? esc(lessonById.get(lessonId)?.title || "") : "All flashcards"}</h1>
    <p class="lead">Click the card to flip. <b>Got it</b> moves a card to a later box (1, 3, 7, 16, 35 days); <b>Again</b> sends it back to today. ${due.length} due now · ${mastered}/${deckAll.length} mastered.</p>
    <div class="row section"><select id="deckSel"><option value="">All lessons</option>${LESSONS.filter((l) => l.cards?.length).map((l) => `<option value="${l.id}" ${l.id === lessonId ? "selected" : ""}>${esc(l.title)}</option>`).join("")}</select></div>
    ${deck.length ? `<div class="fc-wrap"><div class="fc" id="fc"><div class="face front"><small id="fcMeta"></small><div class="q" id="fcQ"></div><p class="dim" style="margin-top:18px;font-size:.85rem">click to reveal</p></div><div class="face back"><small>answer</small><div class="a" id="fcA"></div></div></div>
    <div class="row" style="justify-content:center;margin-top:20px"><button class="btn" id="fcAgain">↺ Again</button><button class="btn primary" id="fcGood">✓ Got it</button></div><p class="dim" style="text-align:center;font-size:.85rem" id="fcCount"></p></div>` : `<div class="empty">No cards here yet.</div>`}</div>`,
    after() {
      $("#deckSel").onchange = (ev) => (location.hash = "#/flashcards" + (ev.target.value ? "/" + ev.target.value : ""));
      if (!deck.length) return;
      const fc = $("#fc");
      const show = () => { const c = deck[i % deck.length]; fc.classList.remove("flip"); setTimeout(() => { $("#fcQ").innerHTML = c.f; $("#fcA").innerHTML = c.b; $("#fcMeta").textContent = c.l.title + " · box " + store.fcGet(c.id).box; }, 150); $("#fcCount").textContent = `Card ${(i % deck.length) + 1} of ${deck.length}`; };
      fc.onclick = () => fc.classList.toggle("flip");
      $("#fcGood").onclick = () => { store.fcGrade(deck[i % deck.length].id, true); i++; show(); };
      $("#fcAgain").onclick = () => { store.fcGrade(deck[i % deck.length].id, false); i++; show(); };
      show();
    } };
}

// ---------- cheat sheets ----------
function viewCheats(tab) {
  const tabs = [...CHEATS.map((c) => [c.id, c.title]), ["keywords", "Keyword decoder"]];
  const cur = tab || tabs[0][0];
  let body;
  if (cur === "keywords") body = `<p class="muted">The exam hides the answer in its wording. Learn these cues.</p><div class="kw">${KEYWORDS.map(([k, v]) => `<div>${esc(k)}</div><div>${v}</div>`).join("")}</div>`;
  else { const c = CHEATS.find((x) => x.id === cur) || CHEATS[0]; body = `${c.intro ? `<p class="muted">${c.intro}</p>` : ""}<div class="tbl-wrap"><table class="cmp"><thead><tr>${c.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${c.rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${c.note ? `<div class="callout key"><span class="ci">🔑</span><div>${c.note}</div></div>` : ""}`; }
  return `<div class="view"><div class="eyebrow">Cheat sheets</div><h1>Compare services side by side</h1><p class="lead">Many ${TRACK.code} questions come down to choosing between similar services. These tables show the deciding differences.</p>
    <div class="tabs section">${tabs.map(([id, t]) => `<button class="${id === cur ? "on" : ""}" onclick="location.hash='#/cheats/${id}'">${esc(t)}</button>`).join("")}</div>${body}</div>`;
}

function viewNotFound() { return `<div class="view"><div class="empty">Page not found. <a href="#/">Go home</a></div></div>`; }

// ---------- router ----------
function route(keepScroll) {
  cleanup.forEach((f) => { try { f(); } catch {} }); cleanup = [];
  const [path, arg] = (location.hash.replace(/^#\/?/, "").split("#")[0] || "").split("/");
  let v;
  switch (path) {
    case "": v = viewHome(); break;
    case "track": setTrack(arg); location.replace("#/"); return;
    case "vouchers": v = viewLesson("vouchers"); break;
    case "learn": v = viewLearn(); break;
    case "lesson": v = viewLesson(arg); break;
    case "strategy": v = viewLesson(TRACK.id + "-strategy"); break;
    case "labs": v = viewLabs(); break;
    case "lab": v = viewLab(arg); break;
    case "practice": v = viewPractice(); break;
    case "quiz": v = viewQuiz(); break;
    case "results": v = viewResults(arg); break;
    case "flashcards": v = viewFlashcards(arg); break;
    case "cheats": v = viewCheats(arg); break;
    default: v = viewNotFound();
  }
  const html = typeof v === "string" ? v : v.html;
  app.innerHTML = html;
  if (v.after) v.after();
  animateGauges(); animateBars(); updateMini();
  const navKey = { lesson: "learn", lab: "labs", quiz: "practice", results: "practice", "": "home" }[path] ?? path;
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
  if (!keepScroll) { window.scrollTo({ top: 0 }); const anchor = location.hash.split("#")[2]; if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" }), 100); }
}
window.addEventListener("hashchange", () => route());
document.addEventListener("keydown", (ev) => {
  if (!location.hash.startsWith("#/quiz") || ev.target.tagName === "SELECT") return;
  const k = ev.key.toUpperCase(); const idx = LETTERS.indexOf(k);
  if (idx >= 0 && idx < 6) { const b = app.querySelectorAll(".opt[data-o]")[idx]; if (b && !b.disabled) b.click(); }
  if (ev.key === "ArrowRight") $("#nextQ")?.click();
  if (ev.key === "ArrowLeft") $("#prevQ")?.click();
  if (ev.key === "Enter") ($("#checkQ") || $("#nextQ"))?.click();
});
route();
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-dexam]"); if (b) startDomainExam(+b.dataset.dexam); });

function applyTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem("saa-theme", t); } catch {} const b = document.getElementById("themeBtn"); if (b) b.textContent = t === "dark" ? "☀ Light mode" : "☾ Dark mode"; }
applyTheme(document.documentElement.dataset.theme || "light");
document.getElementById("themeBtn")?.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

document.querySelectorAll("[data-track]").forEach((b) => b.addEventListener("click", () => { setTrack(b.dataset.track); location.hash = "#/"; route(); }));
