'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d }catch(e){ return d } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)) }catch(e){} }
};

/* ---------- Theme (CSS variables + localStorage) ---------- */
function setTheme(t){
  document.documentElement.dataset.theme = t;
  store.set('rc-theme', t);
  $('#theme .ico').textContent = t === 'dark' ? '☀️' : '🌙';
  $('#theme').setAttribute('aria-pressed', t === 'dark');
}
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
setTheme(document.documentElement.dataset.theme || 'light');

/* ---------- Data ---------- */
const SUBS = {webdev:'#0079d3', programming:'#ff4500', pics:'#46d160', AskReddit:'#ff585b', todayilearned:'#7193ff', aww:'#ffb000'};
const img = (a, b, emoji) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="320" y="230" font-size="150" text-anchor="middle">${emoji}</text></svg>`);
const m = 60000, h = 60 * m, d = 24 * h;
const seed = () => [
  {id:1, sub:'webdev', user:'css_wizard', t:Date.now()-25*m, title:'I finally understood CSS Grid after 3 years', text:'The trick was thinking in tracks, not boxes. grid-template-areas made my layouts readable again.', votes:4821, comments:[{u:'flexfan', x:'Subgrid changed my life too.'}]},
  {id:2, sub:'pics', user:'sunset_chaser', t:Date.now()-3*h, title:'Sunrise over the Western Ghats this morning', img:img('#ff9a3c','#3a1c71','🌄'), votes:12950, comments:[]},
  {id:3, sub:'programming', user:'null_pointer', t:Date.now()-5*h, title:'Why does every "quick fix" in production become permanent?', text:'Found a TODO from 2017 that says "remove after migration". The migration finished in 2018.', votes:7304, comments:[{u:'oldtimer', x:'Nothing is more permanent than a temporary solution.'},{u:'dev99', x:'Ours says "hack, fix later". Later never came.'}]},
  {id:4, sub:'aww', user:'cat_dad', t:Date.now()-9*h, title:'My cat learned to open the fridge', img:img('#fbc2eb','#a6c1ee','🐱'), votes:30211, comments:[{u:'pawsome', x:'Lock it. Immediately.'}]},
  {id:5, sub:'todayilearned', user:'trivia_bot', t:Date.now()-14*h, title:'TIL the first website is still online at info.cern.ch', text:'It was published in 1991 and describes the World Wide Web project itself.', votes:2290, comments:[]},
  {id:6, sub:'AskReddit', user:'curious_cat', t:Date.now()-1*d, title:'What is a skill that took you 10 minutes to learn but made your life easier?', text:'', votes:15877, comments:[{u:'typist', x:'Touch typing. Best 10 minutes ever.'}]},
].map(p => ({v:0, saved:false, ...p}));

let posts = store.get('rc-posts', null) || seed();
let state = {sort:'best', sub:'', q:'', open:new Set()};
const save = () => store.set('rc-posts', posts);

/* ---------- Helpers ---------- */
const ago = t => { const s = (Date.now()-t)/1000;
  if (s < 60) return 'just now';
  const u = [[60,'min'],[3600,'hr'],[86400,'day']];
  const [div, name] = s < 3600 ? u[0] : s < 86400 ? u[1] : u[2];
  const n = Math.floor(s/div); return `${n} ${name}${n>1?'s':''} ago`; };
const fmt = n => Math.abs(n) >= 1000 ? (n/1000).toFixed(1).replace('.0','') + 'k' : n;
const score = p => p.votes + p.v;
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 1800); };

/* ---------- Render ---------- */
const IC = {
  up:'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 2 2.5 10.5H7V18h6v-7.5h4.5z" fill="currentColor"/></svg>',
  down:'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 18 2.5 9.5H7V2h6v7.5h4.5z" fill="currentColor"/></svg>',
  cmt:'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M3 3h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4 4v-4H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="currentColor"/></svg>',
  share:'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M12 2l6 6-6 6V10c-4 0-7 1-9 5 1-6 4-9 9-10V2Z" fill="currentColor"/></svg>',
  save:'<svg viewBox="0 0 20 20" width="16" height="16"><path d="M5 2h10v16l-5-4-5 4V2Z" fill="currentColor"/></svg>'
};
const members = {webdev:'1.2M', programming:'5.9M', pics:'30M', AskReddit:'49M', todayilearned:'38M', aww:'36M'};
let joined = new Set(store.get('rc-joined', []));
const dot = (s, c) => `<span class="dot" style="background:${c}">${esc(s[0].toUpperCase())}</span>`;
function renderSubs(){
  $('#subs').innerHTML = Object.entries(SUBS).map(([s,c]) =>
    `<a href="#" class="nav ${state.sub===s?'active':''}" data-sub="${s}">${dot(s,c)}r/${s}</a>`).join('');
  $('#pop').innerHTML = Object.entries(SUBS).map(([s,c]) =>
    `<div class="pop">${dot(s,c)}<div><b>r/${s}</b><small>${members[s]} members</small></div></div>`).join('');
  document.querySelectorAll('.nav[data-sub=""],.nav[data-sub="popular"]').forEach(a => a.classList.toggle('active', a.dataset.sub === state.sub));
}
function postHTML(p){
  const c = SUBS[p.sub] || '#888', s = score(p), open = state.open.has(p.id), j = joined.has(p.sub);
  return `<article class="post" id="post-${p.id}" data-id="${p.id}">
  <div class="meta">${dot(p.sub,c)}<strong>r/${esc(p.sub)}</strong><span class="muted">• ${ago(p.t)} • u/${esc(p.user)}</span>
    <button class="join ${j?'on':''}" data-act="join">${j?'Joined':'Join'}</button></div>
  <h3>${esc(p.title)}</h3>
  ${p.text ? `<p>${esc(p.text)}</p>` : ''}
  ${p.img ? `<div class="media"><img src="${p.img}" alt="${esc(p.title)}" loading="lazy"></div>` : ''}
  <div class="actions">
    <div class="pill votes ${p.v===1?'up':p.v===-1?'down':''}"><button data-act="up" aria-label="Upvote">${IC.up}</button><span>${fmt(s)}</span><button data-act="down" aria-label="Downvote">${IC.down}</button></div>
    <button class="pill" data-act="comments">${IC.cmt} ${p.comments.length}</button>
    <button class="pill" data-act="share">${IC.share} Share</button>
    <button class="pill ${p.saved?'on':''}" data-act="save">${IC.save} ${p.saved?'Saved':'Save'}</button>
  </div>
  ${open ? `<div class="comments">
    ${p.comments.map(c => `<div class="comment"><small>u/${esc(c.u)}</small><div>${esc(c.x)}</div></div>`).join('') || '<small class="muted">No comments yet. Be the first.</small>'}
    <form class="cform"><input name="x" placeholder="Add a comment" required maxlength="300" autocomplete="off"><button class="login">Comment</button></form>
  </div>` : ''}
  </article>`;
}
function render(){
  const q = state.q.toLowerCase();
  let list = posts.filter(p => (!state.sub || state.sub === 'popular' || p.sub === state.sub) &&
    (!q || (p.title + ' ' + (p.text||'') + ' ' + p.sub + ' ' + p.user).toLowerCase().includes(q)));
  const hot = p => score(p) / Math.pow((Date.now()-p.t)/h + 2, 1.5);
  const sorters = {best:(a,b)=>score(b)-score(a), top:(a,b)=>score(b)-score(a), new:(a,b)=>b.t-a.t, hot:(a,b)=>hot(b)-hot(a)};
  if (state.sub === 'popular') list.sort(sorters.top); else list.sort(sorters[state.sort]);
  $('#feed').innerHTML = list.map(postHTML).join('') || '<div class="card empty">No posts found. Try a different search.</div>';
  renderSubs();
}

/* ---------- Events ---------- */
$('#feed').addEventListener('click', e => {
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const id = +btn.closest('.post').dataset.id, p = posts.find(x => x.id === id), act = btn.dataset.act;
  if (act === 'up' || act === 'down'){ const val = act === 'up' ? 1 : -1; p.v = p.v === val ? 0 : val; }
  if (act === 'join'){ joined.has(p.sub) ? joined.delete(p.sub) : joined.add(p.sub); store.set('rc-joined', [...joined]); toast(joined.has(p.sub) ? 'Joined r/' + p.sub : 'Left r/' + p.sub); }
  if (act === 'save'){ p.saved = !p.saved; toast(p.saved ? 'Post saved' : 'Post unsaved'); }
  if (act === 'comments'){ state.open.has(id) ? state.open.delete(id) : state.open.add(id); }
  if (act === 'share'){
    const url = location.href.split('#')[0] + '#post-' + id;
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied'), () => toast(url));
    return;
  }
  save(); render();
});
$('#feed').addEventListener('submit', e => {
  e.preventDefault();
  const id = +e.target.closest('.post').dataset.id, x = e.target.x.value.trim();
  if (!x) return;
  posts.find(p => p.id === id).comments.push({u:'you', x}); save(); render();
});
document.addEventListener('click', e => {
  const sub = e.target.closest('.nav'); if (sub){ e.preventDefault(); state.sub = sub.dataset.sub; render(); }
  const so = e.target.closest('.sort'); if (so){
    state.sort = so.dataset.sort; state.sub = state.sub === 'popular' ? '' : state.sub;
    document.querySelectorAll('.sort').forEach(b => b.classList.toggle('active', b === so)); render();
  }
});
$('#search').addEventListener('input', e => { state.q = e.target.value; render(); });
$('#create').addEventListener('submit', e => {
  e.preventDefault();
  const title = $('#c-title').value.trim(); if (!title) return;
  posts.unshift({id:Date.now(), sub:'webdev', user:'you', t:Date.now(), title, text:$('#c-text').value.trim(), votes:1, v:0, saved:false, comments:[]});
  e.target.reset(); save(); state.sort = 'new';
  document.querySelectorAll('.sort').forEach(b => b.classList.toggle('active', b.dataset.sort === 'new')); render(); toast('Post created');
});
const focusCreate = () => { $('#c-title').focus(); scrollTo({top:0, behavior:'smooth'}); };
$('#focus-create').onclick = focusCreate;
$('#login').onclick = $('#login') && (() => toast('Demo only – login is not part of this assignment'));
$('#reset').onclick = () => { posts = seed(); state.open.clear(); save(); render(); toast('Demo data reset'); };

render();
