/* Cosmos Academy app */
{
const P=window.P,M=window.M;
const LV=[
 {n:1,name:'Beginner',desc:'The Solar System, stars, galaxies and the night sky.'},
 {n:2,name:'Intermediate',desc:'Orbits, spectroscopy, the H-R diagram, exoplanets and spaceflight.'},
 {n:3,name:'Advanced',desc:'Distances, stellar physics, relativity, cosmology and gravitational waves — with the equations.'},
 {n:4,name:'Frontiers',desc:'Open questions: dark matter, dark energy, quasars and the search for life.'}
];
const PASS=4; // correct answers out of 5 needed to pass a module
const RANKS=[[0,'Stargazer'],[200,'Moon Walker'],[600,'Planet Hopper'],[1200,'Star Navigator'],[2000,'Nebula Diver'],[3000,'Galaxy Explorer'],[4200,'Black Hole Theorist'],[5500,'Cosmic Master']];
const KEY='cosmos-academy-v1';
let S={read:{},best:{},xp:0,sel:2,free:false};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d)S=Object.assign(S,d)}catch(e){}
window.claude?.hot?.snapshot?.(()=>S);
const $=i=>document.getElementById(i);
const rankOf=x=>RANKS.filter(r=>x>=r[0]).pop()[1];
const hud=()=>{$('xp').textContent=S.xp;$('rank').textContent=rankOf(S.xp)};
const addXP=n=>{S.xp+=n;save();hud()};
const mods=lv=>M.filter(m=>m.lv===lv);
const passed=m=>(S.best[m.id]??0)>=PASS;
const open=lv=>lv===1||S.free||mods(lv-1).every(passed);
const lessonXP=m=>10*m.lv, qXP=m=>10+10*m.lv;

/* solar system */
const svg=$('sys');
let h='<defs><radialGradient id="sg"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs>';
for(let i=0;i<90;i++){const x=(i*137.5)%400,y=(i*71.3+i*i*.7)%400;h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(i%3)*.35+.3}" fill="#fff" opacity="${.2+(i%5)*.12}"/>`}
h+='<circle cx="200" cy="200" r="34" fill="url(#sg)"/><circle cx="200" cy="200" r="16" fill="#ffc861"/>';
P.forEach(p=>{h+=`<circle cx="200" cy="200" r="${p.o}" fill="none" stroke="#2a3670" stroke-width="1"/>`});
P.forEach((p,i)=>{h+=`<g class="pl" data-i="${i}" tabindex="0" role="button" aria-label="${p.n}"><circle r="16" fill="transparent"/>${p.n==='Saturn'?`<ellipse rx="${p.r*1.9}" ry="${p.r*.55}" fill="none" stroke="#e8d7a0" stroke-width="1.5"/>`:''}<circle r="${p.r}" fill="${p.c}"/><circle class="ring" r="${p.r+4}" fill="none" stroke="#ffb347" stroke-width="1.5" opacity="0"/></g>`});
svg.innerHTML=h;
const gs=[...svg.querySelectorAll('.pl')];
const ang=P.map((p,i)=>i*0.8);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function place(){gs.forEach((g,i)=>{const a=ang[i],p=P[i];g.setAttribute('transform',`translate(${(200+Math.cos(a)*p.o).toFixed(2)} ${(200+Math.sin(a)*p.o).toFixed(2)})`)})}
let last=0;
function tick(t){const dt=last?Math.min(t-last,50):0;last=t;P.forEach((p,i)=>ang[i]+=dt*0.0006/Math.sqrt(p.t));place();requestAnimationFrame(tick)}
place();if(!still)requestAnimationFrame(tick);
function showPlanet(i){S.sel=i;save();const p=P[i];
 gs.forEach((g,j)=>g.querySelector('.ring').setAttribute('opacity',j===i?1:0));
 $('fact').innerHTML=`<h2 style="color:${p.c}">${p.n}</h2><p>${p.f}</p><div class="grid2"><div><small>Diameter</small><b>${p.d}</b></div><div><small>From the Sun</small><b>${p.a}</b></div><div><small>Day</small><b>${p.day}</b></div><div><small>Year</small><b>${p.yr}</b></div><div><small>Known moons</small><b>${p.m}</b></div><div><small>Planet</small><b>#${i+1} of 8</b></div></div><div class="hint">Tap any planet to explore it. Moon counts keep rising as new ones are found.</div>`}
gs.forEach(g=>{const f=()=>showPlanet(+g.dataset.i);g.addEventListener('click',f);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})});

/* views */
const V=$('view');
const top=()=>scrollTo({top:V.offsetTop-70,behavior:'smooth'});
const modPct=m=>{const r=m.L.filter((_,j)=>S.read[m.id+j]).length;const q=S.best[m.id]||0;return Math.round((r/m.L.length*50)+(q/m.Q.length*50))};
function learn(){
 V.innerHTML=`<p class="lvp">Read lessons, then pass each quiz with ${PASS}/5 or better to unlock the next level. Higher levels earn more XP.</p>`+LV.map(l=>{
  const ms=mods(l.n),ok=open(l.n),done=ms.filter(passed).length;
  return `<div class="lvh"><h2>Level ${l.n} · ${l.name}</h2><span>${ok?`${done}/${ms.length} passed`:'Locked'}</span></div><p class="lvp">${l.desc}${ok?'':` <span class="lock">Pass every Level ${l.n-1} quiz to unlock.</span>`}</p><div class="mods">${ms.map(m=>{const i=M.indexOf(m),p=modPct(m);return `<button class="mod" data-m="${i}" ${ok?'':'disabled'}><div class="dot" style="background:radial-gradient(circle at 35% 35%,#fff8,${m.c})"></div><h3>${m.name}</h3><p>${m.desc}</p><div class="bar"><i style="width:${p}%"></i></div><div class="meta"><span>${m.L.length} lessons · ${m.Q.length} questions</span><span>${passed(m)?'✓ Passed':p+'%'}</span></div></button>`}).join('')}</div>`}).join('');
 V.querySelectorAll('.mod:not([disabled])').forEach(b=>b.onclick=()=>module(+b.dataset.m));
}
function module(i){const m=M[i];
 V.innerHTML=`<button class="back" id="bk">← All modules</button><div class="meta" style="margin-top:4px"><span>Level ${m.lv} · ${LV[m.lv-1].name}</span></div><h2 style="font-size:30px;margin:6px 0 4px;color:${m.c}">${m.name}</h2><p style="color:var(--dim);margin:0 0 8px">${m.desc}</p>${m.L.map((l,j)=>`<details class="lesson" data-j="${j}"><summary><span>${j+1}. ${l[0]}</span><span class="tick ${S.read[m.id+j]?'on':''}">${S.read[m.id+j]?'✓ Read':'+'+lessonXP(m)+' XP'}</span></summary><div class="body">${l.slice(1).map(t=>`<p>${t}</p>`).join('')}</div></details>`).join('')}<div class="row"><button class="btn" id="go">Start quiz</button>${S.best[m.id]!=null?`<span class="chip" style="align-self:center">Best: <b>${S.best[m.id]}/${m.Q.length}</b></span>`:''}</div>`;
 $('bk').onclick=learn;$('go').onclick=()=>quiz(i);
 V.querySelectorAll('.lesson').forEach(d=>d.addEventListener('toggle',()=>{if(!d.open)return;const k=m.id+d.dataset.j;if(!S.read[k]){S.read[k]=1;addXP(lessonXP(m));const t=d.querySelector('.tick');t.textContent='✓ Read';t.classList.add('on')}}));
 top();
}
function quiz(i){const m=M[i];const first=S.best[m.id]==null;let k=0,score=0;
 const order=m.Q.map((q,j)=>j).sort(()=>Math.random()-.5);
 function q(){const Q=m.Q[order[k]];const opts=Q[1].map((o,j)=>[o,j]).sort(()=>Math.random()-.5);
  V.innerHTML=`<button class="back" id="bk">← ${m.name}</button><div class="q"><div class="meta"><span>Question ${k+1} of ${m.Q.length}</span><span>Score ${score}</span></div><div class="bar" style="margin-top:6px"><i style="width:${k/m.Q.length*100}%;background:${m.c}"></i></div><h2>${Q[0]}</h2><div class="opts">${opts.map(o=>`<button class="opt" data-j="${o[1]}">${o[0]}</button>`).join('')}</div><div id="ex"></div></div>`;
  $('bk').onclick=()=>module(i);
  V.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,ok=j===Q[2];
   V.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.j===Q[2])x.classList.add('ok')});
   if(!ok)b.classList.add('bad');else{score++;addXP(first?qXP(m):5)}
   $('ex').innerHTML=`<div class="expl"><b>${ok?'Correct!':'Not quite.'}</b> ${Q[3]}</div><div class="row"><button class="btn" id="nx">${k<m.Q.length-1?'Next':'See results'}</button></div>`;
   $('nx').onclick=()=>{k++;k<m.Q.length?q():done()};$('nx').focus()})}
 function done(){const wasOpen=LV.map(l=>open(l.n));
  if(score>(S.best[m.id]??-1))S.best[m.id]=score;
  if(score===m.Q.length&&!S.read['perfect-'+m.id]){S.read['perfect-'+m.id]=1;addXP(50)}
  save();
  const unlocked=LV.find(l=>!wasOpen[l.n-1]&&open(l.n));
  const msg=score===m.Q.length?'Perfect — +50 XP bonus!':score>=PASS?'Passed!':`You need ${PASS}/5 to pass`;
  V.innerHTML=`<div class="card" style="text-align:center;padding:28px 16px"><div class="big">${score}/${m.Q.length}</div><h2 style="margin:12px 0 6px">${msg}</h2><p style="color:var(--dim)">${m.name} · Best ${S.best[m.id]}/${m.Q.length}</p>${unlocked?`<p style="color:var(--sun);font-weight:600">Level ${unlocked.n} · ${unlocked.name} unlocked!</p>`:''}<div class="row" style="justify-content:center"><button class="btn" id="ag">Try again</button><button class="btn ghost" id="ls">Lessons</button><button class="btn ghost" id="al">All modules</button></div></div>`;
  $('ag').onclick=()=>quiz(i);$('ls').onclick=()=>module(i);$('al').onclick=learn}
 q();top();
}
let cl=0,ci=0,flip=false;
function deck(){return M.filter(m=>open(m.lv)&&(!cl||m.lv===cl)).flatMap(m=>m.Q.map(q=>[q[0],q[1][q[2]],m.name]))}
function cards(){const D=deck();if(ci>=D.length)ci=0;const c=D[ci];
 V.innerHTML=`<h2 style="font-size:28px;margin-bottom:6px">Flashcards</h2><p style="color:var(--dim);margin:0 0 12px">Tap the card to flip it. Cards come from levels you’ve unlocked.</p><div class="seg">${[0,...LV.filter(l=>open(l.n)).map(l=>l.n)].map(n=>`<button data-l="${n}" aria-pressed="${cl===n}">${n?'Level '+n:'All'}</button>`).join('')}</div><button class="flash" id="fc">${flip?`${c[1]}<small>Answer</small>`:`${c[0]}<small>${c[2]} · tap to reveal</small>`}</button><div class="row" style="justify-content:space-between"><button class="btn ghost" id="pv">← Prev</button><span class="chip" style="align-self:center">${ci+1} / ${D.length}</span><button class="btn ghost" id="sh">Shuffle</button><button class="btn" id="nx">Next →</button></div>`;
 V.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{cl=+b.dataset.l;ci=0;flip=false;cards()});
 $('fc').onclick=()=>{flip=!flip;cards()};
 $('pv').onclick=()=>{ci=(ci-1+D.length)%D.length;flip=false;cards()};
 $('nx').onclick=()=>{ci=(ci+1)%D.length;flip=false;cards()};
 $('sh').onclick=()=>{ci=Math.floor(Math.random()*D.length);flip=false;cards()};
}
function prog(){const read=M.reduce((a,m)=>a+m.L.filter((_,j)=>S.read[m.id+j]).length,0),tot=M.reduce((a,m)=>a+m.L.length,0);
 const nxt=RANKS.find(r=>r[0]>S.xp);
 V.innerHTML=`<div class="card"><div class="meta"><span>Your rank</span><span>${S.xp} XP</span></div><h2 style="font-size:30px;margin:6px 0 10px;color:var(--sun)">${rankOf(S.xp)}</h2><div class="bar"><i style="width:${nxt?Math.round(S.xp/nxt[0]*100):100}%"></i></div><p style="color:var(--dim);margin:8px 0 0">${nxt?`${nxt[0]-S.xp} XP to ${nxt[1]}`:'Top rank reached!'} · ${read}/${tot} lessons read · ${M.filter(passed).length}/${M.length} quizzes passed</p></div>
 ${LV.map(l=>`<h3 style="margin:22px 0 8px">Level ${l.n} · ${l.name}${open(l.n)?'':' <span class="lock">(locked)</span>'}</h3>${mods(l.n).map(m=>`<div style="margin:10px 0"><div class="meta"><span style="color:var(--ink)">${m.name}</span><span>Best ${S.best[m.id]??'–'}/${m.Q.length} · ${modPct(m)}%</span></div><div class="bar" style="margin-top:4px"><i style="width:${modPct(m)}%;background:${m.c}"></i></div></div>`).join('')}`).join('')}
 <h3 style="margin:22px 0 0">Ranks</h3><div class="ranks">${RANKS.map(r=>`<div class="rk ${rankOf(S.xp)===r[1]?'on':''}"><span>${r[1]}</span><span style="color:var(--dim)">${r[0]} XP</span></div>`).join('')}</div>
 <h3 style="margin:22px 0 4px">Settings</h3><label class="tog"><input type="checkbox" id="free" ${S.free?'checked':''}> Unlock all levels (skip the quiz requirement)</label>
 <div class="row"><button class="btn ghost" id="rs">Reset progress</button><span id="cf"></span></div>`;
 $('free').onchange=e=>{S.free=e.target.checked;save()};
 $('rs').onclick=()=>{$('cf').innerHTML='<button class="btn" id="yes" style="background:var(--bad)">Yes, erase everything</button>';$('yes').onclick=()=>{S={read:{},best:{},xp:0,sel:S.sel,free:false};save();hud();prog()}};
}
const tabs={learn,cards,prog};
Object.keys(tabs).forEach(t=>$('t-'+t).onclick=()=>{Object.keys(tabs).forEach(x=>$('t-'+x).setAttribute('aria-selected',x===t));tabs[t]()});
hud();showPlanet(S.sel??2);learn();

/* offline + home screen */
if('serviceWorker' in navigator&&location.protocol==='https:'){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
}
