"use strict";

const $ = selector => document.querySelector(selector);
const icons = {
  today: '<path d="M3 16h18M5 20h14M7 16a5 5 0 0 1 10 0M12 3v3M3.6 8.6l2.2 2.2M20.4 8.6l-2.2 2.2M2 14h2M20 14h2"/>',
  support: '<path d="M20 5c-2.3-2.2-5.7-1.6-8 1.2C9.7 3.4 6.3 2.8 4 5c-2.3 2.2-2 5.3.2 7.8L12 21l7.8-8.2C22 10.3 22.3 7.2 20 5Z"/>',
  journal: '<path d="M3 4.5c4.1-1 6.9-.4 9 1.1 2.1-1.5 4.9-2.1 9-1.1v14c-3.8-.8-6.7-.1-9 1.5-2.3-1.6-5.2-2.3-9-1.5zM12 5.6V20"/>',
  insights: '<path d="M3.5 3.5v16h17M8 15v-4m5 4V7m5 8v-6"/>',
  data: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/>',
  leaf: '<path d="M4 20c0-4 3-10 12-13M5 15C2 7 11 4 21 3c-1 10-6 16-14 14"/>',
  edit: '<path d="m4 16-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',
  face: '<circle cx="12" cy="12" r="9"/><path d="M8 14.5q4 4 8 0M8.5 9.5h.01m7 0h.01"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  wind: '<path d="M3 9h12a3 3 0 1 0-3-3M2 13h16a3 3 0 1 0 0-6M5 17h7a2.5 2.5 0 1 1-2.5 2.5"/>',
  waves: '<path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0"/>',
  ground: '<path d="M12 21V10m0 7c-5 0-8-3-8-7 5 0 8 3 8 7Zm0-4c5 0 8-3 8-8-5 0-8 3-8 8ZM7 21h10"/>',
  sparkle: '<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  thought: '<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 17-5Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/>'
};
function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

const views = {
  today: ['Today','A little space to check in with yourself.'],
  support: ['Support','Find a little steadiness, one moment at a time.'],
  journal: ['Journal','Give your thoughts a place to land.'],
  insights: ['Insights','A look at what you’ve recorded over the past seven days.']
};
const moods = ['Rough','Low','Okay','Good','Great'];
const exercises = {
  reframe: { name:'A kinder thought', description:'Look at a thought from a different angle.', icon:'thought', color:'lavender',
    prompts:['What thought has been on your mind?','What else might be true?','What would you say to a friend having this thought?'] },
  control: { name:'Circle of control', description:'Find one small thing you can influence.', icon:'compass', color:'peach',
    prompts:['What’s taking up space in your mind?','Which part is within your control today?','What small action feels possible?'] },
  notice: { name:'Notice the good', description:'Spend a moment with something that felt good.', icon:'sparkle', color:'sage',
    prompts:['What’s one small thing you appreciated today?','What did you notice about that moment?','What would you like to carry forward?'] }
};
const practiceNames = {breath:'Breathing break',ground:'Grounding',...Object.fromEntries(Object.entries(exercises).map(([k,v])=>[k,v.name]))};
const prompts = ['What made today feel a little easier?','What would you like to make space for today?','What’s one small thing you did for yourself?','Where did you feel most like yourself today?','What would you like to remember about today?','When did you notice a moment of calm?','What helped you take your next step?'];
const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateObject = key => new Date(key+'T12:00:00');
const dateLabel = (key, options) => dateObject(key).toLocaleDateString('en-US',options);
const dayNumber = key => Math.floor(Date.parse(key+'T00:00:00Z') / 86400000);
function validDate(key) {
  return typeof key === 'string' && /^\d{4}-\d\d-\d\d$/.test(key) && key >= '0001-01-01' && dateKey(dateObject(key)) === key;
}
function recentDays() {
  const d = new Date();
  d.setHours(12,0,0,0);
  d.setDate(d.getDate()-6);
  return Array.from({length:7}, () => { const key = dateKey(d); d.setDate(d.getDate()+1); return key; });
}
const key = 'daywell.workspace.v1';
const MAX_BYTES = 8 * 1024 * 1024;
function freshState() {
  return {version:1, updated:0, goal:{text:'Take today one step at a time.',start:dateKey()}, moods:{}, journal:{}, urges:[], practices:[]};
}
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const shortText = (x,limit) => typeof x === 'string' && x.length <= limit;
const goodText = (x,limit) => shortText(x,limit) && x.trim().length > 0;
const inRange = (x,min,max) => Number.isInteger(x) && x >= min && x <= max;
const datedMap = (x,check) => record(x) && Object.entries(x).every(([d,v])=>validDate(d) && check(v));
function decode(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_BYTES) throw Error('size');
  const data = JSON.parse(raw);
  if (!record(data) || data.version !== 1 || !Number.isSafeInteger(data.updated) || data.updated < 0 || data.updated > 8640000000000000 ||
      !record(data.goal) || !goodText(data.goal.text,120) || !validDate(data.goal.start) || data.goal.start > dateKey() ||
      !datedMap(data.moods,x=>inRange(x,1,5)) || !datedMap(data.journal,x=>goodText(x,5000)) ||
      !Array.isArray(data.urges) || !Array.isArray(data.practices)) throw Error('format');
  const urges = data.urges.map(x=>{
    if (!record(x) || !validDate(x.date) || !inRange(x.intensity,1,10) || !shortText(x.note,500)) throw Error('urge');
    return {date:x.date,intensity:x.intensity,note:x.note};
  });
  const practices = data.practices.map(x=>{
    if (!record(x) || !validDate(x.date) || typeof x.type !== 'string' || !Object.hasOwn(practiceNames,x.type) ||
        !Array.isArray(x.answers) || x.answers.length !== (exercises[x.type] ? 3 : 0) || !x.answers.every(a=>goodText(a,1200))) throw Error('practice');
    return {date:x.date,type:x.type,answers:[...x.answers]};
  });
  return {version:1,updated:data.updated,goal:{text:data.goal.text,start:data.goal.start},moods:{...data.moods},journal:{...data.journal},urges,practices};
}

let state = freshState(), storageMode = 'memory', damaged = false;
function readStorage(name) {
  try {
    const store = window[name];
    const raw = store.getItem(key);
    if (!raw) return {store};
    try { return {store, data:decode(raw)}; }
    catch { return {store, damaged:true}; }
  } catch { return {}; }
}
function useStore(store,raw) {
  try { store.setItem(key,raw); return true; } catch { return false; }
}
function clearStore(store) {
  try { store.removeItem(key); return store.getItem(key) === null; } catch { return false; }
}
function canWrite(store) {
  const probe = key + '.probe.' + Math.random().toString(36).slice(2);
  try { store.setItem(probe,'1'); store.removeItem(probe); return true; }
  catch { return false; }
}
let local, session;
let localEraseFailed = false, sessionEraseFailed = false;
function loadState() {
  const l = readStorage('localStorage'), s = readStorage('sessionStorage');
  local = l.store; session = s.store;
  damaged = Boolean(l.damaged);
  if (s.data && (!l.data || s.data.updated > l.data.updated)) state = s.data;
  else if (l.data) state = l.data;
  persist(false);
}
function persist(change=true) {
  if (change) state.updated = Date.now();
  const raw = JSON.stringify(state);
  if (!damaged && !localEraseFailed && useStore(local,raw)) {
    storageMode = 'local';
    if (!sessionEraseFailed) clearStore(session);
  } else if (!sessionEraseFailed && useStore(session,raw)) storageMode = 'session';
  else storageMode = 'memory';
  updateStorageStatus();
}
function updateStorageStatus() {
  const notice = $('#storage-notice');
  $('#storage-label').textContent = storageMode === 'local' ? 'Saved on this device' : storageMode === 'session' ? 'Saved in this tab' : 'This visit only';
  $('#state-dot').classList.toggle('limited',storageMode !== 'local');
  const messages = [];
  if (localEraseFailed) messages.push('Device storage could not be cleared or verified.');
  if (sessionEraseFailed) messages.push('Tab storage could not be cleared or verified.');
  if (damaged) messages.push('An unreadable saved copy is being preserved.');
  if (storageMode === 'session') messages.push('Changes last for this tab session. Export a backup from Data and privacy to keep them.');
  if (storageMode === 'memory') messages.push('Changes last for this visit. Export a backup from Data and privacy before leaving.');
  notice.hidden = !messages.length;
  notice.textContent = messages.join(' ');
}
loadState();

function refreshLocal() {
  if (storageMode !== 'local') return false;
  const snapshot = readStorage('localStorage');
  if (snapshot.damaged) { damaged = true; return false; }
  if (!snapshot.store) return false;
  state = snapshot.data || freshState();
  return true;
}
function editState(change) {
  refreshLocal();
  change(state);
  persist();
}

const dialog = $('#dialog');
let route = 'today', draftDate = dateKey(), toastTimer, stopActive = null, lastDay = dateKey();
let refreshAfterClose = false;
const todayPrompt = () => prompts[dayNumber(dateKey()) % prompts.length];
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(()=> { $('#toast').textContent = ''; },3200);
}
function cleanActivity() {
  if (stopActive) { stopActive(); stopActive = null; }
}
function modal(title,body) {
  cleanActivity();
  $('#dialog-title').textContent = title;
  $('#dialog-body').innerHTML = body;
  if (!dialog.open) dialog.showModal();
  else (dialog.querySelector('[autofocus]') || $('#close-dialog')).focus();
}
function dismiss() { if (dialog.open) dialog.close(); }
dialog.addEventListener('close',()=>{
  if (dialog.open) return;
  cleanActivity();
  if (refreshAfterClose) render({preserveJournal:true});
});
$('#close-dialog').innerHTML = icon('close');
$('#close-dialog').onclick = dismiss;
dialog.addEventListener('click',e=> { if (e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss(); } });
function section(title,link='') { return `<div class="section-head"><h2 class="section-heading">${title}</h2>${link}</div>`; }
function face(level) {
  const colors = ['#dcd0e0','#cedbe7','#f2dcac','#dce5b5','#b8d5b9'];
  const mouths = ['M15 31q9-10 18 0','M16 30q8-6 16 0','M17 29h14','M15 27q9 9 18 0','M14 26q10 15 20 0Z'];
  const eyes = level===5 ? '<path d="M12 20q3-5 6 0m12 0q3-5 6 0"/>' : '<path d="M16 19v2m16-2v2"/>';
  return `<svg class="mood-face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${colors[level-1]}"/><g stroke="#3b493d" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${eyes}<path d="${mouths[level-1]}"/></g></svg>`;
}
function tile(action,title,sub,art,color) {
  return `<button class="tool-tile" type="button" data-action="${action}"><span class="glyph ${color}">${icon(art)}</span><span><strong>${title}</strong><small>${sub}</small></span></button>`;
}
function renderToday() {
  const day = dateKey(), selected = state.moods[day];
  return `<section class="hero" aria-label="Your personal goal"><div class="hero-copy"><span class="eyebrow">${icon('leaf')} Your personal goal</span><h2>Day ${Math.max(1,dayNumber(day)-dayNumber(state.goal.start)+1)}</h2><p class="hero-goal">${escapeHTML(state.goal.text)}</p><button class="hero-button" data-action="goal">${icon('edit')} Edit goal</button></div><div class="hero-art"><img src="assets/daybreak.webp" alt="A winding river beneath pine-covered hills and an apricot sun."></div></section>
  <div class="today-row"><section class="card"><span class="eyebrow">${icon('face')} Daily check-in</span><h2>How are you feeling?</h2><div class="moods" role="group" aria-label="Today's mood">${moods.map((m,i)=>`<button class="mood" data-mood="${i+1}" aria-pressed="${selected===i+1}">${face(i+1)}<span>${m}</span></button>`).join('')}</div></section>
  <section class="card reflection"><span class="eyebrow">${icon('journal')} Daily reflection</span><h2>${todayPrompt()}</h2><button class="text-btn" data-action="reflect">${state.journal[day] ? 'Edit reflection' : 'Write a reflection'} ${icon('arrow')}</button></section></div>
  ${section('Your toolkit','<a class="text-btn" href="#support">View support '+icon('arrow')+'</a>')}<div class="tool-grid">${tile('breath','Breathing break','One quiet minute','wind','lavender')}${tile('urge','Urge check-in','Notice the intensity','waves','peach')}${tile('ground','Grounding','Connect with your senses','ground','sage')}</div>`;
}
function history(title,content) { return `<section class="card"><h2>${title}</h2><div class="entry-list" style="margin-top:16px">${content}</div></section>`; }
function empty(text) { return `<p class="empty">${text}</p>`; }
function renderSupport() {
  const recent = state.urges.slice(-7).reverse();
  return `<div class="split-grid"><section class="card"><div class="card-top"><span class="glyph peach">${icon('waves')}</span><h2>Urge check-in</h2></div><p class="subtle">Notice how strong an urge feels right now. You can add a note about what was happening.</p><div class="actions"><button class="button" data-action="urge">Log an urge ${icon('arrow')}</button></div></section>
  <section class="card"><div class="card-top"><span class="glyph lavender">${icon('wind')}</span><h2>Take a pause</h2></div><div class="quick-list">${tile('breath','Breathing break','A one-minute breathing guide','wind','lavender')}${tile('ground','Grounding','A five-senses exercise','ground','sage')}</div></section></div>
  ${section('Recent check-ins')}<div class="card entry-list">${recent.length ? recent.map(u=>`<article class="entry"><div class="entry-heading"><strong>Intensity ${u.intensity} of 10</strong><small>${dateLabel(u.date,{month:'short',day:'numeric',year:'numeric'})}</small></div>${u.note ? '<p>'+escapeHTML(u.note)+'</p>' : ''}</article>`).join('') : empty('Your urge check-ins will appear here. You can log one whenever you want to notice how you feel.')}</div>`;
}
function renderJournal() {
  const dates = Object.keys(state.journal).sort().reverse();
  return `<div class="split-grid"><section class="card"><div class="card-top"><span class="glyph peach">${icon('journal')}</span><h2>Your reflection</h2></div>
    <p class="subtle">Write freely, or start with today’s prompt. ${todayPrompt()}</p>
    <form id="journal-form"><label class="field">Reflection date<input id="journal-date" name="date" type="date" max="${dateKey()}" value="${draftDate}" required></label>
    <label class="field">Your words<textarea name="words" id="journal-words" rows="5" maxlength="5000" placeholder="What’s on your mind?" required>${escapeHTML(state.journal[draftDate] || '')}</textarea></label>
    <div class="actions"><button class="button" type="submit">Save reflection</button></div></form></section>
    <section class="card"><div class="card-top"><span class="glyph lavender">${icon('thought')}</span><h2>Guided thoughts</h2></div><p class="subtle">Try three short prompts at your own pace.</p><div class="quick-list" style="margin-top:16px">${Object.entries(exercises).map(([k,x])=>tile(k,x.name,x.description,x.icon,x.color)).join('')}</div></section></div>
    ${section('Past reflections')}<div class="card entry-list">${dates.length ? dates.map(d=>`<article class="entry"><div class="entry-heading"><strong>${dateLabel(d,{weekday:'short',month:'short',day:'numeric',year:'numeric'})}</strong><button class="text-btn" data-date="${d}" aria-label="Edit reflection for ${d}">Edit ${icon('edit')}</button></div><p>${escapeHTML(state.journal[d])}</p></article>`).join('') : empty('Your saved reflections will appear here. Choose a date above to start your first one.')}</div>`;
}


function renderInsights() {
  const days = recentDays();
  const urges = state.urges.filter(u=>days.includes(u.date));
  const practices = state.practices.filter(p=>days.includes(p.date));
  const moodCount = days.filter(d=>state.moods[d]).length;
  function stat(label,value,note) { return `<div class="card stat"><span class="eyebrow">${label}</span><strong>${value}</strong><small>${note}</small></div>`; }
  return `<div class="stats">${stat('Mood check-ins',moodCount,'of 7 days')}${stat('Urges logged',urges.length,'in the past week')}${stat('Exercises',practices.length,'completed this week')}</div>
    <div class="stack"><section class="card"><h2>Mood this week</h2><p class="subtle">${moodCount ? 'Each bar shows the mood you chose that day.' : 'Your daily mood check-ins will appear here.'}</p>
    <div class="chart">${days.map(d=>{const val=state.moods[d];return `<div class="chart-day"><span>${val ? moods[val-1] : '—'}</span><div class="chart-track" aria-hidden="true">${val ? `<div class="chart-bar" style="height:${val*20}%"></div>` : ''}</div><span>${dateLabel(d,{weekday:'short'})}</span></div>`;}).join('')}</div></section>
    <section class="card"><h2>Seven-day history</h2><div class="table-wrap"><table aria-label="Daily mood, urge intensity and exercises"><thead><tr><th scope="col">Day</th><th scope="col">Mood</th><th scope="col">Urges (1–10)</th><th scope="col">Exercises</th></tr></thead><tbody>
    ${[...days].reverse().map(d=>`<tr><th scope="row">${dateLabel(d,{month:'short',day:'numeric'})}</th><td>${state.moods[d] ? `<span class="pill">${moods[state.moods[d]-1]}</span>` : '—'}</td><td>${urges.filter(u=>u.date===d).map(u=>u.intensity).join(', ') || '—'}</td><td>${practices.filter(p=>p.date===d).map(p=>practiceNames[p.type]).join(', ') || '—'}</td></tr>`).join('')}</tbody></table></div></section>
    ${history('Exercise details',practices.length ? [...practices].reverse().map(p=>`<article class="entry"><div class="entry-heading"><strong>${practiceNames[p.type]}</strong><small>${dateLabel(p.date,{month:'short',day:'numeric'})}</small></div>${p.answers.length ? `<details><summary>Read your responses</summary>${p.answers.map((a,i)=>`<p><b>${exercises[p.type].prompts[i]}</b><br>${escapeHTML(a)}</p>`).join('')}</details>` : ''}</article>`).join('') : empty('Completed breathing breaks, grounding sessions and guided thoughts will appear here.'))}</div>`;
}
const renderers = {today:renderToday,support:renderSupport,journal:renderJournal,insights:renderInsights};
function render({preserveJournal=false}={}) {
  const prior = document.activeElement;
  const priorAction = $('#view').contains(prior) ? prior.dataset.action : null;
  const journal = preserveJournal && $('#journal-words');
  const journalDate = preserveJournal && $('#journal-date');
  const keepDraft = journal && journal.dataset.edited === 'true';
  refreshAfterClose = false;
  $('#view').innerHTML = renderers[route]();
  if (keepDraft) {
    $('#journal-date').value = journalDate.value;
    $('#journal-words').value = journal.value;
    $('#journal-words').dataset.edited = 'true';
    $('#journal-words').setSelectionRange(journal.selectionStart,journal.selectionEnd,journal.selectionDirection);
  }
  if (journal && (prior === journal || prior === journalDate)) document.getElementById(prior.id).focus({preventScroll:true});
  $('#page-title').textContent = views[route][0];
  $('#page-description').textContent = views[route][1];
  $('#date-label').innerHTML = icon('calendar')+dateLabel(dateKey(),{weekday:'short',month:'short',day:'numeric'});
  document.title = views[route][0]+' · Daywell';
  $('#nav').querySelectorAll('a').forEach(a=>{
    if (a.hash==='#'+route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if (priorAction) {
    const restored = Array.from($('#view').querySelectorAll('[data-action]')).find(el=>el.dataset.action === priorAction);
    restored?.focus({preventScroll:true});
  }
}
function readRoute(focus=false) {
  const name = location.hash.slice(1);
  route = Object.hasOwn(views,name) ? name : 'today';
  dismiss();
  render();
  if (focus) { window.scrollTo(0,0); $('#page-title').focus({preventScroll:true}); }
}
$('#nav').innerHTML = Object.entries(views).map(([k,v])=>`<a class="nav-link" href="#${k}">${icon(k)}<span>${v[0]}</span></a>`).join('');
$('#data-menu').innerHTML = icon('data')+'<span>Data and privacy</span>';
$('.skip').addEventListener('click',event=>{
  event.preventDefault();
  $('#main').focus();
});
window.addEventListener('hashchange',()=>readRoute(true));
readRoute();
function showGoal() {
  modal('Your personal goal',`<form id="goal-form"><p class="subtle">Choose what you’d like to work toward, such as staying sober or making time for yourself. Your start date counts as day one.</p><label class="field">My goal<input name="goal" value="${escapeHTML(state.goal.text)}" required maxlength="120"></label><label class="field">Start date<input type="date" name="start" value="${state.goal.start}" max="${dateKey()}" required></label><div class="actions"><button type="submit" class="button">Save goal</button><button type="button" class="button secondary" data-action="dismiss">Cancel</button></div></form>`);
}
function showUrge() {
  modal('Urge check-in',`<form id="urge-form"><p class="subtle">How strong does the urge feel right now?</p><label class="field"><span class="range-head">Intensity <output id="intensity-output" for="urge-intensity">5 / 10</output></span><input id="urge-intensity" name="intensity" type="range" min="1" max="10" value="5"><span class="range-labels"><span>Very mild</span><span>Very strong</span></span></label><label class="field">A note (optional)<textarea name="note" maxlength="500" placeholder="What was happening around you?"></textarea></label><div class="actions"><button class="button" type="submit">Save check-in</button><button class="button secondary" type="button" data-action="dismiss">Cancel</button></div></form>`);
}
function recordPractice(type,answers=[]) {
  editState(s=>s.practices.push({type,date:dateKey(),answers}));
  dismiss(); render({preserveJournal:true}); notify('Exercise saved to Insights.');
}
function showBreath() {
  modal('Breathing break',`<p class="subtle">Follow the circle for one minute, at a pace that feels comfortable. You can pause or stop at any point.</p><div class="breath-area"><div id="breath-circle" class="breath-circle">${icon('wind')}</div><strong id="breath-phase" aria-live="polite">Ready when you are</strong><span id="breath-time">1:00 remaining</span></div><div class="actions"><button id="breath-toggle" class="button">Start breathing</button><button class="button secondary" data-action="dismiss">Stop</button></div>`);
  let elapsed=0, started=0, timer=null;
  const toggle=$('#breath-toggle'), circle=$('#breath-circle'), phase=$('#breath-phase');
  function tick() {
    const ms = elapsed + (timer !== null ? performance.now()-started : 0);
    if (ms >= 60000) { recordPractice('breath'); return; }
    const seconds = Math.ceil((60000-ms)/1000);
    $('#breath-time').textContent = `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')} remaining`;
    const inhale = Math.floor(ms/4000)%2===0;
    const nextPhase = inhale ? 'Breathe in' : 'Breathe out';
    if (phase.textContent !== nextPhase) phase.textContent = nextPhase;
    circle.classList.toggle('expand',inhale);
  }
  toggle.onclick=()=>{
    if (timer !== null) {
      elapsed += performance.now()-started; clearInterval(timer); timer=null;
      circle.style.transform=getComputedStyle(circle).transform;
      phase.textContent='Paused'; toggle.textContent='Resume';
    } else {
      circle.style.transform='';
      started=performance.now(); timer=setInterval(tick,150); toggle.textContent='Pause'; tick();
    }
  };
  stopActive=()=>{clearInterval(timer); timer=null;};
}
const grounding = ['Look around for five things you can see.','Notice four things you can feel, like the floor under your feet.','Listen for three sounds near or far.','Notice two scents, or imagine two familiar ones.','Notice one taste, or think of a taste you remember.'];
function showGround() {
  let step=0;
  function stage() {
    modal('Grounding',`<span id="ground-count" class="eyebrow">Sense ${step+1} of 5</span><h3 id="ground-prompt" class="exercise-step" tabindex="-1" aria-labelledby="ground-count ground-prompt">${grounding[step]}</h3><p class="subtle">Take your time. You can imagine something familiar or move on whenever you like.</p><div class="actions"><button id="ground-next" class="button">${step===4?'Finish exercise':'Next sense'}</button>${step>0 ? '<button id="ground-back" class="button secondary">Back</button>' : ''}<button class="text-btn" data-action="dismiss">Stop</button></div>`);
    $('#ground-prompt').focus();
    $('#ground-next').onclick=()=>{if(step===4) recordPractice('ground'); else {step++; stage();}};
    if ($('#ground-back')) $('#ground-back').onclick=()=>{step--; stage();};
  }
  stage();
}
function showThought(type) {
  const activity=exercises[type], answers=['','',''];
  let step=0;
  function stage() {
    modal(activity.name,`<form id="thought-form"><span class="eyebrow">Prompt ${step+1} of 3</span><label class="field"><span class="exercise-step">${activity.prompts[step]}</span><textarea name="answer" required maxlength="1200" placeholder="A few words are enough.">${escapeHTML(answers[step])}</textarea></label><div class="actions"><button type="submit" class="button">${step===2?'Save exercise':'Next prompt'}</button>${step ? '<button type="button" class="button secondary" id="thought-back">Back</button>' : ''}<button type="button" class="text-btn" data-action="dismiss">Cancel</button></div></form>`);
    const form=$('#thought-form'), input=form.elements.answer;
    input.focus();
    form.onsubmit=e=>{
      e.preventDefault();
      if (!requireText(input)) return;
      answers[step]=input.value.trim();
      if (step===2) recordPractice(type,answers); else {step++; stage();}
    };
    if ($('#thought-back')) $('#thought-back').onclick=()=>{answers[step]=input.value; step--; stage();};
  }
  stage();
}
function requireText(input) {
  if (input.value.trim()) return true;
  input.setCustomValidity('Enter a few words to save this.'); input.reportValidity();
  return false;
}
function showData() {
  modal('Data and privacy',`<p class="subtle">Daywell keeps your entries in this browser. Anyone with access to this browser or a backup file may be able to read them.</p>
    <div class="dialog-data-row"><p class="subtle">Download your goal, check-ins, reflections and exercises in a readable JSON file.</p><button class="button secondary" data-action="export">Export backup</button></div>
    <div class="dialog-data-row"><p class="subtle">Restore entries from a Daywell JSON backup.</p><button class="button secondary" data-action="import">Choose backup file</button><input id="backup-file" type="file" accept=".json,application/json" hidden><div id="file-result" role="status" class="status-message"></div></div>
    <div class="dialog-data-row"><p class="subtle">Erase the entries and goal saved by Daywell in this browser.</p><button class="button secondary" data-action="erase">Delete my data</button></div>`);
}
function exportData() {
  refreshLocal();
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download='daywell-backup-'+dateKey()+'.json'; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  $('#file-result').textContent='Backup ready in your downloads.';
}
async function importFile(file) {
  if (!file) return;
  const output=$('#file-result');
  try {
    if (file.size>MAX_BYTES) throw Error('size');
    const data=decode(await file.text());
    if (!dialog.open || !output.isConnected) return;
    modal('Replace your entries?',`<p class="subtle">This backup contains ${Object.keys(data.moods).length} mood check-ins, ${Object.keys(data.journal).length} reflections, ${data.urges.length} urge logs and ${data.practices.length} exercises. Importing it replaces your current Daywell data.</p><div class="actions"><button class="button secondary" data-action="data" autofocus>Cancel</button><button class="button" id="confirm-import">Replace with backup</button></div>`);
    $('#confirm-import').onclick=()=>{state=data; damaged=false; draftDate=dateKey(); persist(); dismiss(); render(); notify('Backup restored.');};
  } catch {
    if (output.isConnected) { output.textContent='Choose a valid Daywell JSON backup under 8 MB. Your current entries are safe.'; $('#backup-file').value=''; }
  }
}
function confirmErase() {
  modal('Delete all Daywell data?',`<p class="subtle">This erases your goal, mood check-ins, urge logs, reflections and exercises from this browser. Only a backup can restore them.</p><div class="actions"><button class="button secondary" data-action="data" autofocus>Keep my data</button><button class="button danger" id="confirm-erase">Delete everything</button></div>`);
  $('#confirm-erase').onclick=()=>{
    const device = readStorage('localStorage'), tab = readStorage('sessionStorage');
    local = device.store; session = tab.store;
    localEraseFailed = !clearStore(local);
    sessionEraseFailed = !clearStore(session);
    damaged = localEraseFailed && (device.damaged || damaged);
    state = freshState(); draftDate = dateKey();
    storageMode = !localEraseFailed && canWrite(local) ? 'local'
      : !sessionEraseFailed && canWrite(session) ? 'session' : 'memory';
    updateStorageStatus();
    dismiss(); render();
    notify(localEraseFailed || sessionEraseFailed ? 'This visit was reset. Browser storage could not be fully cleared or verified.' : 'Your Daywell data was deleted.');
  };
}
$('#data-menu').onclick=showData;
const actions = {goal:showGoal,urge:showUrge,breath:showBreath,ground:showGround,dismiss,data:showData,export:exportData,import:()=>$('#backup-file').click(),erase:confirmErase,
  reflect:()=>{draftDate=dateKey(); location.hash='journal';}};
document.addEventListener('click',e=>{
  const button = e.target.closest('button');
  if (!button) return;
  const {action,mood,date}=button.dataset;
  if (action && Object.hasOwn(actions,action)) actions[action]();
  else if (action && Object.hasOwn(exercises,action)) showThought(action);
  else if (mood) {
    editState(s=>{ s.moods[dateKey()]=Number(mood); });
    document.querySelectorAll('.mood').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    notify('Mood saved for today.');
  } else if (date) {
    draftDate=date; render(); $('#journal-words').focus();
  }
});
document.addEventListener('input',e=>{
  if (e.target.matches('textarea,input')) e.target.setCustomValidity('');
  if (e.target.id==='journal-words') e.target.dataset.edited='true';
  if (e.target.id==='urge-intensity') $('#intensity-output').textContent=e.target.value+' / 10';
});
document.addEventListener('change',e=>{
  if (e.target.id==='backup-file') importFile(e.target.files[0]);
  if (e.target.id==='journal-date' && validDate(e.target.value) && e.target.value<=dateKey()) {
    draftDate=e.target.value;
    $('#journal-words').value=state.journal[draftDate] || '';
    delete $('#journal-words').dataset.edited;
  }
});
document.addEventListener('submit',e=>{
  const form=e.target, fields=form.elements;
  if (form.id==='goal-form') {
    e.preventDefault();
    if (!requireText(fields.goal) || !validDate(fields.start.value) || fields.start.value>dateKey()) return;
    editState(s=>{ s.goal={text:fields.goal.value.trim(),start:fields.start.value}; }); dismiss(); render(); notify('Your goal was updated.');
  } else if (form.id==='urge-form') {
    e.preventDefault();
    editState(s=>s.urges.push({date:dateKey(),intensity:Number(fields.intensity.value),note:fields.note.value.trim()}));
    dismiss(); render(); notify('Urge check-in saved.');
  } else if (form.id==='journal-form') {
    e.preventDefault();
    if (!requireText(fields.words) || !validDate(fields.date.value) || fields.date.value>dateKey()) return;
    editState(s=>{ s.journal[fields.date.value]=fields.words.value.trim(); });
    draftDate=fields.date.value; render(); $('#journal-form button').focus(); notify('Reflection saved.');
  }
});
function updateDay() {
  const now=dateKey();
  if (lastDay!==now) {
    if (route!=='journal') { if (draftDate===lastDay) draftDate=now; render(); }
    else { $('#journal-date').max=now; $('#date-label').innerHTML=icon('calendar')+dateLabel(now,{weekday:'short',month:'short',day:'numeric'}); }
    lastDay=now;
  }
}
document.addEventListener('visibilitychange',()=>{if (!document.hidden) updateDay();});
setInterval(updateDay,60000);


window.addEventListener('storage',event=>{
  if (event.storageArea !== local || (event.key !== key && event.key !== null) || storageMode !== 'local') return;
  if (!refreshLocal()) return;
  if (dialog.open) refreshAfterClose = true;
  else render({preserveJournal:true});
});
