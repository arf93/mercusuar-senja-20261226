// MERCUSUAR SENJA — the lighthouse moves every time a lantern lights,
// and the map only exists where you have walked.
import { WORLD, DISTRICTS, LANDMARKS, ERRANDS, ROUTES, BECAKS, HEADLANDS, seededTrees } from './world.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W=1280,H=720; cv.width=W; cv.height=H;
const trees = seededTrees();
const state = {
  px:520, py:1980, vx:0, vy:0, face:1, mode:'foot', // foot | becak | boat
  errand:0, carrying:false, lanterns:new Set(), explored:[], atlas:false,
  lighthouse:0, t:0, msg:'Walk the coast. The atlas only exists where you have walked.',
  won:false, boatRoute:null, boatT:0, target:null, becakNear:null,
};
const keys={}; addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
  if(e.key.toLowerCase()==='m') state.atlas=!state.atlas;
  if(e.key.toLowerCase()==='e') interact();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('click',e=>{ const c=cam(); state.target={x:e.clientX+c.x,y:e.clientY+c.y}; });

function cam(){ return { x:Math.max(0,Math.min(WORLD.w-W,state.px-W/2)), y:Math.max(0,Math.min(WORLD.h-H,state.py-H/2)) }; }
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function objective(){ const e=ERRANDS[state.errand]; if(!e) return LANDMARKS[24];
  return LANDMARKS[state.carrying?e.to:e.from]; }
function interact(){
  if(state.mode==='becak'){ state.mode='foot'; state.msg='You step down from the becak.'; return; }
  const e=ERRANDS[state.errand];
  if(e){ const lm=objective();
    if(Math.hypot(state.px-lm.x,state.py-lm.y)<90){
      if(!state.carrying){ state.carrying=true; state.msg='Picked up '+e.item+'. Follow the glowing route.'; }
      else { state.carrying=false; const d=lm.district; state.lanterns.add(d);
        state.lighthouse=Math.min(HEADLANDS.length-1,state.lanterns.size);
        state.msg='Lantern of '+DISTRICTS[d].name+' lit ('+state.lanterns.size+'/9). The lighthouse has moved!';
        state.errand++;
        if(state.lanterns.size>=9){ state.won=true; state.msg='All 9 lanterns lit. Dawn breaks over Tanjung Mercusuar. You win!'; }
      } return; } }
  for(const b of BECAKS) if(Math.hypot(state.px-b.x,state.py-b.y)<80){ state.mode='becak'; state.msg='Riding a becak: fast on land. Press E to step down.'; return; }
  for(let i=0;i<ROUTES.length;i++){ const a=LANDMARKS[ROUTES[i][0]];
    if(Math.hypot(state.px-a.x,state.py-a.y)<90){ state.mode='boat'; state.boatRoute=i; state.boatT=0;
      state.msg='Sailing route '+(i+1)+' of 6 to '+LANDMARKS[ROUTES[i][1]].name+'.'; return; } }
}
function step(dt){
  state.t+=dt;
  if(state.mode==='boat'&&state.boatRoute!==null){ const [ai,bi]=ROUTES[state.boatRoute];
    const a=LANDMARKS[ai],b=LANDMARKS[bi]; state.boatT+=dt/6;
    const t=Math.min(1,state.boatT), arc=Math.sin(t*Math.PI)*160;
    state.px=a.x+(b.x-a.x)*t; state.py=a.y+(b.y-a.y)*t-arc*0.3;
    if(t>=1){state.mode='foot';state.boatRoute=null;state.msg='You step ashore at '+b.name+'.';} }
  else { let dx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
    let dy=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
    if(state.target&&!dx&&!dy){ const tx=state.target.x-state.px,ty=state.target.y-state.py;
      if(Math.hypot(tx,ty)>24){dx=tx;dy=ty;} else state.target=null; }
    const m=Math.hypot(dx,dy)||1, sp=(state.mode==='becak'?430:(keys['shift']?300:205));
    state.px=Math.max(40,Math.min(WORLD.w-40,state.px+dx/m*sp*dt*(dx||dy?1:0)));
    state.py=Math.max(40,Math.min(WORLD.h-40,state.py+dy/m*sp*dt*(dx||dy?1:0)));
    if(dx) state.face=dx>0?1:-1; }
  const last=state.explored[state.explored.length-1];
  if(!last||Math.hypot(state.px-last.x,state.py-last.y)>70) state.explored.push({x:state.px,y:state.py});
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function label(text,x,y,size,color,align='center'){ctx.font='700 '+size+'px Georgia,serif';ctx.textAlign=align;
  ctx.lineWidth=4;ctx.strokeStyle='rgba(20,12,30,.75)';ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);}
function drawLandmark(lm,x,y){
  ctx.save();ctx.translate(x,y);
  const d=DISTRICTS[lm.district];
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,26,44,12,0,0,7);ctx.fill();
  if(['house','warehouse','market','surau','hut'].includes(lm.kind)){
    ctx.fillStyle='#e8d8b8';ctx.fillRect(-34,-8,68,38);
    ctx.fillStyle=lm.kind==='surau'?'#2e8b74':'#b5502f';ctx.beginPath();ctx.moveTo(-42,-8);ctx.lineTo(0,-42);ctx.lineTo(42,-8);ctx.fill();
    ctx.fillStyle='#5b3a22';ctx.fillRect(-8,8,16,22);ctx.fillStyle='#ffd166';ctx.fillRect(-26,2,12,12);ctx.fillRect(15,2,12,12);
    if(lm.kind==='surau'){ctx.fillStyle='#2e8b74';ctx.beginPath();ctx.arc(0,-46,15,Math.PI,0);ctx.fill();ctx.fillRect(-2,-76,4,18);}
  } else if(['tower','clock','mast','lamps'].includes(lm.kind)){
    ctx.fillStyle='#cfc4ae';ctx.fillRect(-13,-78,26,108);ctx.fillStyle=d.accent;ctx.beginPath();ctx.moveTo(-20,-78);ctx.lineTo(0,-108);ctx.lineTo(20,-78);ctx.fill();
    ctx.fillStyle='#fff8dc';ctx.beginPath();ctx.arc(0,-52,13,0,7);ctx.fill();ctx.strokeStyle='#333';ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-52);ctx.lineTo(7,-58);ctx.moveTo(0,-52);ctx.lineTo(0,-63);ctx.stroke();
  } else if(['tree','pine','roots'].includes(lm.kind)){
    ctx.fillStyle='#5b3a22';ctx.fillRect(-6,-6,12,38);
    ctx.fillStyle=lm.kind==='pine'?'#2f6b4f':'#3e7d46';
    for(const [ox,oy,r] of [[0,-52,38],[-30,-26,27],[30,-26,27],[0,-20,32]]){ctx.beginPath();ctx.arc(ox,oy,r,0,7);ctx.fill();}
    ctx.fillStyle='rgba(255,209,102,.8)';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(-26+i*9,-44+(i%3)*16,3,0,7);ctx.fill();}
  } else if(['dock','boat','wreck','bridge','stairs','terraces','reef','yard','scales','gate','wheel'].includes(lm.kind)){
    ctx.fillStyle='#7a5230';for(let i=-2;i<3;i++)ctx.fillRect(i*18-6,-4,12,42);
    ctx.fillStyle=d.accent;ctx.beginPath();ctx.moveTo(-46,8);ctx.lineTo(46,8);ctx.lineTo(30,34);ctx.lineTo(-30,34);ctx.fill();
    ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.moveTo(0,-64);ctx.lineTo(0,4);ctx.lineTo(34,4);ctx.fill();
    ctx.strokeStyle='#5b3a22';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-68);ctx.lineTo(0,10);ctx.stroke();
  }
  ctx.restore(); label(lm.name,x,y+58,17,'#fff7e0');
}
function drawWorld(c,scale=1,ox=0,oy=0){
  const X=v=>ox+(v-c.x)*scale, Y=v=>oy+(v-c.y)*scale;
  // sea
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#274b73');g.addColorStop(.55,'#1d6f7a');g.addColorStop(1,'#155e63');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=2;
  for(let i=0;i<40;i++){const wx=((i*337+state.t*22)% (W+120))-60, wy=(i*173)%H;
    ctx.beginPath();ctx.arc(wx,wy,26,0.15*Math.PI,0.85*Math.PI);ctx.stroke();}
  // districts as land blobs
  for(const d of DISTRICTS){ const x=X(d.x),y=Y(d.y),r=d.r*scale;
    if(x+r<0||y+r<0||x-r>W||y-r>H) continue;
    ctx.fillStyle='#e6c98f';ctx.beginPath();ctx.ellipse(x,y,r,r*0.74,0,0,7);ctx.fill();
    ctx.fillStyle=d.land;ctx.beginPath();ctx.ellipse(x,y,r*0.9,r*0.65,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,179,92,.20)';ctx.beginPath();ctx.ellipse(x-r*.25,y-r*.2,r*.55,r*.34,-.5,0,7);ctx.fill(); }
  // roads between district centres
  ctx.strokeStyle='rgba(255,226,160,.75)';ctx.lineWidth=Math.max(3,13*scale);ctx.setLineDash([22*scale,14*scale]);
  const road=[[0,1],[1,2],[2,3],[0,4],[1,5],[2,6],[4,5],[5,6],[4,7],[5,7],[6,8],[7,8],[5,8]];
  for(const [a,b] of road){ctx.beginPath();ctx.moveTo(X(DISTRICTS[a].x),Y(DISTRICTS[a].y));
    ctx.quadraticCurveTo(X((DISTRICTS[a].x+DISTRICTS[b].x)/2),Y((DISTRICTS[a].y+DISTRICTS[b].y)/2-90),X(DISTRICTS[b].x),Y(DISTRICTS[b].y));ctx.stroke();}
  ctx.setLineDash([]);
  // 6 boat routes
  ctx.strokeStyle='rgba(143,216,255,.9)';ctx.lineWidth=Math.max(2,5*scale);
  for(const [a,b] of ROUTES){const A=LANDMARKS[a],B=LANDMARKS[b];ctx.beginPath();ctx.moveTo(X(A.x),Y(A.y));
    ctx.quadraticCurveTo(X((A.x+B.x)/2),Y(Math.min(A.y,B.y)-260),X(B.x),Y(B.y));ctx.stroke();}
  // trees
  for(const t of trees){const x=X(t.x),y=Y(t.y);if(x<-40||y<-40||x>W+40||y>H+40)continue;
    ctx.fillStyle=t.c>.8?'#7d9b4a':'#35684a';ctx.beginPath();ctx.arc(x,y,15*t.s*scale+4,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,209,102,.55)';ctx.beginPath();ctx.arc(x-5*scale,y-6*scale,5*t.s*scale+1,0,7);ctx.fill();}
  for(const lm of LANDMARKS){const x=X(lm.x),y=Y(lm.y);if(x<-140||y<-160||x>W+140||y>H+140)continue;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-x,-y);drawLandmark(lm,x,y);ctx.restore();}
  // district lanterns
  DISTRICTS.forEach((d,i)=>{const x=X(d.x),y=Y(d.y-190);const lit=state.lanterns.has(i);
    const glow=ctx.createRadialGradient(x,y,2,x,y,lit?90*scale+20:34);
    glow.addColorStop(0,lit?'rgba(255,209,102,.95)':'rgba(255,255,255,.25)');glow.addColorStop(1,'rgba(255,209,102,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,lit?90*scale+20:34,0,7);ctx.fill();
    ctx.fillStyle=lit?'#ffd166':'#8a8a9a';rr(x-13*scale,y-20*scale,26*scale,40*scale,9*scale);ctx.fill();
    ctx.strokeStyle='#3a2a1a';ctx.lineWidth=3;ctx.stroke();
    label(d.name,x,Y(d.y+d.r*0.58),Math.max(15,25*scale),'#ffffff');});
  // lighthouse at current headland, sweeping beam
  const lh=HEADLANDS[state.lighthouse], lx=X(lh.x), ly=Y(lh.y);
  const ang=state.t*0.55;
  ctx.save();ctx.translate(lx,ly);ctx.rotate(ang);
  const beam=ctx.createLinearGradient(0,0,560*scale,0);beam.addColorStop(0,'rgba(255,243,176,.75)');beam.addColorStop(1,'rgba(255,243,176,0)');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(560*scale,-95*scale);ctx.lineTo(560*scale,95*scale);ctx.fill();ctx.restore();
  ctx.fillStyle='#f4ead2';ctx.beginPath();ctx.moveTo(lx-24*scale,ly+70*scale);ctx.lineTo(lx-14*scale,ly-95*scale);
  ctx.lineTo(lx+14*scale,ly-95*scale);ctx.lineTo(lx+24*scale,ly+70*scale);ctx.fill();
  ctx.fillStyle='#c0392b';ctx.fillRect(lx-19*scale,ly-45*scale,38*scale,24*scale);ctx.fillRect(lx-16*scale,ly+8*scale,32*scale,24*scale);
  ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(lx,ly-108*scale,17*scale,0,7);ctx.fill();
  label('MOVING LIGHTHOUSE',lx,ly+102*scale,Math.max(14,20*scale),'#fff3b0');
  // becaks
  for(const b of BECAKS){const x=X(b.x),y=Y(b.y);ctx.fillStyle='#20303c';ctx.beginPath();ctx.arc(x-22*scale,y+18*scale,13*scale,0,7);ctx.arc(x+24*scale,y+18*scale,13*scale,0,7);ctx.fill();
    ctx.fillStyle='#e4572e';rr(x-30*scale,y-16*scale,62*scale,30*scale,10*scale);ctx.fill();
    ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(x,y-24*scale,24*scale,Math.PI,0);ctx.fill();
    label('BECAK',x,y+52*scale,14,'#ffe3a3');}
  // objective route + marker
  const ob=objective(), oxp=X(ob.x), oyp=Y(ob.y);
  ctx.strokeStyle='#ffe45c';ctx.lineWidth=6;ctx.setLineDash([16,11]);ctx.lineDashOffset=-state.t*60;
  ctx.beginPath();ctx.moveTo(X(state.px),Y(state.py));ctx.quadraticCurveTo((X(state.px)+oxp)/2,Math.min(Y(state.py),oyp)-120,oxp,oyp);ctx.stroke();ctx.setLineDash([]);
  const pulse=1+Math.sin(state.t*5)*0.18;
  ctx.fillStyle='#ffe45c';ctx.beginPath();ctx.arc(oxp,oyp-78*scale,22*scale*pulse,0,7);ctx.fill();
  label('!',oxp,oyp-70*scale,30*scale,'#5b3a00'); label(ob.name,oxp,oyp-118*scale,20,'#ffe45c');
  // player
  const px=X(state.px),py=Y(state.py);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(px,py+30*scale,30*scale,10*scale,0,0,7);ctx.fill();
  if(state.mode==='boat'){ctx.fillStyle='#8a4b2a';ctx.beginPath();ctx.moveTo(px-58*scale,py+16*scale);ctx.lineTo(px+58*scale,py+16*scale);ctx.lineTo(px+36*scale,py+42*scale);ctx.lineTo(px-36*scale,py+42*scale);ctx.fill();
    ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.moveTo(px,py-86*scale);ctx.lineTo(px,py+12*scale);ctx.lineTo(px+46*scale,py+12*scale);ctx.fill();}
  ctx.fillStyle='#274b73';ctx.fillRect(px-11*scale,py+2*scale,9*scale,28*scale);ctx.fillRect(px+3*scale,py+2*scale,9*scale,28*scale);
  ctx.fillStyle='#e4572e';rr(px-17*scale,py-34*scale,34*scale,40*scale,12*scale);ctx.fill();
  ctx.fillStyle='#f2c49b';ctx.beginPath();ctx.arc(px,py-50*scale,17*scale,0,7);ctx.fill();
  ctx.fillStyle='#ffd166';ctx.beginPath();ctx.ellipse(px,py-62*scale,27*scale,9*scale,0,0,7);ctx.fill();
  if(state.carrying){ctx.fillStyle='#ffe45c';rr(px+16*scale,py-26*scale,24*scale,24*scale,5*scale);ctx.fill();}
  label(state.mode==='boat'?'YOU · SAILING':state.mode==='becak'?'YOU · BECAK':'YOU',px,py-86*scale,17,'#ffffff');
  // dusk vignette
  const v=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95);
  v.addColorStop(0,'rgba(255,140,60,0)');v.addColorStop(1,'rgba(38,16,54,.42)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
function drawFogMinimap(){
  const mw=300,mh=225,mx=W-mw-18,my=18,sx=mw/WORLD.w,sy=mh/WORLD.h;
  ctx.fillStyle='rgba(16,24,44,.92)';rr(mx-6,my-6,mw+12,mh+44,16);ctx.fill();
  ctx.save();rr(mx,my,mw,mh,10);ctx.clip();
  ctx.fillStyle='#1d4e5e';ctx.fillRect(mx,my,mw,mh);
  for(const d of DISTRICTS){ctx.fillStyle=d.land;ctx.beginPath();ctx.ellipse(mx+d.x*sx,my+d.y*sy,d.r*sx,d.r*sy*0.74,0,0,7);ctx.fill();}
  ctx.strokeStyle='rgba(143,216,255,.9)';ctx.lineWidth=2;
  for(const [a,b] of ROUTES){ctx.beginPath();ctx.moveTo(mx+LANDMARKS[a].x*sx,my+LANDMARKS[a].y*sy);
    ctx.lineTo(mx+LANDMARKS[b].x*sx,my+LANDMARKS[b].y*sy);ctx.stroke();}
  // atlas fog: only explored ground is clear
  const fog=document.createElement('canvas');fog.width=mw;fog.height=mh;
  const fc=fog.getContext('2d');fc.fillStyle='rgba(24,20,48,.9)';fc.fillRect(0,0,mw,mh);
  fc.globalCompositeOperation='destination-out';
  for(const p of state.explored){fc.beginPath();fc.arc(p.x*sx,p.y*sy,46,0,7);fc.fill();}
  ctx.drawImage(fog,mx,my);
  DISTRICTS.forEach((d,i)=>{ctx.fillStyle=state.lanterns.has(i)?'#ffd166':'#cfd6e4';
    ctx.beginPath();ctx.arc(mx+d.x*sx,my+d.y*sy,5,0,7);ctx.fill();});
  const lh=HEADLANDS[state.lighthouse];ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(mx+lh.x*sx,my+lh.y*sy,8,0,7);ctx.fill();
  ctx.fillStyle='#ff5964';ctx.beginPath();ctx.arc(mx+state.px*sx,my+state.py*sy,7,0,7);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  label('ATLAS · fog lifts where you walk',mx+mw/2,my+mh+28,16,'#ffe3a3');
}
function drawHUD(){
  ctx.fillStyle='rgba(22,16,38,.88)';rr(16,16,560,132,18);ctx.fill();
  label('MERCUSUAR SENJA',36,58,34,'#ffd166','left');
  label('Lanterns '+state.lanterns.size+'/9   ·   Errand '+Math.min(9,state.errand+1)+'/9   ·   Routes 6',36,94,21,'#ffffff','left');
  const e=ERRANDS[state.errand];
  label(state.won?'Dawn reached. The coast is lit.':(state.carrying?'Deliver: ':'Fetch: ')+(e?e.text:''),36,124,19,'#ffe3a3','left');
  ctx.fillStyle='rgba(22,16,38,.85)';rr(16,H-74,W-32,56,16);ctx.fill();
  label(state.msg,32,H-38,21,'#ffffff','left');
  label('WASD walk · Shift run · E interact / becak / boat · M atlas · Click set course',W-32,H-38,17,'#cfd6e4','right');
  drawFogMinimap();
}
function drawAtlas(){
  ctx.fillStyle='rgba(14,18,38,.96)';ctx.fillRect(0,0,W,H);
  label('THE SENJA ATLAS — 9 districts · 27 landmarks · 9 errands · 6 boat routes',W/2,52,30,'#ffd166');
  const s=Math.min((W-80)/WORLD.w,(H-130)/WORLD.h);
  ctx.save();ctx.translate((W-WORLD.w*s)/2,80);ctx.scale(s,s);
  ctx.fillStyle='#1d4e5e';ctx.fillRect(0,0,WORLD.w,WORLD.h);
  for(const d of DISTRICTS){ctx.fillStyle=d.land;ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*.74,0,0,7);ctx.fill();}
  ctx.strokeStyle='rgba(143,216,255,.95)';ctx.lineWidth=7;
  for(const [a,b] of ROUTES){ctx.beginPath();ctx.moveTo(LANDMARKS[a].x,LANDMARKS[a].y);
    ctx.quadraticCurveTo((LANDMARKS[a].x+LANDMARKS[b].x)/2,Math.min(LANDMARKS[a].y,LANDMARKS[b].y)-260,LANDMARKS[b].x,LANDMARKS[b].y);ctx.stroke();}
  ctx.restore();
  const fog=document.createElement('canvas');fog.width=WORLD.w;fog.height=WORLD.h;
  const fc=fog.getContext('2d');fc.fillStyle='rgba(24,20,48,.85)';fc.fillRect(0,0,WORLD.w,WORLD.h);
  fc.globalCompositeOperation='destination-out';
  for(const p of state.explored){fc.beginPath();fc.arc(p.x,p.y,330,0,7);fc.fill();}
  const ox=(W-WORLD.w*s)/2, oy=80;
  ctx.drawImage(fog,ox,oy,WORLD.w*s,WORLD.h*s);
  DISTRICTS.forEach((d,i)=>{label((state.lanterns.has(i)?'✦ ':'')+d.name,ox+d.x*s,oy+d.y*s,22,state.lanterns.has(i)?'#ffd166':'#ffffff');});
  const lh=HEADLANDS[state.lighthouse];label('✦ LIGHTHOUSE',ox+lh.x*s,oy+lh.y*s-16,22,'#fff3b0');
  label('YOU',ox+state.px*s,oy+state.py*s,20,'#ff5964');
  label('Fog is the part of the coast you have not walked yet. Press M to return.',W/2,H-26,20,'#cfd6e4');
}
// Screenshot states: real renders of this same code.
const shot=new URLSearchParams(location.search).get('shot');
function seedExplored(cx,cy,r){for(let a=0;a<6.3;a+=0.35)for(let d=0;d<r;d+=180)
  state.explored.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d*0.75});}
if(shot==='1'){ state.px=1050;state.py=1810;state.mode='becak';state.errand=1;state.carrying=true;
  [0,1,2,5].forEach(i=>state.lanterns.add(i));state.lighthouse=4;
  seedExplored(700,1900,900);seedExplored(1300,1500,800);
  state.msg='Errand 2 of 9: chili baskets for the Fish Drying Yard. Lanterns 4/9.'; }
if(shot==='2'){ state.px=1400;state.py=1200;state.errand=4;state.carrying=true;state.atlas=true;
  [0,1,2,3,5].forEach(i=>state.lanterns.add(i));state.lighthouse=5;
  seedExplored(600,1900,1000);seedExplored(1500,1400,1100);seedExplored(2300,1100,700); }
if(shot==='3'){ state.px=1250;state.py=1420;state.mode='boat';state.errand=5;state.carrying=true;
  [0,1,2,3,4,5].forEach(i=>state.lanterns.add(i));state.lighthouse=6;
  seedExplored(600,1900,1000);seedExplored(1600,1300,1000);
  state.msg='Sailing one of 6 boat routes to Dermaga Feri, ferry tickets aboard.'; }
if(shot==='4'){ state.px=1080;state.py=470;state.errand=8;state.carrying=true;
  [0,1,2,3,4,5,6,7].forEach(i=>state.lanterns.add(i));state.lighthouse=8;
  seedExplored(1600,1200,1700);
  state.msg='8 of 9 lanterns lit. The lighthouse moved again: carry the dawn bell to it.'; }
let last=performance.now();
function frame(now){ const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(!shot) step(dt); else state.t+=dt;
  if(state.atlas) drawAtlas(); else { drawWorld(cam()); drawHUD(); }
  requestAnimationFrame(frame); }
requestAnimationFrame(frame);
