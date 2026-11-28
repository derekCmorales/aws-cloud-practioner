// Content validator for all tracks: run with `npm run check`.
import { existsSync } from "node:fs";
import { TRACKS } from "../src/content/index.js";

const errors = [], warns = [];
const icon = (p) => existsSync(new URL(`../public/icons/${p}.svg`, import.meta.url));
const allIds = new Set();
for (const T of Object.values(TRACKS)) {
  const { DOMAINS, LESSONS, QUESTIONS, SCENES, CHEATS } = T; const P = `[${T.code}]`;
  for (const q of QUESTIONS) {
    const where = `${P} question ${q.id}`;
    if (allIds.has(q.id)) errors.push(`${where}: duplicate id`); allIds.add(q.id);
    if (!DOMAINS.some((d) => d.id === q.d && d.weight)) errors.push(`${where}: bad domain ${q.d}`);
    if (!q.q || !q.k) errors.push(`${where}: missing stem or takeaway`);
    if (!Array.isArray(q.tags) || !q.tags.length) errors.push(`${where}: no tags`);
    if (!q.o || q.o.length !== q.e?.length) errors.push(`${where}: options/explanations length mismatch`);
    if (!q.a?.length || q.a.some((i) => i < 0 || i >= q.o.length)) errors.push(`${where}: bad answer index`);
    const multi = q.a.length > 1;
    if (multi && q.o.length < 5) errors.push(`${where}: multiple response needs 5+ options`);
    if (!multi && q.o.length !== 4) warns.push(`${where}: single answer with ${q.o.length} options`);
    if (multi) { const n = { 2: "TWO", 3: "THREE" }[q.a.length]; if (!q.q.includes(`Select ${n}`)) errors.push(`${where}: answer count doesn't match stem`); }
    if (!multi && /Select (TWO|THREE)/.test(q.q)) errors.push(`${where}: stem says select multiple but has one answer`);
    q.e.forEach((t, i) => { const r = q.a.includes(i); if (r && !/^Correct/.test(t)) warns.push(`${where}: correct option ${i} explanation doesn't start with 'Correct'`); if (!r && /^Correct/.test(t)) errors.push(`${where}: wrong option ${i} marked Correct`); });
  }
  const sids = new Set();
  for (const s of SCENES) {
    const where = `${P} scene ${s.id}`; if (!s.steps) { errors.push(`${where}: missing (bad pick?)`); continue; }
    sids.add(s.id); if (!icon(s.icon)) errors.push(`${where}: missing icon ${s.icon}`);
    const nids = new Set(s.nodes.map((n) => n.id)); const eids = new Set();
    s.nodes.forEach((n) => { if (!icon(n.icon)) errors.push(`${where}: node ${n.id} missing icon ${n.icon}`); });
    s.edges.forEach((e) => { if (!nids.has(e.a) || !nids.has(e.b)) errors.push(`${where}: edge ${e.a}-${e.b} bad node`); eids.add(e.id || `${e.a}-${e.b}`); });
    s.steps.forEach((st, i) => {
      (st.flow || []).forEach((f) => { if (!nids.has(f[0]) || !nids.has(f[1])) errors.push(`${where} step ${i}: flow bad node`); });
      [...(st.show || []), ...(st.hide || [])].forEach((x) => { if (!nids.has(x) && !eids.has(x)) errors.push(`${where} step ${i}: show/hide ${x} unknown`); });
      [...(st.hl || []), ...(st.dim || []), ...(st.fail || []), ...(st.heal || [])].forEach((x) => { if (!nids.has(x)) errors.push(`${where} step ${i}: ${x} unknown node`); });
      (st.badge || []).forEach((b) => { if (!nids.has(b.at)) errors.push(`${where} step ${i}: badge at ${b.at} unknown`); });
    });
  }
  const tags = new Set(QUESTIONS.flatMap((q) => q.tags)); const lids = new Set();
  for (const l of LESSONS) {
    const where = `${P} lesson ${l.id}`; if (lids.has(l.id)) errors.push(`${where}: duplicate`); lids.add(l.id);
    if (!icon(l.icon)) errors.push(`${where}: missing icon ${l.icon}`);
    (l.scenes || []).forEach((s) => { if (!sids.has(s)) errors.push(`${where}: unknown scene ${s}`); });
    l.blocks.forEach(([t, v]) => { if (t === "scene" && !sids.has(v)) errors.push(`${where}: block scene ${v} unknown`); if (t === "svc") v.forEach(([ic]) => { if (!icon(ic)) errors.push(`${where}: svc icon ${ic} missing`); }); });
    (l.quiz || []).forEach((t) => { if (!tags.has(t)) warns.push(`${where}: quiz tag '${t}' matches no question`); });
    if (l.domain && !QUESTIONS.some((q) => q.tags.some((t) => (l.quiz || []).includes(t)))) errors.push(`${where}: no questions for lesson quiz`);
  }
  if (!lids.has(`${T.id}-strategy`)) errors.push(`${P}: missing ${T.id}-strategy lesson`);
  const distSum = Object.values(T.EXAM.dist).reduce((a, b) => a + b, 0); if (distSum !== 65) errors.push(`${P}: exam dist sums to ${distSum}`);
  const byD = {}; QUESTIONS.forEach((q) => (byD[q.d] = (byD[q.d] || 0) + 1));
  Object.entries(T.EXAM.dist).forEach(([d, n]) => { if ((byD[d] || 0) < n) errors.push(`${P}: domain ${d} has ${byD[d] || 0} questions, mock needs ${n}`); });
  const multi = QUESTIONS.filter((q) => q.a.length > 1).length;
  console.log(`${P} Questions: ${QUESTIONS.length} ${JSON.stringify(byD)} multi ${multi} · Lessons: ${LESSONS.length} · Scenes: ${SCENES.length} · Cheats: ${CHEATS.length} · Cards: ${LESSONS.reduce((a, l) => a + (l.cards?.length || 0), 0)}`);
}
warns.forEach((w) => console.log("WARN", w));
errors.forEach((e) => console.log("ERROR", e));
if (errors.length) { console.log(`${errors.length} error(s)`); process.exit(1); }
console.log("Content OK");
