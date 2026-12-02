"use strict";
/* Small games on the Research page. Each block starts only if its markup is on the page. */
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const $=id=>document.getElementById(id);
const DPR=Math.min(window.devicePixelRatio||1,2);
function hiDPI(c){const w=c.width,h=c.height;c.style.width=w+'px';c.width=w*DPR;c.height=h*DPR;const x=c.getContext('2d');x.scale(DPR,DPR);c._w=w;c._h=h;return x}
function evXY(c,e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c._w/r.width,(e.clientY-r.top)*c._h/r.height]}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function heatCol(t){t=Math.max(0,Math.min(1,t));const s=[[18,48,80],[13,127,120],[255,200,87],[255,138,91],[217,88,58]];const k=t*(s.length-1),i=Math.min(Math.floor(k),s.length-2);const c=mix(s[i],s[i+1],k-i);return `rgb(${c})`}

/* ================= GAME 1: floorplanner ================= */
(()=>{
if(!$('g1'))return;
const C=8,R=6,S=70;const cv=$('g1c'),x=hiDPI(cv);
const chips=[{id:'CPU',w:2,h:2,p:9,col:'#3d7fb8'},{id:'AI',name:'AI accel',w:2,h:2,p:11,col:'#c2553a'},{id:'HBM1',w:1,h:2,p:3,col:'#6a5bc4'},{id:'HBM2',w:1,h:2,p:3,col:'#6a5bc4'},{id:'SRAM',w:1,h:1,p:2,col:'#2c9a8c'},{id:'IO',name:'I/O',w:2,h:1,p:1,col:'#7a8797'}];
const nets=[['CPU','HBM1',3],['AI','HBM2',3],['CPU','AI',2],['AI','SRAM',2],['CPU','SRAM',1],['CPU','IO',1.5]];
const P={};let held=null,rot=0,hover=null,done=false;
const dims=(c,r)=>r?[c.h,c.w]:[c.w,c.h];const byId=id=>chips.find(c=>c.id===id);
const bar=$('g1chips');
chips.forEach(c=>{const b=document.createElement('button');b.className='btn chipbtn';b.dataset.id=c.id;b.innerHTML=`<span>${c.name||c.id}</span><small>${c.w}×${c.h} · ${c.p} W</small>`;b.onclick=()=>{if(P[c.id]){rot=P[c.id].r;delete P[c.id]}else rot=0;held=held===c.id?null:c.id;draw()};bar.appendChild(b)});
function cells(id,q){const c=byId(id);const [w,h]=dims(c,q.r);const o=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.push([q.x+i,q.y+j]);return o}
function fits(id,q){const c=byId(id);const [w,h]=dims(c,q.r);if(q.x<0||q.y<0||q.x+w>C||q.y+h>R)return false;const occ=new Set();for(const k in P)if(k!==id)cells(k,P[k]).forEach(([a,b])=>occ.add(a+','+b));return cells(id,q).every(([a,b])=>!occ.has(a+','+b))}
function heat(){const H=[];for(let y=0;y<R;y++){H.push([]);for(let xx=0;xx<C;xx++){let h=0;for(const k in P){const c=byId(k);const [w,hh]=dims(c,P[k].r);const d=c.p/(w*hh);for(const [a,b] of cells(k,P[k])){const dx=a-xx,dy=b-y;h+=d*Math.exp(-(dx*dx+dy*dy)/2.2)}}H[y].push(h)}}return H}
function center(k){const c=byId(k);const [w,h]=dims(c,P[k].r);return [P[k].x+w/2,P[k].y+h/2]}
function evalAll(){let wire=0;for(const [a,b,k] of nets)if(P[a]&&P[b]){const A=center(a),B=center(b);wire+=k*(Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1]))}const H=heat();let pk=0;H.forEach(r=>r.forEach(v=>pk=Math.max(pk,v)));return {wire,peak:pk,H}}
function ghostPos(){if(!held||!hover)return null;const c=byId(held);const [w,h]=dims(c,rot);return {x:Math.min(Math.max(0,Math.floor(hover[0]/S-w/2+.5)),C-w),y:Math.min(Math.max(0,Math.floor(hover[1]/S-h/2+.5)),R-h),r:rot}}
function draw(){const {wire,peak,H}=evalAll();x.clearRect(0,0,cv._w,cv._h);
 for(let y=0;y<R;y++)for(let xx=0;xx<C;xx++){x.fillStyle=heatCol(H[y][xx]/11);x.fillRect(xx*S,y*S,S,S)}
 x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1;for(let i=0;i<=C;i++){x.beginPath();x.moveTo(i*S,0);x.lineTo(i*S,R*S);x.stroke()}for(let j=0;j<=R;j++){x.beginPath();x.moveTo(0,j*S);x.lineTo(C*S,j*S);x.stroke()}
 for(const k in P){const c=byId(k);const [w,h]=dims(c,P[k].r);rr(x,P[k].x*S+5,P[k].y*S+5,w*S-10,h*S-10,7);x.fillStyle=c.col;x.globalAlpha=.92;x.fill();x.globalAlpha=1;x.strokeStyle='rgba(255,255,255,.6)';x.stroke();x.fillStyle='#fff';x.font='600 14px "Public Sans",sans-serif';x.textAlign='center';x.fillText(c.name||c.id,(P[k].x+w/2)*S,(P[k].y+h/2)*S+2);x.font='12px "Public Sans",sans-serif';x.fillText(c.p+' W',(P[k].x+w/2)*S,(P[k].y+h/2)*S+18)}
 x.lineCap='round';for(const [a,b,k] of nets)if(P[a]&&P[b]){const A=center(a),B=center(b);x.strokeStyle='rgba(159,245,234,.85)';x.lineWidth=k*2;x.beginPath();x.moveTo(A[0]*S,A[1]*S);x.lineTo(B[0]*S,B[1]*S);x.stroke()}
 const g=ghostPos();if(g){const c=byId(held);const [w,h]=dims(c,rot);const ok=fits(held,g);rr(x,g.x*S+5,g.y*S+5,w*S-10,h*S-10,7);x.fillStyle=ok?'rgba(159,245,234,.35)':'rgba(217,88,58,.4)';x.fill();x.setLineDash([6,4]);x.strokeStyle=ok?'#9ff5ea':'#ff8a5b';x.lineWidth=2;x.stroke();x.setLineDash([])}
 bar.querySelectorAll('button').forEach(b=>{b.classList.toggle('sel',b.dataset.id===held);b.classList.toggle('done',!!P[b.dataset.id]&&b.dataset.id!==held)});
 const n=Object.keys(P).length,T=40+6*peak;$('g1wire').textContent=wire.toFixed(1);$('g1temp').textContent=n?T.toFixed(0)+' °C':'–';$('g1temp').className=T>88?'bad':'ok';
 if(n===chips.length){const sc=Math.round(1000-8*wire-150*Math.max(0,peak-8));$('g1score').textContent=sc;$('g1score').className='big '+(sc>=650?'ok':'');$('g1msg').textContent=sc>=700?'Excellent floorplan.':sc>=650?'Target met. Can you reach 700?':'All placed. Try moving chiplets to improve the score.';if(sc>=650)$('g1take').classList.add('on')}
 else{$('g1score').textContent='–';$('g1score').className='big';$('g1msg').textContent=held?'Click the board to place '+(byId(held).name||held)+'.':`${chips.length-n} chiplet${chips.length-n>1?'s':''} left to place.`}}
cv.addEventListener('mousemove',e=>{hover=evXY(cv,e);draw()});cv.addEventListener('mouseleave',()=>{hover=null;draw()});
cv.addEventListener('click',e=>{hover=evXY(cv,e);const cx=Math.floor(hover[0]/S),cy=Math.floor(hover[1]/S);
 if(held){const g=ghostPos();if(fits(held,g)){P[held]=g;const next=chips.find(c=>!P[c.id]);held=null;if(next&&Object.keys(P).length<chips.length){held=next.id;rot=0}}}
 else{for(const k in P)if(cells(k,P[k]).some(([a,b])=>a===cx&&b===cy)){held=k;rot=P[k].r;delete P[k];break}}draw()});
function rotate(){if(held){rot=1-rot;draw()}}
$('g1rot').onclick=rotate;document.addEventListener('keydown',e=>{if((e.key==='r'||e.key==='R')&&$('g1').open)rotate()});
$('g1reset').onclick=()=>{for(const k in P)delete P[k];held='CPU';rot=0;$('g1take').classList.remove('on');draw()};
held='CPU';draw();
})();

/* ================= GAME 2: wavelength router ================= */
(()=>{
if(!$('g2'))return;
const cv=$('g2c'),x=hiDPI(cv);const CH=[15,40,65,90],HW=3.2,XT=0.15;
const COL=['#8b7cff','#2bb3a3','#e0a526','#ff6f3c'],NM=['λ1','λ2','λ3','λ4'];
let off,need,h=[0,0,0,0];
const lor=d=>1/(1+(d/(HW/2))**2);
const dist=(a,b)=>{const d=Math.abs(((a-b)%100+100)%100);return Math.min(d,100-d)};
function res(){return off.map((o,i)=>{const s=h[i]+XT*((h[i-1]||0)+(h[i+1]||0));return (o+s)%100})}
function route(){const r=res();const rec=[0,1,2,3].map(()=>[0,0,0,0]);CH.forEach((c,k)=>{let p=1;for(let i=0;i<4;i++){const D=lor(dist(r[i],c));rec[i][k]+=p*D;p*=1-D}});return {r,rec}}
function solvable(){const s=off.map((o,i)=>((CH[need[i]]-o)%100+100)%100);for(let m=0;m<16;m++){const S=s.map((v,i)=>v+((m>>i)&1)*100);let g=[0,0,0,0];for(let it=0;it<200;it++)g=g.map((_,i)=>S[i]-XT*((g[i-1]||0)+(g[i+1]||0)));if(g.every(v=>v>=0&&v<=98))return true}return false}
function newChip(){do{need=[0,1,2,3].sort(()=>Math.random()-.5);off=[0,1,2,3].map(()=>Math.random()*100);
 // avoid starting already tuned
 off=off.map((o,i)=>dist(o,CH[need[i]])<8?(o+20)%100:o)}while(!solvable());h=[0,0,0,0];$('g2take').classList.remove('on');build();update()}
function build(){const sl=$('g2sl');sl.innerHTML='';const cs=$('g2cores');cs.innerHTML='';
 for(let i=0;i<4;i++){const d=document.createElement('div');d.className='slider';d.innerHTML=`<label for="g2h${i}">Heater ${i+1}</label><input type="range" id="g2h${i}" min="0" max="99" step="0.25" value="0"><span id="g2v${i}">0 mW</span>`;sl.appendChild(d);d.querySelector('input').oninput=e=>{h[i]=+e.target.value;update()};
  const c=document.createElement('div');c.className='core';c.innerHTML=`<div class="need">Core ${i+1} <span class="dot" style="background:${COL[need[i]]}"></span> ${NM[need[i]]}</div><div class="meter" id="g2m${i}"></div><div id="g2s${i}">–</div>`;cs.appendChild(c)}}
function update(){const {r,rec}=route();let clean=0,xt=0;
 for(let i=0;i<4;i++){$('g2v'+i).textContent=h[i].toFixed(0)+' mW';const sig=rec[i][need[i]];const noise=rec[i].reduce((a,v,k)=>a+(k===need[i]?0:v),0);xt+=noise;const ok=sig>.8&&noise<.1;if(ok)clean++;
  $('g2m'+i).innerHTML=rec[i].map((v,k)=>`<i style="width:${Math.min(100,v*100)}%;background:${COL[k]}"></i>`).join('');
  const s=$('g2s'+i);s.textContent=ok?'Clean ✓':`Signal ${(sig*100).toFixed(0)}% · noise ${(noise*100).toFixed(0)}%`;s.className=ok?'ok':''}
 const pw=h.reduce((a,b)=>a+b,0);const sc=Math.round(250*clean-1.2*pw-200*xt);
 $('g2clean').textContent=clean+' / 4';$('g2pow').textContent=pw.toFixed(0)+' mW';$('g2xt').textContent=xt.toFixed(2);$('g2score').textContent=sc;$('g2score').className='big '+(clean===4?'ok':'');if(clean===4)$('g2take').classList.add('on');
 drawSpec(r)}
function drawSpec(r){const W=cv._w,H=cv._h,L=30,Rm=12,T=14,B=H-30;const X=v=>L+(W-L-Rm)*v/100;x.clearRect(0,0,W,H);x.fillStyle='#0b1d33';rr(x,0,0,W,H,8);x.fill();
 x.strokeStyle='rgba(255,255,255,.15)';x.beginPath();x.moveTo(L,B);x.lineTo(W-Rm,B);x.stroke();
 x.fillStyle='#8fb7c9';x.font='11px "Public Sans",sans-serif';x.textAlign='center';x.fillText('wavelength →  (wraps around)',W/2,H-8);
 CH.forEach((c,k)=>{x.strokeStyle=COL[k];x.lineWidth=3;x.beginPath();x.moveTo(X(c),B);x.lineTo(X(c),T+6);x.stroke();x.fillStyle=COL[k];x.font='600 12px "Public Sans",sans-serif';x.fillText(NM[k],X(c),T+2)});
 r.forEach((rv,i)=>{x.strokeStyle=COL[need[i]];x.lineWidth=1.6;x.setLineDash([5,3]);x.beginPath();for(let v=0;v<=100;v+=.25){const y=B-(B-T-24)*lor(dist(v,rv));v?x.lineTo(X(v),y):x.moveTo(X(v),y)}x.stroke();x.setLineDash([]);
  x.fillStyle='#fff';x.font='11px "Public Sans",sans-serif';x.fillText('R'+(i+1),X(rv),B-(B-T-24)-6)})}
$('g2new').onclick=newChip;newChip();
})();

/* ================= GAME 3: co-optimize ================= */
(()=>{
if(!$('g3'))return;
const LAY=[['dev','Device',[['FinFET',1,1,1],['GAA nanosheet',.8,.9,1.15],['CFET',.7,.85,1.35],['FeFET',.75,1.1,1.05]]],
 ['cir','Circuit',[['Standard digital',1,1,1],['Near-threshold',.45,2.2,1],['Analog in-memory',.35,.8,.9]]],
 ['arc','Architecture',[['CPU',1,1,.8],['Systolic array',.45,.4,1.2],['In-memory',.4,.6,1]]],
 ['pkg','Package',[['2D',1,1,.7],['2.5D chiplets',.8,.75,1.1],['3D + backside power',.65,.55,1.5]]]];
const SC=[{n:'Edge camera',E:.5,L:1.8,V:3,d:'Smart camera running vision AI on a small battery.'},{n:'Datacenter',E:1.3,L:1.1,V:6,prec:1,d:'Large-model inference at full precision; latency matters most.'},{n:'Wearable',E:.6,L:8,V:2,d:'Always-on health sensor: tiny battery, tight cost, latency relaxed.'}];
let sc=0,sel={dev:0,cir:0,arc:0,pkg:0};const solved=new Set();
function model(){const d=sel.dev,c=sel.cir,a=sel.arc,p=sel.pkg;let E=4,L=4,V=3;LAY.forEach(([k,,o])=>{const m=o[sel[k]];E*=m[1];L*=m[2];V*=m[3]});const n=[];
 if(c===2&&d===3){E*=.7;n.push('FeFET with analog in-memory circuits: weights stay in non-volatile cells, no reload energy (−30% energy).')}
 if(c===2&&a!==2){E*=1.6;L*=1.3;n.push('Analog circuits without an in-memory architecture: converters and data movement dominate (+60% energy, +30% latency).')}
 if(a===2&&c===0){E*=1.3;n.push('In-memory architecture on standard digital SRAM: most of the gain is lost (+30% energy).')}
 if(p===2&&(a===1||d===2)&&c!==1){L*=1.25;E*=1.1;n.push('Hot, dense logic stacked in 3D: thermal throttling (+25% latency, +10% energy).')}
 if(c===1&&p===2){V*=.9;n.push('Near-threshold logic runs cool in 3D: cheaper cooling (−10% cost).')}
 return {E,L,V,n}}
const scn=$('g3scn');SC.forEach((s,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=s.n;b.onclick=()=>{sc=i;render()};scn.appendChild(b)});
const lays=$('g3layers');LAY.forEach(([k,lbl,o])=>{const d=document.createElement('div');d.className='opts';d.innerHTML=`<div class="gm-lbl">${lbl}</div><div class="row"></div>`;o.forEach((m,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=m[0];b.dataset.k=k;b.dataset.i=i;b.onclick=()=>{sel[k]=i;render()};d.querySelector('.row').appendChild(b)});lays.appendChild(d)});
const desc=document.createElement('p');desc.className='gm-msg';desc.style.margin='.4rem 0 .9rem';scn.parentNode.appendChild(desc);
function render(){const s=SC[sc];desc.textContent=s.d;scn.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('sel',i===sc));lays.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',sel[b.dataset.k]===+b.dataset.i));
 const r=model();const precFail=s.prec&&sel.cir===2;if(precFail)r.n.unshift('This workload needs full precision: analog compute cannot deliver it.');
 const rows=[['Energy per inference',r.E,s.E,'mJ'],['Latency',r.L,s.L,'ms'],['Cost',r.V,s.V,'a.u.']];let all=!precFail;
 $('g3bars').innerHTML=rows.map(([n,v,t,u])=>{const ok=v<=t;if(!ok)all=false;const w=Math.min(100,50*v/t);return `<div class="gbar"><div class="gt"><span>${n}</span><b class="${ok?'ok':'bad'}">${v.toFixed(2)} / ${t} ${u}</b></div><div class="track"><div class="fill" style="width:${w}%;background:${ok?'#1f9d74':'#ff8a5b'}"></div><div class="tgt" title="target"></div></div></div>`}).join('')+(s.prec?`<div class="gbar"><div class="gt"><span>Precision</span><b class="${precFail?'bad':'ok'}">${precFail?'too low':'full'}</b></div></div>`:'');
 $('g3notes').innerHTML=r.n.map(t=>`<li>${t}</li>`).join('');
 if(all)solved.add(sc);$('g3solved').innerHTML=(all?'<b class="ok">All targets met. </b>':'Lower is better; the vertical line marks each target. ')+`Workloads solved: ${solved.size} / 3 `+SC.map((q,i)=>solved.has(i)?'✓ '+q.n:'').filter(Boolean).join(' · ');
 if(solved.size>=2)$('g3take').classList.add('on')}
render();
})();

/* ================= GAME 4: managed imperfection ================= */
(()=>{
if(!$('g4'))return;
const N=8,STEPS=40,cv=$('g4c'),x=hiDPI(cv),sp=$('g4s'),y=hiDPI(sp);
let W,d,rate,X,t,acc,energy,dc,timer=null,flash=[];
const randn=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random());
function init(){W=[...Array(N)].map(()=>[...Array(N)].map(()=>.2+.8*Math.random()));rate=[...Array(N)].map(()=>.4+1.8*Math.random());d=[...Array(N)].map(()=>Array(N).fill(0));X=[...Array(16)].map(()=>[...Array(N)].map(()=>Math.random()));t=0;acc=[];energy=100;dc=false;flash=Array(N).fill(0);
 $('g4dc').textContent='Digital correction: off';$('g4dc').classList.remove('sel');$('g4dc').setAttribute('aria-pressed','false');$('g4res').textContent='';$('g4take').classList.remove('on');ui()}
function accuracy(){const f=dc?.5:1;let se=0,sy=0;for(const v of X)for(let i=0;i<N;i++){let a=0,g=0;for(let j=0;j<N;j++){a+=W[i][j]*v[j];g+=(W[i][j]+f*d[i][j])*v[j]}se+=(g-a)**2;sy+=a*a}return Math.max(0,Math.min(100,100*(1-2.2*Math.sqrt(se/sy))))}
function step(){for(let i=0;i<N;i++)for(let j=0;j<N;j++)d[i][j]+=-0.005*rate[i]+0.003*rate[i]*randn();if(dc)energy-=.4;t++;acc.push(accuracy());if(t>=STEPS||energy<=0)end();ui()}
function recal(i){if(!timer||energy<3)return;d[i]=Array(N).fill(0);energy-=3;flash[i]=6;ui()}
function end(){clearInterval(timer);timer=null;$('g4start').textContent='Play again';const avg=acc.reduce((a,b)=>a+b,0)/acc.length,mn=Math.min(...acc);const win=t>=STEPS&&avg>=90&&mn>=85&&energy>0;
 $('g4res').innerHTML=win?'<span class="ok">Inference held. Well managed.</span>':`<span class="bad">${energy<=0?'Out of energy.':mn<85?'Accuracy dipped below 85%.':'Average below 90%.'} Try again.</span>`;$('g4take').classList.add('on')}
function ui(){const W2=cv._w,H2=cv._h,cs=40,ox=60,oy=30;x.clearRect(0,0,W2,H2);x.fillStyle='#0b1d33';rr(x,0,0,W2,H2,8);x.fill();
 x.font='11px "Public Sans",sans-serif';x.fillStyle='#8fb7c9';x.textAlign='center';x.fillText('inputs ↓',ox+N*cs/2,18);x.textAlign='left';
 for(let i=0;i<N;i++){x.strokeStyle='rgba(95,208,196,.35)';x.lineWidth=1;x.beginPath();x.moveTo(ox-14,oy+i*cs+cs/2);x.lineTo(ox+N*cs+8,oy+i*cs+cs/2);x.stroke();
  for(let j=0;j<N;j++){const dev=Math.abs(d[i][j])/Math.max(W[i][j],.2);rr(x,ox+j*cs+5,oy+i*cs+5,cs-10,cs-10,5);x.fillStyle=heatCol(.15+dev*2.2);x.fill()}
  const m=d[i].reduce((a,v)=>a+Math.abs(v),0)/N;x.fillStyle=flash[i]>0?'#9ff5ea':'#cfe3ea';x.font='12px "Public Sans",sans-serif';x.fillText(`row ${i+1}`,ox+N*cs+16,oy+i*cs+cs/2-2);x.fillStyle=m>.05?'#ff8a5b':'#8fb7c9';x.fillText(`drift ${(m*100).toFixed(0)}%`,ox+N*cs+16,oy+i*cs+cs/2+13);
  rr(x,ox+N*cs+90,oy+i*cs+8,62,cs-16,6);x.fillStyle=timer?'rgba(255,255,255,.12)':'rgba(255,255,255,.05)';x.fill();x.fillStyle=timer?'#fff':'#6b7f93';x.fillText('↻ recal',ox+N*cs+98,oy+i*cs+cs/2+4);if(flash[i]>0)flash[i]--}
 x.fillStyle='#8fb7c9';x.fillText('color = conductance drift (teal good, orange bad)',ox,oy+N*cs+22);
 const a=acc.length?acc[acc.length-1]:null;$('g4acc').textContent=a===null?'–':a.toFixed(1)+'%';$('g4acc').className='big '+(a===null?'':a>=90?'ok':a>=85?'':'bad');$('g4t').textContent=t+' / '+STEPS;
 if(acc.length){const avg=acc.reduce((p,q)=>p+q,0)/acc.length;$('g4avg').textContent=avg.toFixed(1)+'%';$('g4min').textContent=Math.min(...acc).toFixed(1)+'%'}else{$('g4avg').textContent='–';$('g4min').textContent='–'}
 $('g4e').textContent=Math.max(0,energy).toFixed(1);$('g4e').className=energy<20?'bad':'';$('g4all').disabled=!timer||energy<15;
 // sparkline
 const SW=sp._w,SH=sp._h,lo=60,Y=v=>SH-8-(SH-16)*(Math.max(v,lo)-lo)/(100-lo),Xs=i=>30+(SW-40)*i/(STEPS-1);y.clearRect(0,0,SW,SH);y.fillStyle=cssv('--paper')||'#f5f7f8';rr(y,0,0,SW,SH,8);y.fill();
 [[90,'#1f9d74'],[85,'#d9583a']].forEach(([v,c])=>{y.strokeStyle=c;y.setLineDash([4,4]);y.lineWidth=1;y.beginPath();y.moveTo(30,Y(v));y.lineTo(SW-10,Y(v));y.stroke();y.setLineDash([]);y.fillStyle=c;y.font='10px "Public Sans",sans-serif';y.fillText(v+'%',4,Y(v)+3)});
 if(acc.length){y.strokeStyle=cssv('--core')||'#173a5e';y.lineWidth=2;y.beginPath();acc.forEach((v,i)=>i?y.lineTo(Xs(i),Y(v)):y.moveTo(Xs(i),Y(v)));y.stroke()}}
cv.addEventListener('click',e=>{const [px,py]=evXY(cv,e);const i=Math.floor((py-30)/40);if(i>=0&&i<N&&px>40)recal(i)});
$('g4start').onclick=()=>{if(timer)return;init();acc.push(accuracy());timer=setInterval(step,500);$('g4start').textContent='Running…';ui()};
$('g4dc').onclick=()=>{dc=!dc;const b=$('g4dc');b.textContent='Digital correction: '+(dc?'on':'off');b.classList.toggle('sel',dc);b.setAttribute('aria-pressed',dc);ui()};
$('g4all').onclick=()=>{if(!timer||energy<15)return;d=d.map(()=>Array(N).fill(0));energy-=15;flash=Array(N).fill(6);ui()};
init();
})();
