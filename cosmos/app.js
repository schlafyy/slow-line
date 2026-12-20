/* Cosmos Academy app */
{
const P=window.P,M=window.M,QX=window.QX||{};
M.forEach(m=>{if(QX[m.id])m.Q=m.Q.concat(QX[m.id])});
const LV=[
 {n:1,name:'Beginner',desc:'The Solar System, stars, galaxies and the night sky.'},
 {n:0,name:'Astrophotography',desc:'Always open: phone settings, planning, stacking and what to shoot each season.'},
 {n:2,name:'Intermediate',desc:'Orbits, spectroscopy, the H-R diagram, exoplanets and spaceflight.'},
 {n:3,name:'Advanced',desc:'Distances, stellar physics, relativity, cosmology and gravitational waves, with the equations.'},
 {n:4,name:'Frontiers',desc:'Open questions: dark matter, dark energy, quasars and the search for life.'}
];
const LVN=n=>LV.find(l=>l.n===n);
const QN=5,PASS=4;
const RANKS=[[0,'Stargazer'],[200,'Moon Walker'],[600,'Planet Hopper'],[1200,'Star Navigator'],[2000,'Nebula Diver'],[3000,'Galaxy Explorer'],[4200,'Black Hole Theorist'],[5500,'Cosmic Master']];
const KEY='cosmos-academy-v1';
const DEF=()=>({read:{},best:{},xp:0,sel:2,free:false,got:{},srs:{},newDay:{d:0,n:0},night:false,loc:{name:'Cluj-Napoca',lat:46.77,lon:23.59}});
let S=DEF();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d)S=Object.assign(S,d)}catch(e){}
window.claude?.hot?.snapshot?.(()=>S);
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rankOf=x=>RANKS.filter(r=>x>=r[0]).pop()[1];
const hud=()=>{$('xp').textContent=S.xp;$('rank').textContent=rankOf(S.xp)};
const addXP=n=>{S.xp+=n;save();hud()};
const mods=lv=>M.filter(m=>m.lv===lv);
const passed=m=>(S.best[m.id]??0)>=PASS;
const open=lv=>lv<=1||S.free||mods(lv-1).every(passed);
const lessonXP=m=>10*Math.max(m.lv,1),qXP=m=>10+10*Math.max(m.lv,1);
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* night mode */
const applyNight=()=>{document.documentElement.classList.toggle('night',!!S.night);$('nightBtn').setAttribute('aria-pressed',!!S.night);$('nightBtn').textContent=S.night?'Normal mode':'Red night mode'};
$('nightBtn').onclick=()=>{S.night=!S.night;save();applyNight()};
applyNight();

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

/* ---------- simulations ---------- */
const SIMAT={sol:{1:'scale'},orb:{1:'kepler'},hr:{0:'hr'},exo:{1:'transit'},dist:{0:'parallax'}};
const NS='http://www.w3.org/2000/svg';
const SIM={};
SIM.kepler=el=>{
 el.innerHTML=`<div class="simh">Try it: Kepler’s laws</div><svg viewBox="0 0 320 220" class="simsvg"></svg><label>Eccentricity <b id="ke-v">0.50</b><input type="range" id="ke" min="0" max="0.85" step="0.01" value="0.5"></label><label>Distance from Sun (a) <b id="ka-v">2.0 AU</b><input type="range" id="ka" min="0.4" max="10" step="0.1" value="2"></label><p class="simr" id="kr"></p>`;
 const s=el.querySelector('svg');let e=.5,a=2,Mn=0,raf;
 const draw=()=>{const A=Math.min(135,90/Math.sqrt(1-e*e)),B=A*Math.sqrt(1-e*e),cx=160-A*e*.35,cy=100,fx=cx+A*e;
  let w='';const n=8;
  for(let k=0;k<n;k++){let pts=`M${fx},${cy}`;for(let j=0;j<=12;j++){const Mk=2*Math.PI*(k+j/12)/n;const E=solve(Mk);pts+=` L${(cx+A*Math.cos(E)).toFixed(1)},${(cy+B*Math.sin(E)).toFixed(1)}`}w+=`<path d="${pts}Z" fill="${k%2?'#2a3a8a':'#1d2a6a'}" opacity=".8"/>`}
  const E=solve(Mn),px=cx+A*Math.cos(E),py=cy+B*Math.sin(E);
  s.innerHTML=`${w}<ellipse cx="${cx}" cy="${cy}" rx="${A}" ry="${B.toFixed(1)}" fill="none" stroke="#5b6cff"/><circle cx="${fx}" cy="${cy}" r="9" fill="#ffb347"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#4aa3ff"/><text x="6" y="213" fill="#a4acd6" font-size="11">Each shaded wedge takes the same time — equal areas.</text>`;
 };
 const solve=Mm=>{let E=Mm;for(let i=0;i<8;i++)E-= (E-e*Math.sin(E)-Mm)/(1-e*Math.cos(E));return E};
 const info=()=>{$('ke-v').textContent=e.toFixed(2);$('ka-v').textContent=a.toFixed(1)+' AU';const P_=Math.pow(a,1.5);$('kr').innerHTML=`Period: <b>${P_<2?(P_*365.25).toFixed(0)+' days':P_.toFixed(1)+' years'}</b> (P² = a³) · Fastest/slowest speed: <b>${((1+e)/(1-e)).toFixed(1)}×</b>`};
 const loop=()=>{if(!el.isConnected)return;Mn+=0.02/Math.max(Math.pow(a,1.5),.3)*1.5;draw();raf=requestAnimationFrame(loop)};
 $('ke').oninput=ev=>{e=+ev.target.value;info();draw()};$('ka').oninput=ev=>{a=+ev.target.value;info()};
 info();draw();if(!still)loop();
};
SIM.transit=el=>{
 el.innerHTML=`<div class="simh">Try it: a planet transit</div><svg viewBox="0 0 320 230" class="simsvg"></svg><div class="seg" id="tp"><button data-r="0.0092">Earth</button><button data-r="0.036">Neptune</button><button data-r="0.10" aria-pressed="true">Jupiter</button></div><label>Planet size (vs star) <b id="tr-v"></b><input type="range" id="tr" min="0.005" max="0.2" step="0.001" value="0.10"></label><p class="simr" id="trr"></p>`;
 const s=el.querySelector('svg');let r=.1,x=-1.3;
 const ov=(d,R,rp)=>{if(d>=R+rp)return 0;if(d<=R-rp)return Math.PI*rp*rp;const cl=v=>Math.max(-1,Math.min(1,v));const a1=rp*rp*Math.acos(cl((d*d+rp*rp-R*R)/(2*d*rp))),a2=R*R*Math.acos(cl((d*d+R*R-rp*rp)/(2*d*R))),a3=.5*Math.sqrt(Math.max(0,(-d+rp+R)*(d+rp-R)*(d-rp+R)*(d+rp+R)));return a1+a2-a3};
 const flux=xx=>1-ov(Math.abs(xx),1,r)/Math.PI;
 const draw=()=>{const R=60,cx=160,cy=70,depth=r*r;
  let path='';const ys=v=>158+(1-v)/Math.max(depth*1.2,1e-6)*55;
  for(let i=0;i<=120;i++){const xx=-1.4+2.8*i/120;path+=(i?'L':'M')+(20+i*280/120).toFixed(1)+','+ys(flux(xx)).toFixed(1)}
  const mx=20+(x+1.4)/2.8*280;
  s.innerHTML=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#ffd27a"/><circle cx="${cx+x*R}" cy="${cy+8}" r="${Math.max(r*R,1.2)}" fill="#0b1130"/><text x="20" y="150" fill="#a4acd6" font-size="11">Brightness over time</text><line x1="20" y1="158" x2="300" y2="158" stroke="#243063" stroke-dasharray="3 3"/><path d="${path}" fill="none" stroke="#5fe0a6" stroke-width="2"/><circle cx="${mx.toFixed(1)}" cy="${ys(flux(x)).toFixed(1)}" r="4" fill="#fff"/>`;
  $('tr-v').textContent=r.toFixed(3);$('trr').innerHTML=`Dip depth ≈ (R<sub>p</sub>/R<sub>s</sub>)² = <b>${(depth*100).toFixed(depth<.001?4:2)}%</b>`;
 };
 const loop=()=>{if(!el.isConnected)return;x+=0.008;if(x>1.4)x=-1.4;draw();requestAnimationFrame(loop)};
 $('tr').oninput=ev=>{r=+ev.target.value;el.querySelectorAll('#tp button').forEach(b=>b.setAttribute('aria-pressed','false'));draw()};
 el.querySelectorAll('#tp button').forEach(b=>b.onclick=()=>{r=+b.dataset.r;$('tr').value=r;el.querySelectorAll('#tp button').forEach(x2=>x2.setAttribute('aria-pressed',x2===b));draw()});
 if(still){x=0;draw()}else loop();
};
SIM.hr=el=>{
 const ST=[['Sun',5772,1],['Sirius A',9940,25],['Vega',9600,40],['Altair',7700,10.6],['Alpha Centauri A',5790,1.52],['Arcturus',4290,170],['Aldebaran',3900,440],['Polaris',6000,1260],['Betelgeuse',3600,100000],['Antares',3500,75000],['Rigel',12100,120000],['Deneb',8500,196000],['Spica',22400,20500],['Proxima Centauri',3040,0.0017],["Barnard's Star",3130,0.0035],['Sirius B',25000,0.056]];
 el.innerHTML=`<div class="simh">Try it: the H-R diagram</div><svg viewBox="0 0 320 240" class="simsvg"></svg><label>Build a main-sequence star: mass <b id="hm-v">1.0 M☉</b><input type="range" id="hm" min="-1" max="1.5" step="0.01" value="0"></label><p class="simr" id="hrr">Tap a star to see what it is.</p>`;
 const s=el.querySelector('svg');let sel=null,lm=0;
 const X=T=>300-(Math.log10(T)-Math.log10(2500))/(Math.log10(40000)-Math.log10(2500))*270;
 const Y=L=>220-(Math.log10(L)+4)/10*205;
 const col=T=>T>20000?'#9bb0ff':T>10000?'#cad7ff':T>7500?'#f8f7ff':T>6000?'#fff4ea':T>5200?'#ffe9a8':T>3700?'#ffc180':'#ff8a5c';
 const draw=()=>{const m=Math.pow(10,lm),L=Math.pow(m,3.5),R=Math.pow(m,0.8),T=5772*Math.pow(L/(R*R),.25);
  let ms='';for(let k=-1;k<=1.5;k+=.05){const mm=Math.pow(10,k),LL=Math.pow(mm,3.5),RR=Math.pow(mm,.8),TT=5772*Math.pow(LL/(RR*RR),.25);ms+=(k>-1?'L':'M')+X(TT).toFixed(1)+','+Y(LL).toFixed(1)}
  s.innerHTML=`<rect x="30" y="15" width="270" height="205" fill="#0b1130" rx="6"/><path d="${ms}" stroke="#2a3a8a" stroke-width="14" fill="none" stroke-linecap="round" opacity=".7"/><text x="34" y="234" fill="#a4acd6" font-size="10">Hot 40,000 K</text><text x="232" y="234" fill="#a4acd6" font-size="10">Cool 2,500 K</text><text x="2" y="20" fill="#a4acd6" font-size="10">Bright</text><text x="2" y="218" fill="#a4acd6" font-size="10">Dim</text><text x="120" y="150" fill="#5b6cff" font-size="10">main sequence</text>`+
   ST.map((t,i)=>`<circle data-i="${i}" cx="${X(t[1]).toFixed(1)}" cy="${Y(t[2]).toFixed(1)}" r="${sel===i?7:5}" fill="${col(t[1])}" stroke="${sel===i?'#ffb347':'none'}" stroke-width="2" style="cursor:pointer"/>`).join('')+
   `<circle cx="${X(T).toFixed(1)}" cy="${Y(L).toFixed(1)}" r="7" fill="none" stroke="#5fe0a6" stroke-width="2.5"/>`;
  s.querySelectorAll('circle[data-i]').forEach(c=>c.onclick=()=>{sel=+c.dataset.i;const t=ST[sel];$('hrr').innerHTML=`<b>${t[0]}</b>: about ${t[1].toLocaleString()} K, ${t[2]>=1?t[2].toLocaleString():t[2]}× the Sun’s luminosity.`;draw()});
  $('hm-v').textContent=(m<1?m.toFixed(2):m.toFixed(1))+' M☉';
  return {m,L,T};
 };
 $('hm').oninput=ev=>{lm=+ev.target.value;const o=draw();const life=10*Math.pow(o.m,-2.5);$('hrr').innerHTML=`Green ring: a ${o.m<1?o.m.toFixed(2):o.m.toFixed(1)} M☉ star ≈ <b>${o.L<1?o.L.toPrecision(2):Math.round(o.L).toLocaleString()} L☉</b>, <b>${Math.round(o.T).toLocaleString()} K</b>, lives about <b>${life>=1?life.toFixed(life<10?1:0)+' billion':(life*1000).toFixed(0)+' million'} years</b>.`};
 draw();
};
SIM.scale=el=>{
 el.innerHTML=`<div class="simh">Try it: the Solar System to scale</div><div class="seg" id="scm"><button data-v="d" aria-pressed="true">Distances</button><button data-v="s" aria-pressed="false">Sizes</button></div><div id="scv"></div>`;
 const AU=[.39,.72,1,1.52,5.2,9.54,19.2,30.1],D=[4879,12104,12742,6779,139820,116460,50724,49244];
 const show=v=>{$('scv').innerHTML=v==='d'?P.map((p,i)=>`<div class="srow"><span>${p.n}</span><div class="sbar"><i style="width:${AU[i]/30.1*100}%;background:${p.c}"></i></div><small>${AU[i]} AU · light ${AU[i]*8.317<60?(AU[i]*8.317).toFixed(1)+' min':(AU[i]*8.317/60).toFixed(1)+' h'}</small></div>`).join('')+'<p class="simr">Light from the Sun takes over 4 hours to reach Neptune. At this scale the nearest star would be about 9 km away.</p>':`<div class="sizes">${P.map((p,i)=>`<div><span style="width:${Math.max(D[i]/139820*120,3)}px;height:${Math.max(D[i]/139820*120,3)}px;background:${p.c}"></span><small>${p.n}</small></div>`).join('')}</div><p class="simr">The Sun would be about 10× wider than Jupiter — about 1,200 px here.</p>`};
 el.querySelectorAll('#scm button').forEach(b=>b.onclick=()=>{el.querySelectorAll('#scm button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.v)});
 show('d');
};
SIM.parallax=el=>{
 el.innerHTML=`<div class="simh">Try it: parallax</div><svg viewBox="0 0 320 210" class="simsvg"></svg><label>Star distance <b id="pd-v"></b><input type="range" id="pd" min="1.3" max="100" step="0.1" value="4"></label><p class="simr" id="pr"></p>`;
 const s=el.querySelector('svg');let d=4;
 const draw=()=>{const p=1/d,sy=30,shift=Math.min(60,p*70);
  s.innerHTML=`<rect x="0" y="0" width="320" height="56" fill="#0b1130"/>${[20,70,115,190,240,290,45,160,265].map((x,i)=>`<circle cx="${x}" cy="${10+(i*17)%40}" r="1.3" fill="#fff" opacity=".6"/>`).join('')}<text x="6" y="52" fill="#a4acd6" font-size="10">distant background stars</text>
  <circle cx="${160-shift}" cy="${sy}" r="4" fill="#4aa3ff"/><circle cx="${160+shift}" cy="${sy}" r="4" fill="#ffb347"/>
  <ellipse cx="160" cy="175" rx="70" ry="16" fill="none" stroke="#5b6cff"/><circle cx="160" cy="175" r="7" fill="#ffc861"/>
  <circle cx="90" cy="175" r="5" fill="#4aa3ff"/><circle cx="230" cy="175" r="5" fill="#ffb347"/>
  <line x1="90" y1="175" x2="${160+shift}" y2="${sy}" stroke="#4aa3ff" stroke-dasharray="3 3"/><line x1="230" y1="175" x2="${160-shift}" y2="${sy}" stroke="#ffb347" stroke-dasharray="3 3"/>
  <circle cx="160" cy="${(175-145*70/(70+shift)).toFixed(1)}" r="5" fill="#fff"/><text x="168" y="${(179-145*70/(70+shift)).toFixed(1)}" fill="#e9edff" font-size="11">star</text>
  <text x="60" y="202" fill="#4aa3ff" font-size="10">Earth in January</text><text x="200" y="202" fill="#ffb347" font-size="10">July</text>`;
  $('pd-v').textContent=d.toFixed(1)+' pc';
  $('pr').innerHTML=`Parallax p = 1/d = <b>${p.toFixed(3)}″</b> · ${(d*3.26).toFixed(1)} light-years. Shift shown hugely exaggerated — even Proxima Centauri (1.3 pc) shifts less than the width of a coin seen from 2 km.`;
 };
 $('pd').oninput=ev=>{d=+ev.target.value;draw()};draw();
};

/* ---------- views ---------- */
const V=$('view');
const toTop=()=>scrollTo({top:V.offsetTop-70,behavior:'smooth'});
const modPct=m=>{const r=m.L.filter((_,j)=>S.read[m.id+j]).length;const q=S.best[m.id]||0;return Math.round((r/m.L.length*50)+(Math.min(q,QN)/QN*50))};
function learn(){
 V.innerHTML=`<p class="lvp">Read lessons, then pass each quiz with ${PASS}/${QN} or better to unlock the next level. Each quiz draws ${QN} random questions from a bigger bank, so retakes stay fresh.</p>`+LV.map(l=>{
  const ms=mods(l.n),ok=open(l.n),done=ms.filter(passed).length;
  return `<div class="lvh"><h2>${l.n?`Level ${l.n} · `:''}${l.name}</h2><span>${ok?`${done}/${ms.length} passed`:'Locked'}</span></div><p class="lvp">${l.desc}${ok?'':` <span class="lock">Pass every Level ${l.n-1} quiz to unlock.</span>`}</p><div class="mods">${ms.map(m=>{const i=M.indexOf(m),p=modPct(m),hasSim=!!SIMAT[m.id];return `<button class="mod" data-m="${i}" ${ok?'':'disabled'}><div class="dot" style="background:radial-gradient(circle at 35% 35%,#fff8,${m.c})"></div><h3>${m.name}</h3><p>${m.desc}</p><div class="bar"><i style="width:${p}%"></i></div><div class="meta"><span>${m.L.length} lessons · ${m.Q.length} questions${hasSim?' · simulation':''}</span><span>${passed(m)?'✓ Passed':p+'%'}</span></div></button>`}).join('')}</div>`}).join('');
 V.querySelectorAll('.mod:not([disabled])').forEach(b=>b.onclick=()=>module(+b.dataset.m));
}
function module(i){const m=M[i];const sims=SIMAT[m.id]||{};
 V.innerHTML=`<button class="back" id="bk">← All modules</button><div class="meta" style="margin-top:4px"><span>${m.lv?`Level ${m.lv} · `:''}${LVN(m.lv).name}</span></div><h2 style="font-size:30px;margin:6px 0 4px;color:${m.c}">${m.name}</h2><p style="color:var(--dim);margin:0 0 8px">${m.desc}</p>${m.L.map((l,j)=>`<details class="lesson" data-j="${j}"><summary><span>${j+1}. ${l[0]}${sims[j]?' <span class="simtag">simulation</span>':''}</span><span class="tick ${S.read[m.id+j]?'on':''}">${S.read[m.id+j]?'✓ Read':'+'+lessonXP(m)+' XP'}</span></summary><div class="body">${l.slice(1).map(t=>`<p>${t}</p>`).join('')}${sims[j]?`<div class="sim" data-sim="${sims[j]}"></div>`:''}</div></details>`).join('')}<div class="row"><button class="btn" id="go">Start quiz</button>${S.best[m.id]!=null?`<span class="chip" style="align-self:center">Best: <b>${S.best[m.id]}/${QN}</b></span>`:''}</div>`;
 $('bk').onclick=learn;$('go').onclick=()=>quiz(i);
 V.querySelectorAll('.lesson').forEach(d=>d.addEventListener('toggle',()=>{if(!d.open)return;
  const sm=d.querySelector('.sim:not(.ready)');if(sm){sm.classList.add('ready');try{SIM[sm.dataset.sim](sm)}catch(e){sm.textContent='Simulation could not start.'}}
  const k=m.id+d.dataset.j;if(!S.read[k]){S.read[k]=1;addXP(lessonXP(m));const t=d.querySelector('.tick');t.textContent='✓ Read';t.classList.add('on')}}));
 toTop();
}
function quiz(i){const m=M[i];let k=0,score=0;
 const order=shuffle(m.Q.map((q,j)=>j)).slice(0,QN);
 function q(){const qi=order[k],Q=m.Q[qi],key=m.id+':'+qi;const opts=shuffle(Q[1].map((o,j)=>[o,j]));
  V.innerHTML=`<button class="back" id="bk">← ${m.name}</button><div class="q"><div class="meta"><span>Question ${k+1} of ${QN}</span><span>Score ${score}</span></div><div class="bar" style="margin-top:6px"><i style="width:${k/QN*100}%;background:${m.c}"></i></div><h2>${Q[0]}</h2><div class="opts">${opts.map(o=>`<button class="opt" data-j="${o[1]}">${o[0]}</button>`).join('')}</div><div id="ex"></div></div>`;
  $('bk').onclick=()=>module(i);
  V.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,ok=j===Q[2];
   V.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.j===Q[2])x.classList.add('ok')});
   let gain=0;if(!ok)b.classList.add('bad');else{score++;gain=S.got[key]?5:qXP(m);S.got[key]=1;addXP(gain)}
   $('ex').innerHTML=`<div class="expl"><b>${ok?`Correct! +${gain} XP`:'Not quite.'}</b> ${Q[3]}</div><div class="row"><button class="btn" id="nx">${k<QN-1?'Next':'See results'}</button></div>`;
   $('nx').onclick=()=>{k++;k<QN?q():done()};$('nx').focus()})}
 function done(){const wasOpen=LV.map(l=>open(l.n));
  if(score>(S.best[m.id]??-1))S.best[m.id]=score;
  if(score===QN&&!S.read['perfect-'+m.id]){S.read['perfect-'+m.id]=1;addXP(50)}
  save();
  const unlocked=LV.find((l,ix)=>!wasOpen[ix]&&open(l.n));
  const msg=score===QN?'Perfect!':score>=PASS?'Passed!':`You need ${PASS}/${QN} to pass`;
  V.innerHTML=`<div class="card" style="text-align:center;padding:28px 16px"><div class="big">${score}/${QN}</div><h2 style="margin:12px 0 6px">${msg}</h2><p style="color:var(--dim)">${m.name} · Best ${S.best[m.id]}/${QN} · ${m.Q.filter((_,j)=>S.got[m.id+':'+j]).length}/${m.Q.length} questions mastered</p>${unlocked?`<p style="color:var(--sun);font-weight:600">Level ${unlocked.n} · ${unlocked.name} unlocked!</p>`:''}<div class="row" style="justify-content:center"><button class="btn" id="ag">New quiz</button><button class="btn ghost" id="ls">Lessons</button><button class="btn ghost" id="al">All modules</button></div></div>`;
  $('ag').onclick=()=>quiz(i);$('ls').onclick=()=>module(i);$('al').onclick=learn}
 q();toTop();
}

/* ---------- flashcards with spaced repetition ---------- */
const IV=[0,1,2,4,8,16,32];
const NEW_PER_DAY=15;
const allCards=()=>M.filter(m=>open(m.lv)).flatMap(m=>m.Q.map((q,j)=>({k:m.id+':'+j,q:q[0],a:q[1][q[2]],x:q[3],mod:m.name})));
let mode='review',queue=null,qi=0,flip=false,bl=-1,bi=0;
function cards(){
 const C=allCards(),t=today();
 if(S.newDay.d!==t)S.newDay={d:t,n:0};
 const due=C.filter(c=>S.srs[c.k]&&S.srs[c.k].d<=t);
 const fresh=C.filter(c=>!S.srs[c.k]);
 const newLeft=Math.max(0,NEW_PER_DAY-S.newDay.n);
 const learned=C.filter(c=>S.srs[c.k]&&S.srs[c.k].b>=3).length;
 const head=`<h2 style="font-size:28px;margin-bottom:6px">Flashcards</h2><div class="seg"><button id="m-r" aria-pressed="${mode==='review'}">Smart review</button><button id="m-b" aria-pressed="${mode==='browse'}">Browse all</button></div>`;
 if(mode==='review'){
  if(!queue){queue=shuffle(due).concat(shuffle(fresh).slice(0,newLeft));qi=0;flip=false}
  const stats=`<div class="stats3"><div><b>${due.length}</b><small>due</small></div><div><b>${Math.min(newLeft,fresh.length)}</b><small>new today</small></div><div><b>${learned}/${C.length}</b><small>learned</small></div></div>`;
  if(qi>=queue.length){V.innerHTML=head+stats+`<div class="card" style="text-align:center;padding:28px 16px"><h2>All caught up</h2><p style="color:var(--dim)">Come back tomorrow — cards you know well come back less often. You can still browse every card.</p><div class="row" style="justify-content:center"><button class="btn ghost" id="more">Study ${NEW_PER_DAY} more new cards</button></div></div>`;bindHead();$('more').onclick=()=>{S.newDay.n-=NEW_PER_DAY;save();queue=null;cards()};return}
  const c=queue[qi],isNew=!S.srs[c.k];
  V.innerHTML=head+stats+`<button class="flash" id="fc">${flip?`${c.a}<small>${c.x}</small>`:`${c.q}<small>${c.mod}${isNew?' · new':''} · tap to reveal</small>`}</button>${flip?`<div class="row"><button class="btn ghost grow" id="again">Didn’t know</button><button class="btn grow" id="knew">Knew it</button></div>`:`<p class="hint" style="text-align:center">Card ${qi+1} of ${queue.length}</p>`}`;
  bindHead();
  $('fc').onclick=()=>{flip=!flip;cards()};
  if(flip){
   const rate=ok=>{const r=S.srs[c.k];if(!r)S.newDay.n++;const b=ok?Math.min((r?r.b:0)+1,6):1;S.srs[c.k]={b,d:t+(ok?IV[b]:0)};if(!ok)queue.push(c);if(ok&&!r)addXP(2);save();qi++;flip=false;cards()};
   $('again').onclick=()=>rate(false);$('knew').onclick=()=>rate(true);
  }
 }else{
  const D=C.filter(c=>bl<0||M.find(m=>m.name===c.mod).lv===bl);if(bi>=D.length)bi=0;const c=D[bi];
  V.innerHTML=head+`<div class="seg">${[-1,...LV.filter(l=>open(l.n)).map(l=>l.n)].map(n=>`<button data-l="${n}" aria-pressed="${bl===n}">${n<0?'All':n===0?'Astrophoto':'Level '+n}</button>`).join('')}</div><button class="flash" id="fc">${flip?`${c.a}<small>${c.x}</small>`:`${c.q}<small>${c.mod} · tap to reveal</small>`}</button><div class="row" style="justify-content:space-between"><button class="btn ghost" id="pv">← Prev</button><span class="chip" style="align-self:center">${bi+1} / ${D.length}</span><button class="btn" id="nx">Next →</button></div>`;
  bindHead();
  V.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{bl=+b.dataset.l;bi=0;flip=false;cards()});
  $('fc').onclick=()=>{flip=!flip;cards()};
  $('pv').onclick=()=>{bi=(bi-1+D.length)%D.length;flip=false;cards()};
  $('nx').onclick=()=>{bi=(bi+1)%D.length;flip=false;cards()};
 }
}
function bindHead(){$('m-r').onclick=()=>{mode='review';queue=null;flip=false;cards()};$('m-b').onclick=()=>{mode='browse';flip=false;cards()}}

/* ---------- tonight's sky ---------- */
const A=window.Astronomy;
const CITIES=[['Cluj-Napoca',46.77,23.59],['Bucharest',44.43,26.10],['Iași',47.16,27.59],['Timișoara',45.76,21.23],['Brașov',45.66,25.61],['Constanța',44.18,28.63]];
const STARS={Sirius:[6.7525,-16.716,-1.46],Arcturus:[14.261,19.182,-.05],Vega:[18.6156,38.784,.03],Capella:[5.2782,45.998,.08],Rigel:[5.2423,-8.202,.13],Procyon:[7.655,5.225,.34],Betelgeuse:[5.9195,7.407,.5],Altair:[19.8464,8.868,.77],Aldebaran:[4.5987,16.509,.85],Antares:[16.4901,-26.432,1.09],Spica:[13.4199,-11.161,.97],Pollux:[7.7553,28.026,1.14],Fomalhaut:[22.9608,-29.622,1.16],Deneb:[20.6905,45.28,1.25],Regulus:[10.1395,11.967,1.35],Castor:[7.5767,31.888,1.58],Polaris:[2.5303,89.264,1.98],Bellatrix:[5.4189,6.35,1.64],Alnitak:[5.6793,-1.943,1.77],Alnilam:[5.6036,-1.202,1.69],Mintaka:[5.5334,-.299,2.23],Saiph:[5.7959,-9.67,2.06],Dubhe:[11.0621,61.751,1.79],Merak:[11.0307,56.382,2.37],Phecda:[11.8972,53.695,2.44],Megrez:[12.2571,57.033,3.31],Alioth:[12.9005,55.96,1.77],Mizar:[13.3988,54.925,2.23],Alkaid:[13.7923,49.313,1.86],Caph:[.1529,59.15,2.28],Schedar:[.6751,56.537,2.24],'γ Cas':[.9451,60.717,2.47],Ruchbah:[1.4303,60.235,2.68],Segin:[1.9066,63.67,3.37],Pleiades:[3.7914,24.105,2.87]};
const LINES=[['Betelgeuse','Bellatrix'],['Bellatrix','Mintaka'],['Mintaka','Alnilam'],['Alnilam','Alnitak'],['Alnitak','Saiph'],['Saiph','Rigel'],['Rigel','Mintaka'],['Betelgeuse','Alnitak'],['Dubhe','Merak'],['Merak','Phecda'],['Phecda','Megrez'],['Megrez','Dubhe'],['Megrez','Alioth'],['Alioth','Mizar'],['Mizar','Alkaid'],['Caph','Schedar'],['Schedar','γ Cas'],['γ Cas','Ruchbah'],['Ruchbah','Segin']];
const LABEL=['Sirius','Arcturus','Vega','Capella','Rigel','Betelgeuse','Altair','Aldebaran','Antares','Deneb','Regulus','Polaris','Spica','Pleiades','Procyon','Pollux'];
const PL=['Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'];
const PCOL={Mercury:'#b8b0a8',Venus:'#fff1c2',Mars:'#ff7b52',Jupiter:'#f0c896',Saturn:'#f0d58c',Uranus:'#8fe0e8',Neptune:'#6f8bff'};
const fmt=d=>d?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'—';
const fmtD=d=>d.toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'});
const compass=az=>['N','NE','E','SE','S','SW','W','NW'][Math.round(az/45)%8];
const isoLocal=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let skyDate=null,skyT=null,skyCalc=null;
function altAz(body,date,obs){const eq=A.Equator(body,date,obs,true,true);const hz=A.Horizon(date,obs,eq.ra,eq.dec,'normal');return{alt:hz.altitude,az:hz.azimuth,ra:eq.ra,dec:eq.dec}}
function starAltAz(ra,dec,date,obs){const hz=A.Horizon(date,obs,ra,dec,'normal');return{alt:hz.altitude,az:hz.azimuth}}
function phaseName(deg){const n=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];return n[Math.round(deg/45)%8]}
function computeNight(){
 const [y,mo,d]=skyDate.split('-').map(Number);const noon=new Date(y,mo-1,d,12,0);
 const obs=new A.Observer(S.loc.lat,S.loc.lon,300);
 const ss=A.SearchRiseSet('Sun',obs,-1,noon,1),sr=ss&&A.SearchRiseSet('Sun',obs,+1,ss.date,1);
 const dk=A.SearchAltitude('Sun',obs,-1,noon,1,-18),dke=dk&&A.SearchAltitude('Sun',obs,+1,dk.date,1,-18);
 const start=ss?ss.date:noon,end=sr?sr.date:new Date(noon.getTime()+864e5);
 const mr=A.SearchRiseSet('Moon',obs,+1,noon,1),ms=A.SearchRiseSet('Moon',obs,-1,noon,1);
 const mid=new Date((start.getTime()+end.getTime())/2);
 const ph=A.MoonPhase(mid),ill=A.Illumination('Moon',mid).phase_fraction;
 const nNew=A.SearchMoonPhase(0,noon,40),nFull=A.SearchMoonPhase(180,noon,40);
 const step=10*6e4;let darkFree=0,mwBest=null,mwFrom=null,mwTo=null;
 const pl={};PL.forEach(b=>pl[b]={max:-90,t:null,az:0,first:null,lastT:null});
 for(let t=start.getTime();t<=end.getTime();t+=step){const dt=new Date(t);
  const sun=altAz('Sun',dt,obs).alt;if(sun>-6)continue;
  const moon=altAz('Moon',dt,obs).alt;
  if(sun<-18&&(moon<0||ill<.1))darkFree+=10;
  if(sun<-18){const mw=starAltAz(17.761,-29.008,dt,obs).alt;if(mw>5&&(moon<0||ill<.3)){if(!mwFrom)mwFrom=dt;mwTo=dt;if(!mwBest||mw>mwBest.alt)mwBest={alt:mw,t:dt}}}
  PL.forEach(b=>{const p=altAz(b,dt,obs);const o=pl[b];if(p.alt>10){if(!o.first)o.first=dt;o.lastT=dt}if(p.alt>o.max){o.max=p.alt;o.t=dt;o.az=p.az}});
 }
 const planets=PL.map(b=>{const o=pl[b];let mag=null,con='';if(o.t){mag=A.Illumination(b,o.t).mag;const j=A.Equator(b,o.t,obs,false,true);con=A.Constellation(j.ra,j.dec).name}return{b,...o,mag,con,vis:o.max>10}});
 return{obs,ss,sr,dk,dke,start,end,mr,ms,ph,ill,nNew,nFull,darkFree,mwBest,mwFrom,mwTo,planets};
}
function sky(){
 if(!A){V.innerHTML='<p>The sky calculator didn’t load. Check your connection and reload once; after that it works offline.</p>';return}
 if(!skyDate){const n=new Date();if(n.getHours()<10)n.setDate(n.getDate()-1);skyDate=isoLocal(n)}
 let c;try{c=skyCalc&&skyCalc.key===skyDate+S.loc.lat+S.loc.lon?skyCalc:Object.assign(computeNight(),{key:skyDate+S.loc.lat+S.loc.lon})}catch(e){V.innerHTML='<p>Could not calculate the sky for this place and date.</p>';return}
 skyCalc=c;
 const now=Date.now();
 if(!skyT||skyT<c.start.getTime()||skyT>c.end.getTime())skyT=(now>c.start.getTime()&&now<c.end.getTime())?now:(c.dk?c.dk.date.getTime()+36e5:c.start.getTime()+2*36e5);
 const hrs=(c.darkFree/60);
 const verdict=hrs>=3?['Great night for the Milky Way and deep sky',`About ${hrs.toFixed(1)} hours of truly dark, Moon-free sky.`]:hrs>=1?['Some dark sky tonight',`About ${hrs.toFixed(1)} hours of dark sky without the Moon in the way.`]:c.ill>.5?['Moon night',`The Moon is ${Math.round(c.ill*100)}% lit, so faint stars will wash out. Shoot the Moon, planets or bright star groups instead.`]:['Short dark window','Twilight or moonlight fills most of the night.'];
 const vis=c.planets.filter(p=>p.vis);
 V.innerHTML=`<div class="skyh"><h2 style="font-size:28px">Tonight’s sky</h2><div class="row" style="margin-top:8px"><select id="city" aria-label="Location">${CITIES.map(ct=>`<option ${S.loc.name===ct[0]?'selected':''}>${ct[0]}</option>`).join('')}${CITIES.some(ct=>ct[0]===S.loc.name)?'':`<option selected>${esc(S.loc.name)}</option>`}</select><input type="date" id="sdate" value="${skyDate}" aria-label="Date"><button class="btn ghost" id="geo">Use my location</button></div><p class="hint" id="geomsg">Night of ${fmtD(c.start)} · ${esc(S.loc.name)} (${S.loc.lat.toFixed(2)}°, ${S.loc.lon.toFixed(2)}°) · times in your phone’s time zone</p></div>
 <div class="card verdict"><h3>${verdict[0]}</h3><p>${verdict[1]}${c.mwFrom?` The Milky Way core is up in darkness from <b>${fmt(c.mwFrom)}</b> to <b>${fmt(c.mwTo)}</b>, low in the south.`:''}</p></div>
 <div class="skygrid">
  <div class="card"><div class="moonrow"><svg viewBox="-22 -22 44 44" width="56" height="56">${moonSvg(c.ph)}</svg><div><h3>${phaseName(c.ph)}</h3><p class="dim">${Math.round(c.ill*100)}% lit</p></div></div><div class="kv"><span>Moonrise</span><b>${fmt(c.mr&&c.mr.date)}</b><span>Moonset</span><b>${fmt(c.ms&&c.ms.date)}</b><span>Next new Moon</span><b>${c.nNew?fmtD(c.nNew.date):'—'}</b><span>Next full Moon</span><b>${c.nFull?fmtD(c.nFull.date):'—'}</b></div></div>
  <div class="card"><h3>Sun & darkness</h3><div class="kv"><span>Sunset</span><b>${fmt(c.ss&&c.ss.date)}</b><span>Full darkness</span><b>${c.dk?fmt(c.dk.date):'Never fully dark'}</b><span>Darkness ends</span><b>${c.dke?fmt(c.dke.date):'—'}</b><span>Sunrise</span><b>${fmt(c.sr&&c.sr.date)}</b></div><p class="hint">Full darkness = Sun 18° below the horizon.</p></div>
 </div>
 <h3 style="margin:22px 0 8px">Planets tonight</h3>
 ${vis.length?`<div class="plist">${vis.map(p=>`<div class="prow"><span class="pdot" style="background:${PCOL[p.b]}"></span><div><b>${p.b}</b><small>${p.con?'in '+p.con+' · ':''}mag ${p.mag.toFixed(1)}${p.b==='Uranus'||p.b==='Neptune'?' · binoculars/telescope':''}</small></div><div class="pr"><b>${fmt(p.t)}</b><small>best · ${Math.round(p.max)}° up, ${compass(p.az)}</small></div></div>`).join('')}</div>`:'<p class="dim">No planets get well above the horizon after dark tonight.</p>'}
 ${c.planets.filter(p=>!p.vis).length?`<p class="hint">Not well placed tonight: ${c.planets.filter(p=>!p.vis).map(p=>p.b).join(', ')}.</p>`:''}
 <h3 style="margin:22px 0 4px">Sky map</h3><p class="hint" style="margin-top:0">Hold it overhead with the top pointing north. Centre = straight up, edge = horizon.</p>
 <div class="dome"><svg id="dome" viewBox="0 0 340 340"></svg></div>
 <label class="tl">Time <b id="tlv"></b><input type="range" id="tl" min="${c.start.getTime()}" max="${c.end.getTime()}" step="${5*6e4}" value="${skyT}"></label>`;
 drawDome();
 $('tl').oninput=e=>{skyT=+e.target.value;drawDome()};
 $('sdate').onchange=e=>{if(e.target.value){skyDate=e.target.value;skyT=null;sky()}};
 $('city').onchange=e=>{const ct=CITIES.find(x=>x[0]===e.target.value);if(ct){S.loc={name:ct[0],lat:ct[1],lon:ct[2]};save();skyT=null;sky()}};
 $('geo').onclick=()=>{const g=$('geomsg');if(!navigator.geolocation){g.textContent='Location isn’t available here — pick a city instead.';return}g.textContent='Finding you…';try{navigator.geolocation.getCurrentPosition(p=>{S.loc={name:'My location',lat:+p.coords.latitude.toFixed(2),lon:+p.coords.longitude.toFixed(2)};save();skyT=null;sky()},()=>{g.textContent='Location was blocked — pick the nearest city instead.'},{timeout:10000})}catch(e){g.textContent='Location isn’t available here — pick a city instead.'}};
}
function moonSvg(ph){const f=ph/360;const r=20;const lit='#f3f0dc',dark='#1a2050';const k=Math.cos(2*Math.PI*f);
 const waxing=f<.5;const rx=Math.abs(k)*r;
 const sweepOuter=waxing?1:0;
 const d=`M0,${-r} A${r},${r} 0 0 ${sweepOuter} 0,${r} A${rx},${r} 0 0 ${(k>0)===waxing?0:1} 0,${-r}Z`;
 return `<circle r="${r}" fill="${dark}"/><path d="${d}" fill="${lit}"/>`}
function drawDome(){const c=skyCalc,svgD=$('dome');if(!svgD)return;const dt=new Date(skyT),obs=c.obs;
 $('tlv').textContent=fmt(dt);
 const R=150,cx=170,cy=170;const pt=(alt,az)=>{const r=(90-alt)/90*R,a=az*Math.PI/180;return[cx-r*Math.sin(a),cy-r*Math.cos(a)]};
 const sun=altAz('Sun',dt,obs).alt;
 const bg=sun>-6?'#2a3a7a':sun>-12?'#16205a':sun>-18?'#0d1440':'#050818';
 let o=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${bg}" stroke="#3a4a8a"/>`;
 [30,60].forEach(a=>o+=`<circle cx="${cx}" cy="${cy}" r="${(90-a)/90*R}" fill="none" stroke="#24306355" stroke-dasharray="2 4"/>`);
 o+=`<text x="${cx}" y="12" fill="#ffb347" font-size="13" text-anchor="middle" font-weight="700">N</text><text x="${cx}" y="336" fill="#a4acd6" font-size="12" text-anchor="middle">S</text><text x="6" y="${cy+4}" fill="#a4acd6" font-size="12">E</text><text x="326" y="${cy+4}" fill="#a4acd6" font-size="12">W</text>`;
 const pos={};for(const n in STARS){const s=STARS[n];const h=starAltAz(s[0],s[1],dt,obs);if(h.alt>0)pos[n]=pt(h.alt,h.az)}
 LINES.forEach(([a,b])=>{if(pos[a]&&pos[b])o+=`<line x1="${pos[a][0].toFixed(1)}" y1="${pos[a][1].toFixed(1)}" x2="${pos[b][0].toFixed(1)}" y2="${pos[b][1].toFixed(1)}" stroke="#5b6cff" stroke-width="1" opacity=".55"/>`});
 for(const n in pos){const m=STARS[n][2],r=Math.max(1,3.2-m*.7);o+=`<circle cx="${pos[n][0].toFixed(1)}" cy="${pos[n][1].toFixed(1)}" r="${r.toFixed(1)}" fill="#fff"/>`;if(LABEL.includes(n))o+=`<text x="${(pos[n][0]+5).toFixed(1)}" y="${(pos[n][1]-4).toFixed(1)}" fill="#a4acd6" font-size="9">${n}</text>`}
 const mw=starAltAz(17.761,-29.008,dt,obs);if(mw.alt>0){const p=pt(mw.alt,mw.az);o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="10" fill="#c8b8ff" opacity=".18"/><text x="${(p[0]+12).toFixed(1)}" y="${(p[1]+3).toFixed(1)}" fill="#c8b8ff" font-size="9">Milky Way core</text>`}
 const labs=[];
 const mh=altAz('Moon',dt,obs);if(mh.alt>0){const p=pt(mh.alt,mh.az);o+=`<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(.45)">${moonSvg(c.ph)}</g>`;labs.push({x:p[0]+12,y:p[1]+4,t:'Moon',c:'#f3f0dc'})}
 PL.forEach(b=>{const h=altAz(b,dt,obs);if(h.alt>0){const p=pt(h.alt,h.az);o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${PCOL[b]}" stroke="#070b1a"/>`;labs.push({x:p[0]+7,y:p[1]+4,t:b,c:PCOL[b]})}});
 labs.sort((p,q)=>p.y-q.y);labs.forEach((l,i)=>{for(let j=0;j<i;j++){const m=labs[j];if(Math.abs(m.x-l.x)<55&&Math.abs(m.y-l.y)<12)l.y=m.y+12}o+=`<text x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" fill="${l.c}" font-size="11" font-weight="600" paint-order="stroke" stroke="#050818" stroke-width="3">${l.t}</text>`});
 if(sun>-6)o+=`<text x="${cx}" y="${cy}" fill="#e9edff" font-size="12" text-anchor="middle">Twilight — sky still bright</text>`;
 svgD.innerHTML=o;
}

/* ---------- progress ---------- */
function prog(){const read=M.reduce((a,m)=>a+m.L.filter((_,j)=>S.read[m.id+j]).length,0),tot=M.reduce((a,m)=>a+m.L.length,0);
 const qt=M.reduce((a,m)=>a+m.Q.length,0),qg=Object.keys(S.got).length;
 const nxt=RANKS.find(r=>r[0]>S.xp);
 V.innerHTML=`<div class="card"><div class="meta"><span>Your rank</span><span>${S.xp} XP</span></div><h2 style="font-size:30px;margin:6px 0 10px;color:var(--sun)">${rankOf(S.xp)}</h2><div class="bar"><i style="width:${nxt?Math.round(S.xp/nxt[0]*100):100}%"></i></div><p style="color:var(--dim);margin:8px 0 0">${nxt?`${nxt[0]-S.xp} XP to ${nxt[1]}`:'Top rank reached!'} · ${read}/${tot} lessons · ${M.filter(passed).length}/${M.length} quizzes passed · ${qg}/${qt} questions mastered</p></div>
 ${LV.map(l=>`<h3 style="margin:22px 0 8px">${l.n?`Level ${l.n} · `:''}${l.name}${open(l.n)?'':' <span class="lock">(locked)</span>'}</h3>${mods(l.n).map(m=>`<div style="margin:10px 0"><div class="meta"><span style="color:var(--ink)">${m.name}</span><span>Best ${S.best[m.id]??'–'}/${QN} · ${modPct(m)}%</span></div><div class="bar" style="margin-top:4px"><i style="width:${modPct(m)}%;background:${m.c}"></i></div></div>`).join('')}`).join('')}
 <h3 style="margin:22px 0 0">Ranks</h3><div class="ranks">${RANKS.map(r=>`<div class="rk ${rankOf(S.xp)===r[1]?'on':''}"><span>${r[1]}</span><span style="color:var(--dim)">${r[0]} XP</span></div>`).join('')}</div>
 <h3 style="margin:22px 0 4px">Move progress to another device</h3><p class="dim" style="margin:0 0 8px">Copy this code, then paste it under “Load a code” on your other phone or browser.</p>
 <textarea id="code" readonly rows="3" aria-label="Your progress code"></textarea><div class="row" style="margin-top:8px"><button class="btn" id="cp">Copy code</button><span id="cpm" class="hint" style="align-self:center"></span></div>
 <label for="paste" style="display:block;margin-top:14px;font-weight:600">Load a code</label><textarea id="paste" rows="3" placeholder="Paste a code that starts with COSMOS1:"></textarea><div class="row" style="margin-top:8px"><button class="btn ghost" id="ld">Load progress</button><span id="ldm" class="hint" style="align-self:center"></span></div>
 <h3 style="margin:22px 0 4px">Settings</h3><label class="tog"><input type="checkbox" id="free" ${S.free?'checked':''}> Unlock all levels (skip the quiz requirement)</label>
 <div class="row"><button class="btn ghost" id="rs">Reset progress</button><span id="cf"></span></div>`;
 const code='COSMOS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
 $('code').value=code;
 $('cp').onclick=()=>{const done=()=>$('cpm').textContent='Copied!';try{navigator.clipboard.writeText(code).then(done,()=>{$('code').select();$('cpm').textContent='Select the code and copy it.'})}catch(e){$('code').select();$('cpm').textContent='Select the code and copy it.'}};
 $('ld').onclick=()=>{const v=$('paste').value.trim();let d;try{if(!v.startsWith('COSMOS1:'))throw 0;d=JSON.parse(decodeURIComponent(escape(atob(v.slice(8)))));if(typeof d.xp!=='number')throw 0}catch(e){$('ldm').textContent='That code doesn’t look right.';return}
  $('ldm').innerHTML=`This replaces progress here (${d.xp} XP in the code). <button class="btn" id="ldy" style="min-height:40px;margin-left:6px">Replace</button>`;
  $('ldy').onclick=()=>{S=Object.assign(DEF(),d);save();hud();applyNight();prog();$('ldm').textContent='Progress loaded.'}};
 $('free').onchange=e=>{S.free=e.target.checked;save()};
 $('rs').onclick=()=>{$('cf').innerHTML='<button class="btn" id="yes" style="background:var(--bad)">Yes, erase everything</button>';$('yes').onclick=()=>{const keep={sel:S.sel,night:S.night,loc:S.loc};S=Object.assign(DEF(),keep);save();hud();prog()}};
}

const tabs={learn,sky,cards,prog};
let cur='learn';
const go=t=>{cur=t;Object.keys(tabs).forEach(x=>$('t-'+x).setAttribute('aria-selected',x===t));if(t==='cards')queue=null;tabs[t]()};
Object.keys(tabs).forEach(t=>$('t-'+t).onclick=()=>go(t));
hud();showPlanet(S.sel??2);
go(['learn','sky','cards','prog'].includes(location.hash.slice(1))?location.hash.slice(1):'learn');

/* offline + home screen */
if('serviceWorker' in navigator&&location.protocol==='https:'&&!location.hostname.endsWith('claude.ai')){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
}
