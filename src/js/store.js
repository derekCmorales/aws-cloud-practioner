// Progress store (localStorage, per browser). Wrapped in try/catch so the app
// still works where storage is blocked.
const KEY = "saa-academy-v1";
const blank = () => ({ q: {}, lessons: {}, exams: [], fc: {}, days: [], session: null, scenes: {} });
let state = blank();
try { const raw = localStorage.getItem(KEY); if (raw) state = { ...blank(), ...JSON.parse(raw) }; } catch {}

function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
const today = () => new Date().toISOString().slice(0, 10);
function touchDay() { const d = today(); if (!state.days.includes(d)) { state.days.push(d); state.days = state.days.slice(-400); } }

export const store = {
  get: () => state,
  recordAnswer(id, ok) {
    const r = state.q[id] || { n: 0, c: 0 };
    r.n++; if (ok) r.c++; r.last = ok ? 1 : 0; r.t = Date.now();
    state.q[id] = r; touchDay(); save();
  },
  toggleFlag(id) { const r = state.q[id] || { n: 0, c: 0 }; r.flag = !r.flag; state.q[id] = r; save(); return r.flag; },
  completeLesson(id, v = true) { if (v) state.lessons[id] = Date.now(); else delete state.lessons[id]; touchDay(); save(); },
  seenScene(id) { state.scenes[id] = Date.now(); save(); },
  addExam(rec) { state.exams.push(rec); state.exams = state.exams.slice(-60); touchDay(); save(); },
  setSession(s) { state.session = s; save(); },
  fcGet(id) { return state.fc[id] || { box: 0, due: 0 }; },
  fcGrade(id, good) {
    const r = state.fc[id] || { box: 0, due: 0 };
    const gaps = [0, 1, 3, 7, 16, 35]; // days per Leitner box
    r.box = good ? Math.min(5, r.box + 1) : 0;
    r.due = Date.now() + gaps[r.box] * 864e5;
    state.fc[id] = r; touchDay(); save();
  },
  streak() {
    const set = new Set(state.days); let s = 0; const d = new Date();
    if (!set.has(today())) d.setDate(d.getDate() - 1);
    while (set.has(d.toISOString().slice(0, 10))) { s++; d.setDate(d.getDate() - 1); }
    return s;
  },
  reset() { state = blank(); save(); },
  exportJSON() { return JSON.stringify(state); },
  importJSON(txt) { const o = JSON.parse(txt); state = { ...blank(), ...o }; save(); },
};
