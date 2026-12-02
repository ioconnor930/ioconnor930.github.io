"use strict";
/* Arcade alternatives on the Research page: one shared stage moves into whichever arcade panel is open. */
(()=>{
const SLOTS=document.querySelectorAll('details.arcade');if(!SLOTS.length)return;
const stage=document.createElement('div');stage.className='arc-stage';
stage.innerHTML='<canvas class="arc-cv" width="720" height="460" tabindex="0" aria-label="Arcade game screen"></canvas><p class="arc-keys"></p><div class="arc-pad"><button data-k="ArrowLeft" aria-label="Left">◀</button><button data-k="ArrowUp" aria-label="Up">▲</button><button data-k="ArrowDown" aria-label="Down">▼</button><button data-k="ArrowRight" aria-label="Right">▶</button><button data-k="Space" class="fire">Fire</button></div><div class="take"><strong>What this shows</strong><span class="arc-taketxt"></span></div>';
const q=s=>stage.querySelector(s);
const W=720,H=460,cv=q('.arc-cv'),DPR=Math.min(window.devicePixelRatio||1,2);
cv.width=W*DPR;cv.height=H*DPR;const x=cv.getContext('2d');x.scale(DPR,DPR);
const C={bg:'#0b1d33',bg2:'#123050',teal:'#5fd0c4',bright:'#9ff5ea',warm:'#ff8a5b',hot:'#d9583a',amber:'#ffc857',text:'#cfe3ea',mute:'#8fb7c9'};
const LANE=['#8b7cff','#2bb3a3','#e0a526','#ff6f3c'];
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rr(X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function mixc(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(t,0,1)))})`}
function txt(s,X,Y,size=14,col=C.text,al='left',w=500){x.font=`${w} ${size}px "Public Sans",sans-serif`;x.fillStyle=col;x.textAlign=al;x.fillText(s,X,Y)}
function grid(){x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.strokeStyle='rgba(95,208,196,.06)';x.lineWidth=1;for(let i=0;i<W;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(let j=0;j<H;j+=40){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}}
function hud(items){x.fillStyle='rgba(11,29,51,.85)';x.fillRect(0,0,W,30);let X=14;for(const [k,v,col] of items){txt(k,X,20,12,C.mute);const kw=x.measureText(k).width;txt(String(v),X+kw+6,20,14,col||'#fff',"left",600);X+=kw+6+x.measureText(String(v)).width+26}}
function lives(n){for(let i=0;i<3;i++){x.strokeStyle=i<n?C.bright:'rgba(255,255,255,.2)';x.lineWidth=2;x.beginPath();x.moveTo(W-20-i*22,22);x.lineTo(W-28-i*22,8);x.lineTo(W-36-i*22,22);x.closePath();x.stroke()}}

/* ---------- input ---------- */
const K={},P={};let active=null;
const GAMEKEYS=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'];
addEventListener('keydown',e=>{if(!GAMEKEYS.includes(e.code))return;if(document.activeElement!==cv||!active)return;e.preventDefault();if(!K[e.code])P[e.code]=true;K[e.code]=true;if(e.code==='Space'&&active&&active.st!=='play')start()});
addEventListener('keyup',e=>{K[e.code]=false});
stage.querySelectorAll('.arc-pad button').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();if(!K[k])P[k]=true;K[k]=true;if(k==='Space'&&active&&active.st!=='play')start()};const off=()=>K[k]=false;b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)});
cv.addEventListener('pointerdown',e=>{cv.focus();if(!active)return;if(active.st!=='play'){start();return}if(active.pointer)active.pointer(e,'down')});
cv.addEventListener('pointermove',e=>{if(active&&active.pointer)active.pointer(e,'move')});
const cvX=e=>{const r=cv.getBoundingClientRect();return (e.clientX-r.left)*W/r.width};
const pressed=k=>{const v=P[k];P[k]=false;return v};

/* ---------- framework ---------- */
function start(){const g=active;if(g.st==='paused'){g.st='play';return}g.reset();g.st='play';q('.take').classList.remove('on');cv.focus()}
function finish(win,msg){const g=active;g.st=win?'win':'over';g.msg=msg;q('.arc-taketxt').textContent=g.take;q('.take').classList.add('on')}
function overlay(g){x.fillStyle='rgba(11,29,51,.78)';x.fillRect(0,0,W,H);
 if(g.st==='ready'){txt(g.name,W/2,H/2-40,30,'#fff','center',600);txt(g.tag,W/2,H/2-8,15,C.bright,'center');txt('Press Space or tap to start',W/2,H/2+40,14,C.mute,'center')}
 else if(g.st==='paused'){txt('Paused',W/2,H/2,26,'#fff','center',600);txt('Press Space or tap to resume',W/2,H/2+32,14,C.mute,'center')}
 else{txt(g.st==='win'?'Well done':'Game over',W/2,H/2-36,30,g.st==='win'?C.bright:C.warm,'center',600);txt(g.msg||'',W/2,H/2,15,'#fff','center');txt('Press Space or tap to play again',W/2,H/2+40,14,C.mute,'center')}}
let last=performance.now(),running=false;
function loop(t){if(!active){running=false;return}const dt=Math.min(.05,(t-last)/1000);last=t;const g=active;if(g.st==='play')g.update(dt);g.draw();if(g.st!=='play')overlay(g);requestAnimationFrame(loop)}

/* =============== 1. DRIFT INVADERS =============== */
const G1={name:'Drift Invaders',tag:'Recalibrate drifting memory cells before accuracy falls below 85%',
 title:'Drift Invaders',lede:'An analog in-memory array is marching down the screen: as its cells drift, the whole array sinks toward the 85% accuracy line. Fire recalibration pulses at the drifting (orange) cells; pulses pass through healthy cells. Each shot costs energy, and a pulse that hits nothing is wasted.',
 keys:'<kbd>←</kbd> <kbd>→</kbd> move · <kbd>Space</kbd> fire · survive 60 seconds',
 take:'Drift is not a bug you eliminate but a cost you manage: recalibrate the worst cells first, leave the healthy ones alone, and keep energy in reserve. That is the logic of real analog in-memory computing.',
 reset(){this.cells=[];for(let r=0;r<4;r++)for(let c=0;c<9;c++)this.cells.push({r,c,d:rnd(0,.15),k:rnd(.5,2),fl:0});this.fx=0;this.dir=1;this.px=W/2;this.e=100;this.cd=0;this.bs=[];this.nb=[];this.lv=3;this.inv=0;this.t=0;this.score=0;this.pops=[]},
 geom(){const md=this.cells.reduce((a,c)=>a+c.d,0)/this.cells.length;return {md,fy:60+250*md,ox:W/2-4*56+this.fx}},
 update(dt){this.t+=dt;const rate=.008+.0002*this.t;
  this.cells.forEach(c=>{c.d=Math.min(1,c.d+dt*rate*c.k*rnd(.3,1.7));c.fl=Math.max(0,c.fl-dt)});
  this.fx+=this.dir*dt*(30+this.t*.6);if(Math.abs(this.fx)>110){this.dir*=-1;this.fx=clamp(this.fx,-110,110)}
  if(K.ArrowLeft)this.px-=300*dt;if(K.ArrowRight)this.px+=300*dt;this.px=clamp(this.px,24,W-24);
  this.e=Math.min(100,this.e+9*dt);this.cd-=dt;this.inv-=dt;
  if(K.Space&&this.cd<=0&&this.bs.length<3&&this.e>=4){this.bs.push({x:this.px,y:H-52});this.e-=4;this.cd=.22}
  const {md,fy,ox}=this.geom();
  for(const b of this.bs){b.y-=700*dt;if(b.y<30){this.score=Math.max(0,this.score-10);this.pops.push({x:b.x,y:48,s:'wasted',t:1,col:C.warm});b.dead=1;continue}for(const c of this.cells){const cx=ox+c.c*56,cy=fy+c.r*40;if(c.d>.3&&Math.abs(b.x-cx)<17&&Math.abs(b.y-cy)<17){const pts=Math.round(100*c.d);this.score+=pts;this.pops.push({x:cx,y:cy,s:'+'+pts,t:1,col:C.bright});c.d=0;c.fl=.4;b.dead=1;break}}}
  this.bs=this.bs.filter(b=>!b.dead);
  this.cells.forEach(c=>{if(c.d>.55&&Math.random()<dt*c.d*.06){this.nb.push({x:ox+c.c*56,y:fy+c.r*40+16})}});
  this.nb.forEach(n=>n.y+=170*dt);this.nb=this.nb.filter(n=>{if(n.y>H)return false;if(Math.abs(n.x-this.px)<18&&Math.abs(n.y-(H-36))<12){if(this.inv<=0){this.lv--;this.inv=1.5}return false}return true});
  this.pops.forEach(p=>{p.t-=dt;p.y-=30*dt});this.pops=this.pops.filter(p=>p.t>0);
  if(this.lv<=0)finish(false,'Noise hit the read-out circuit too often. Score '+this.score);
  else if(fy+3*40+16>H-92)finish(false,'Accuracy fell below 85%. Score '+this.score);
  else if(this.t>=60)finish(true,'Accuracy held for 60 s. Score '+this.score)},
 draw(){grid();if(!this.cells)this.reset();const {md,fy,ox}=this.geom();
  x.setLineDash([6,6]);x.strokeStyle=C.warm;x.lineWidth=1.5;x.beginPath();x.moveTo(0,H-92);x.lineTo(W,H-92);x.stroke();x.setLineDash([]);txt('85% accuracy',W-12,H-98,11,C.warm,'right');
  x.strokeStyle='rgba(95,208,196,.25)';x.lineWidth=1;for(let r=0;r<4;r++){x.beginPath();x.moveTo(ox-28,fy+r*40);x.lineTo(ox+8*56+28,fy+r*40);x.stroke()}for(let c=0;c<9;c++){x.beginPath();x.moveTo(ox+c*56,fy-22);x.lineTo(ox+c*56,fy+3*40+22);x.stroke()}
  this.cells.forEach(c=>{const cx=ox+c.c*56,cy=fy+c.r*40;rr(cx-14,cy-14,28,28,6);x.fillStyle=c.fl>0?'#fff':mixc('#2bb3a3','#ff6f3c',c.d*1.3);x.fill();if(c.d>.3){x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.stroke()}});
  x.fillStyle=C.warm;this.nb.forEach(n=>{x.fillRect(n.x-2,n.y-6,4,12)});
  x.fillStyle=C.bright;x.shadowColor=C.bright;x.shadowBlur=10;this.bs.forEach(b=>x.fillRect(b.x-2,b.y-10,4,20));x.shadowBlur=0;
  if(this.inv<=0||Math.floor(this.inv*10)%2){x.fillStyle=C.teal;x.beginPath();x.moveTo(this.px-20,H-28);x.lineTo(this.px+20,H-28);x.lineTo(this.px+12,H-40);x.lineTo(this.px+3,H-40);x.lineTo(this.px,H-50);x.lineTo(this.px-3,H-40);x.lineTo(this.px-12,H-40);x.closePath();x.fill()}
  this.pops.forEach(p=>txt(p.s,p.x,p.y,13,p.col,'center',600));
  const acc=100-22.7*md;hud([['Accuracy',acc.toFixed(1)+'%',acc<88?C.warm:C.bright],['Energy',Math.round(this.e),this.e<20?C.warm:null],['Time',Math.max(0,60-this.t).toFixed(0)+' s'],['Score',this.score]]);lives(this.lv)}};

/* =============== 2. HOTSPOT =============== */
const G2={name:'Hotspot',tag:'Break up hotspots before the die overheats',
 title:'Hotspot',lede:'Fly a heat-spreader over a chip die. Hotspots keep growing; break them up before the die passes 95 °C. Big hotspots split into smaller ones. Clear three stacked layers: each layer up the 3D stack heats faster.',
 keys:'<kbd>←</kbd> <kbd>→</kbd> rotate · <kbd>↑</kbd> thrust · <kbd>Space</kbd> fire',
 take:'In 3D stacks, heat multiplies: each layer added sits farther from the heat sink, so hotspots grow faster and cooling costs more. Thermal management has to be designed in from the start, not added at the end.',
 reset(){this.layer=1;this.lv=3;this.score=0;this.newLayer()},
 newLayer(){this.s={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0};this.bul=[];this.inv=2;this.cd=0;this.spawn=0;this.spawned=0;this.hs=[];for(let i=0;i<3+this.layer;i++){let px,py;do{px=rnd(0,W);py=rnd(30,H)}while(Math.hypot(px-W/2,py-H/2)<150);this.hs.push({x:px,y:py,vx:rnd(-30,30),vy:rnd(-30,30),r:rnd(24,32)})}this.banner=2},
 temp(){return 40+this.hs.reduce((a,h)=>a+h.r*h.r,0)/260},
 update(dt){const s=this.s,g=.7*(1+.25*(this.layer-1));
  if(K.ArrowLeft)s.a-=3.6*dt;if(K.ArrowRight)s.a+=3.6*dt;if(K.ArrowUp){s.vx+=Math.cos(s.a)*240*dt;s.vy+=Math.sin(s.a)*240*dt}
  s.vx*=Math.pow(.6,dt);s.vy*=Math.pow(.6,dt);s.x=(s.x+s.vx*dt+W)%W;s.y=(s.y+s.vy*dt+H)%H;
  this.cd-=dt;this.inv-=dt;this.banner-=dt;if(K.Space&&this.cd<=0){this.bul.push({x:s.x+Math.cos(s.a)*14,y:s.y+Math.sin(s.a)*14,vx:Math.cos(s.a)*420+s.vx,vy:Math.sin(s.a)*420+s.vy,t:.9});this.cd=.2}
  this.bul.forEach(b=>{b.x=(b.x+b.vx*dt+W)%W;b.y=(b.y+b.vy*dt+H)%H;b.t-=dt});
  this.hs.forEach(h=>{h.x=(h.x+h.vx*dt+W)%W;h.y=(h.y+h.vy*dt+H)%H;h.r=Math.min(70,h.r+g*dt*(h.r>12?1.6:.8))});
  this.spawn+=dt;if(this.spawn>7-this.layer&&this.spawned<2+this.layer){this.spawn=0;this.spawned++;this.hs.push({x:rnd(0,W),y:rnd(40,H),vx:rnd(-30,30),vy:rnd(-30,30),r:8})}
  for(const b of this.bul){for(const h of this.hs){if(b.t>0&&Math.hypot(b.x-h.x,b.y-h.y)<h.r){b.t=0;this.score+=Math.round(60-h.r/2);if(h.r>20){for(let k=0;k<2;k++)this.hs.push({x:h.x,y:h.y,vx:rnd(-70,70),vy:rnd(-70,70),r:h.r*.5})}h.dead=1;break}}}
  this.hs=this.hs.filter(h=>!h.dead);this.bul=this.bul.filter(b=>b.t>0);
  if(this.inv<=0)for(const h of this.hs)if(Math.hypot(s.x-h.x,s.y-h.y)<h.r+9){this.lv--;this.inv=2;s.vx=s.vy=0;break}
  if(this.lv<=0)return finish(false,'Heat-spreader burned out on layer '+this.layer+'. Score '+this.score);
  if(this.temp()>95)return finish(false,'Thermal runaway on layer '+this.layer+'. Score '+this.score);
  if(!this.hs.length){this.score+=200*this.layer;if(this.layer===3)return finish(true,'All three layers cooled. Score '+this.score);this.layer++;this.newLayer()}},
 draw(){grid();if(!this.s)this.reset();
  for(let l=0;l<3;l++){x.strokeStyle=l<this.layer?'rgba(95,208,196,.35)':'rgba(95,208,196,.12)';x.lineWidth=2;rr(W-118+l*0,H-26-l*14,100,10,3);x.stroke()}txt('stack',W-128,H-12,10,C.mute,'right');
  this.hs.forEach(h=>{const gr=x.createRadialGradient(h.x,h.y,0,h.x,h.y,h.r);gr.addColorStop(0,'rgba(255,200,87,.95)');gr.addColorStop(.5,'rgba(255,138,91,.7)');gr.addColorStop(1,'rgba(217,88,58,0)');x.fillStyle=gr;x.beginPath();x.arc(h.x,h.y,h.r,0,7);x.fill()});
  x.fillStyle=C.bright;this.bul.forEach(b=>{x.beginPath();x.arc(b.x,b.y,2.5,0,7);x.fill()});
  const s=this.s;if(this.inv<=0||Math.floor(this.inv*10)%2){x.save();x.translate(s.x,s.y);x.rotate(s.a);x.strokeStyle=C.bright;x.lineWidth=2;x.beginPath();x.moveTo(14,0);x.lineTo(-10,-9);x.lineTo(-5,0);x.lineTo(-10,9);x.closePath();x.stroke();for(let i=-6;i<=6;i+=4){x.beginPath();x.moveTo(-4,i*.6);x.lineTo(4,i*.4);x.stroke()}if(K.ArrowUp&&this.st==='play'){x.strokeStyle=C.warm;x.beginPath();x.moveTo(-7,-4);x.lineTo(-16-rnd(0,5),0);x.lineTo(-7,4);x.stroke()}x.restore()}
  if(this.banner>0)txt('Layer '+this.layer+' of 3',W/2,70,20,C.bright,'center',600);
  const T=this.temp();hud([['Die',T.toFixed(0)+' °C',T>85?C.warm:C.bright],['Limit','95 °C'],['Layer',this.layer+' / 3'],['Score',this.score]]);lives(this.lv);
  x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,30,W,4);x.fillStyle=T>85?C.warm:C.teal;x.fillRect(0,30,W*clamp((T-40)/55,0,1),4)}};

/* =============== 3. PACKET DEFENDER =============== */
const LY=[120,200,280,360];
const G3={name:'Packet Defender',tag:'Protect data packets from crosstalk on a wavelength bus',
 title:'Packet Defender',lede:'Data packets travel along four wavelength lanes toward the receiver. Crosstalk gremlins swoop in and drag packets off their lane. Hop between lanes and fire along your lane to free them. Deliver at least 85% of the packets in 75 seconds.',
 keys:'<kbd>↑</kbd> <kbd>↓</kbd> change lane · <kbd>←</kbd> <kbd>→</kbd> move · <kbd>Space</kbd> fire',
 take:'On a wavelength-multiplexed link, crosstalk steals energy from neighboring channels and corrupts bits. Keeping every lane clean takes continuous effort, which is part of the real energy cost of photonic interconnect.',
 reset(){this.sx=200;this.lane=1;this.face=1;this.bul=[];this.pk=[];this.en=[];this.t=0;this.del=0;this.lost=0;this.lv=3;this.inv=0;this.cd=0;this.sp=0;this.se=1.5;this.ly=LY[1];this.pops=[]},
 update(dt){this.t+=dt;
  if(pressed('ArrowUp'))this.lane=Math.max(0,this.lane-1);if(pressed('ArrowDown'))this.lane=Math.min(3,this.lane+1);
  this.ly+=(LY[this.lane]-this.ly)*Math.min(1,dt*18);
  if(K.ArrowLeft){this.sx-=280*dt;this.face=-1}if(K.ArrowRight){this.sx+=280*dt;this.face=1}this.sx=clamp(this.sx,20,W-90);
  this.cd-=dt;this.inv-=dt;if(K.Space&&this.cd<=0){this.bul.push({x:this.sx+this.face*16,y:LY[this.lane],v:this.face*560});this.cd=.22}
  this.bul.forEach(b=>b.x+=b.v*dt);this.bul=this.bul.filter(b=>b.x>-10&&b.x<W+10&&!b.dead);
  this.sp-=dt;if(this.sp<=0){this.sp=rnd(.7,1.2);this.pk.push({x:-12,lane:Math.floor(rnd(0,4)),y:0,carry:null})}
  this.se-=dt;if(this.se<=0){this.se=Math.max(.75,2.2-this.t*.03);this.en.push({x:rnd(120,W-160),y:Math.random()<.5?40:H+10,tgt:null,hold:null,ph:rnd(0,6)})}
  this.pk.forEach(p=>{if(!p.carry){p.x+=62*dt;p.y=LY[p.lane]}});
  this.en.forEach(e=>{e.ph+=dt*6;if(e.hold){e.y-=45*dt;e.hold.x=e.x;e.hold.y=e.y+14;if(e.y<20){e.hold.gone=1;e.dead=1;this.lost++;this.pops.push({x:e.x,y:44,s:'lost',t:1,col:C.warm})}return}
   if(!e.tgt||e.tgt.carry||e.tgt.gone||e.tgt.done){let best=null,bd=1e9;this.pk.forEach(p=>{if(!p.carry&&!p.gone&&!p.done&&p.x>60){const d=Math.hypot(p.x+40-e.x,p.y-e.y);if(d<bd){bd=d;best=p}}});e.tgt=best}
   const tx=e.tgt?e.tgt.x+30:W/2,ty=e.tgt?e.tgt.y:H/2,d=Math.hypot(tx-e.x,ty-e.y)||1,sp=85+this.t*.8;e.x+=(tx-e.x)/d*sp*dt;e.y+=(ty-e.y)/d*sp*dt;
   if(e.tgt&&Math.hypot(e.tgt.x-e.x,e.tgt.y-e.y)<14){e.hold=e.tgt;e.tgt.carry=e}});
  for(const b of this.bul)for(const e of this.en){if(!e.dead&&Math.abs(b.y-e.y)<18&&Math.abs(b.x-e.x)<16){e.dead=1;b.dead=1;this.pops.push({x:e.x,y:e.y,s:'+25',t:.8,col:C.bright});if(e.hold){e.hold.carry=null;e.hold.lane=LY.reduce((bi,v,i)=>Math.abs(v-e.hold.y)<Math.abs(LY[bi]-e.hold.y)?i:bi,0)}break}}
  if(this.inv<=0)for(const e of this.en)if(!e.dead&&Math.abs(e.x-this.sx)<20&&Math.abs(e.y-this.ly)<16){this.lv--;this.inv=1.6;e.dead=1;if(e.hold)e.hold.carry=null;break}
  this.pk.forEach(p=>{if(!p.carry&&p.x>W-70&&!p.done){p.done=1;this.del++}});
  this.pk=this.pk.filter(p=>!p.done&&!p.gone);this.en=this.en.filter(e=>!e.dead);
  this.pops.forEach(p=>{p.t-=dt;p.y-=25*dt});this.pops=this.pops.filter(p=>p.t>0);
  const tot=this.del+this.lost,rate=tot?this.del/tot:1;
  if(this.lv<=0)return finish(false,'Your repeater was knocked out. Delivered '+this.del+' of '+tot);
  if(this.t>=75)return finish(rate>=.85,(rate>=.85?'Link held: ':'Too many packets lost: ')+Math.round(rate*100)+'% delivered ('+this.del+' of '+tot+')')},
 draw(){grid();if(!this.pk)this.reset();
  LY.forEach((y,i)=>{x.strokeStyle=LANE[i];x.globalAlpha=.55;x.lineWidth=3;x.beginPath();x.moveTo(0,y);x.lineTo(W-70,y);x.stroke();x.globalAlpha=1;txt('λ'+(i+1),6,y-8,11,LANE[i],'left',600)});
  rr(W-66,90,56,300,8);x.fillStyle='rgba(95,208,196,.12)';x.fill();x.strokeStyle=C.teal;x.lineWidth=1.5;x.stroke();txt('RX',W-38,246,14,C.bright,'center',600);
  this.pk.forEach(p=>{rr(p.x-8,p.y-6,16,12,3);x.fillStyle=LANE[p.lane];x.fill();if(p.carry){x.strokeStyle=C.warm;x.lineWidth=2;x.stroke()}});
  this.en.forEach(e=>{x.save();x.translate(e.x,e.y);x.strokeStyle=C.warm;x.lineWidth=2;x.beginPath();for(let i=0;i<=8;i++){const a=i/8*Math.PI*2,r=i%2?7:13+Math.sin(e.ph+i)*2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke();x.restore()});
  x.fillStyle=C.bright;this.bul.forEach(b=>x.fillRect(b.x-7,b.y-1.5,14,3));
  if(this.inv<=0||Math.floor(this.inv*10)%2){x.save();x.translate(this.sx,this.ly);x.scale(this.face,1);x.fillStyle=C.teal;x.beginPath();x.moveTo(18,0);x.lineTo(-12,-9);x.lineTo(-7,0);x.lineTo(-12,9);x.closePath();x.fill();x.restore()}
  this.pops.forEach(p=>txt(p.s,p.x,p.y,13,p.col,'center',600));
  const tot=this.del+this.lost;hud([['Delivered',this.del],['Lost',this.lost,this.lost?C.warm:null],['Rate',tot?Math.round(100*this.del/tot)+'%':'–'],['Time',Math.max(0,75-this.t).toFixed(0)+' s']]);lives(this.lv)}};

/* =============== 4. MEMORY WALL =============== */
const ROWS=[['DRAM',2,'#6a5bc4'],['DRAM',2,'#6a5bc4'],['L3',1,'#3d7fb8'],['L3',1,'#3d7fb8'],['L2',1,'#2bb3a3'],['L1',1,'#5fd0c4']];
const PU={NM:['Near-memory','wider compute paddle',C.teal],IMC:['In-memory','requests pass through the wall',C.amber],'3D':['3D stack','two extra requests',C.bright]};
const G4={name:'Memory Wall',tag:'Break through the memory wall',
 title:'Memory Wall',lede:'Each ball is a data request; the wall is the memory hierarchy, with stubborn DRAM at the top. Catch the falling capsules: near-memory, in-memory and 3D stacking all bring compute closer to data. Clear the wall as fast as you can.',
 keys:'<kbd>←</kbd> <kbd>→</kbd> or mouse to move · <kbd>Space</kbd> launch',
 take:'The memory wall is a distance problem: moving data costs far more time and energy than computing on it. Every power-up here moves compute closer to the data, which is the real-world way through a wall you cannot simply hit harder.',
 reset(){this.br=[];ROWS.forEach(([n,hp,col],r)=>{for(let c=0;c<12;c++)this.br.push({x:24+c*56,y:56+r*24,w:52,h:20,hp,n,col})});this.px=W/2;this.pw=90;this.lv=3;this.t=0;this.pu=[];this.fx={};this.served=0;this.newBall()},
 newBall(){this.balls=[{x:this.px,y:H-46,vx:0,vy:0,stuck:true}]},
 pointer(e){if(this.st==='play')this.px=clamp(cvX(e),this.pw/2,W-this.pw/2)},
 update(dt){this.t+=dt;for(const k in this.fx){this.fx[k]-=dt;if(this.fx[k]<=0)delete this.fx[k]}
  this.pw=this.fx.NM?150:90;if(K.ArrowLeft)this.px-=420*dt;if(K.ArrowRight)this.px+=420*dt;this.px=clamp(this.px,this.pw/2,W-this.pw/2);
  if(pressed('Space'))this.balls.forEach(b=>{if(b.stuck){b.stuck=false;b.vx=rnd(-120,120);b.vy=-330}});
  const sp=330+this.t*1.5;
  for(const b of this.balls){if(b.stuck){b.x=this.px;b.y=H-46;continue}
   b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<8){b.x=8;b.vx=Math.abs(b.vx)}if(b.x>W-8){b.x=W-8;b.vx=-Math.abs(b.vx)}if(b.y<38){b.y=38;b.vy=Math.abs(b.vy)}
   if(b.vy>0&&b.y>H-44&&b.y<H-28&&Math.abs(b.x-this.px)<this.pw/2+6){const o=(b.x-this.px)/(this.pw/2);const a=o*1.05;b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp}
   for(const r of this.br){if(r.hp<=0)continue;if(b.x>r.x-6&&b.x<r.x+r.w+6&&b.y>r.y-6&&b.y<r.y+r.h+6){r.hp--;this.served++;if(r.hp<=0&&Math.random()<.2){const ks=Object.keys(PU);this.pu.push({k:ks[Math.floor(Math.random()*3)],x:r.x+r.w/2,y:r.y})}
     if(!this.fx.IMC){const ox=Math.min(Math.abs(b.x-r.x),Math.abs(b.x-r.x-r.w)),oy=Math.min(Math.abs(b.y-r.y),Math.abs(b.y-r.y-r.h));if(ox<oy)b.vx*=-1;else b.vy*=-1}break}}
   if(b.y>H+10)b.dead=1}
  this.balls=this.balls.filter(b=>!b.dead);
  this.pu.forEach(p=>{p.y+=130*dt;if(p.y>H-44&&p.y<H-26&&Math.abs(p.x-this.px)<this.pw/2+10){p.got=1;this.fx[p.k]=10;if(p.k==='3D'){const s=this.balls.find(b=>!b.stuck)||this.balls[0];if(s)for(let i=0;i<2;i++)this.balls.push({x:s.x,y:s.y,vx:rnd(-200,200),vy:-sp*.8,stuck:false})}this.flash=[PU[p.k][0]+': '+PU[p.k][1],1.6]}});
  this.pu=this.pu.filter(p=>!p.got&&p.y<H+10);if(this.flash)this.flash[1]-=dt;
  if(!this.balls.length){this.lv--;if(this.lv<=0)return finish(false,'Requests stalled. '+this.br.filter(r=>r.hp<=0).length+' of 72 blocks cleared');this.newBall()}
  if(this.br.every(r=>r.hp<=0))finish(true,'Wall cleared in '+this.t.toFixed(1)+' s')},
 draw(){grid();if(!this.br)this.reset();
  this.br.forEach(r=>{if(r.hp<=0)return;rr(r.x,r.y,r.w,r.h,4);x.fillStyle=r.col;x.globalAlpha=r.hp>1?1:.75;x.fill();x.globalAlpha=1;if(r.hp>1){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;x.stroke()}txt(r.n,r.x+r.w/2,r.y+14,10,'rgba(255,255,255,.85)','center',600)});
  this.pu.forEach(p=>{rr(p.x-22,p.y-9,44,18,9);x.fillStyle=PU[p.k][2];x.fill();txt(p.k,p.x,p.y+4,11,C.bg,'center',600)});
  x.fillStyle=this.fx.NM?C.bright:C.teal;rr(this.px-this.pw/2,H-36,this.pw,10,5);x.fill();txt('COMPUTE',this.px,H-14,10,C.mute,'center',600);
  this.balls.forEach(b=>{x.fillStyle=this.fx.IMC?C.amber:'#fff';x.shadowColor=x.fillStyle;x.shadowBlur=8;x.beginPath();x.arc(b.x,b.y,6,0,7);x.fill();x.shadowBlur=0});
  if(this.flash&&this.flash[1]>0)txt(this.flash[0],W/2,H/2+40,16,C.bright,'center',600);
  if(this.balls.some(b=>b.stuck)&&this.st==='play')txt('Space or tap Fire to launch',W/2,H/2+70,13,C.mute,'center');
  const act=Object.keys(this.fx).map(k=>PU[k][0]).join(', ')||'none';
  hud([['Time',this.t.toFixed(1)+' s'],['Blocks',this.br.filter(r=>r.hp<=0).length+' / 72'],['Boost',act,act==='none'?C.mute:C.bright]]);lives(this.lv)}};

/* ---------- tabs ---------- */
const GAMES=[G1,G2,G3,G4];GAMES.forEach(g=>g.st='ready');
function select(i){if(active&&active.st==='play')active.st='paused';active=GAMES[i];
 q('.arc-keys').innerHTML=active.keys;q('.take').classList.toggle('on',active.st==='win'||active.st==='over');q('.arc-taketxt').textContent=active.take;for(const k in K)K[k]=false;
 if(!running){running=true;last=performance.now();requestAnimationFrame(loop)}}
SLOTS.forEach(d=>d.addEventListener('toggle',()=>{const i=+d.dataset.arcade;
 if(d.open){SLOTS.forEach(o=>{if(o!==d&&o.open)o.open=false});d.querySelector('.arc-slot').appendChild(stage);select(i)}
 else if(active===GAMES[i]){if(active.st==='play')active.st='paused';active=null;for(const k in K)K[k]=false}}));
cv.addEventListener('blur',()=>{for(const k in K)K[k]=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&active.st==='play')active.st='paused'});
})();
