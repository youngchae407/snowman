'use strict';
/* ---------- 가게 안 ---------- */
var SX=100, shopBuilt=false, shopGroup=new THREE.Group(); shopGroup.position.set(SX,0,0); scene.add(shopGroup);
function box(w,h,d,x,y,z,col,rough){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,flatShading:true,roughness:rough==null?1:rough})); m.position.set(x,y,z); m.castShadow=false; m.receiveShadow=true; shopGroup.add(m); return m; }
var DOOR_X=5.2, CZ=2.9;
function skyTex(){
  var c=document.createElement('canvas'); c.width=4; c.height=128; var g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,'#ffad82'); gr.addColorStop(.35,'#ffbf9f'); gr.addColorStop(.7,'#f2b0dc'); gr.addColorStop(1,'#c4c6ff');
  g.fillStyle=gr; g.fillRect(0,0,4,128);
  var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
}
function sm(c,rough){ return new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:rough==null?.9:rough}); }
function cyl(rt,rb,h,x,y,z,col,seg){ var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),sm(col)); m.position.set(x,y,z); m.receiveShadow=true; shopGroup.add(m); return m; }
function ico(r,x,y,z,col,det){ var m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,det==null?1:det),sm(col)); m.position.set(x,y,z); shopGroup.add(m); return m; }
function latheShape(pts,col,x,y,z,seg){ var m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); }),seg||14),new THREE.MeshStandardMaterial({color:col,flatShading:true,roughness:.6,side:THREE.DoubleSide})); m.position.set(x,y,z); shopGroup.add(m); return m; }
function buildTable(x,z,cloth){
  cyl(.18,.3,.12,x,.06,z,0x5a3a30,10); cyl(.1,.1,1.1,x,.65,z,0x6b4a3e,8);
  cyl(.95,1.04,.5,x,1.25,z,cloth,16); cyl(1.0,1.0,.08,x,1.53,z,0xf6dcd0,16);
  cyl(.05,.05,.3,x,1.74,z,0xfff0d0,8); ico(.09,x,1.95,z,0xffc060,1);
  [[-1.5,.4],[1.5,.4]].forEach(function(d){ var cx=x+d[0], cz=z+d[1]; box(.7,.1,.7,cx,.95,cz,0x6b3f33); [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(function(l){ box(.08,.95,.08,cx+l[0],.48,cz+l[1],0x5a3329); }); box(.7,.14,.08,cx,1.9,cz+(d[0]<0?-.3:-.3),0x6b3f33); box(.08,1.0,.08,cx-.3,1.45,cz-.3,0x5a3329); box(.08,1.0,.08,cx+.3,1.45,cz-.3,0x5a3329); box(.64,.1,.06,cx,1.65,cz-.3,0x6b3f33); });
}
function buildShop(){
  if(shopBuilt) return; shopBuilt=true;
  // 바닥: 나무 널
  for(var i=0;i<20;i++) box(.78,.3,12,-7.6+i*.8,-.15,0,i%2?0xa87a55:0xb48762);
  for(i=0;i<20;i++) box(.03,.02,12,-7.2+i*.8,.01,0,0x7f5a3c);
  // 벽, 천장, 걸레받이, 허리 판넬
  box(16,8,.3,0,4,-6,0xf2a193); box(.3,8,12,-8,4,0,0xe58f83); box(.3,8,12,8,4,0,0xe58f83); box(16,.3,12,0,8.1,0,0xd9857b);
  box(16,2.5,.2,0,1.25,-5.8,0xc98a6a); box(.3,2.5,.2,0,1.25,-5.8,0xc98a6a); box(16,.16,.3,0,2.58,-5.78,0xe3b595); box(16,.22,.3,0,.11,-5.78,0x8a5a44);
  for(i=0;i<16;i++){ if(Math.abs(-7.5+i-DOOR_X)>1.4) box(.9,2.0,.05,-7.5+i,1.3,-5.68,0xd9a384); }
  box(.2,2.5,12,-7.8,1.25,0,0xc98a6a); box(.2,2.5,12,7.8,1.25,0,0xc98a6a);
  for(i=0;i<5;i++){ box(.03,8,.3,-7+i*3.5,4,-5.98,0xe8978a); }
  // 천장 들보
  [-5,0,5].forEach(function(x){ box(.35,.35,12,x,7.82,0,0xb87558); });
  // 창문: 노을빛 하늘 + 눈 쌓인 언덕, 커튼
  var sky=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.2),new THREE.MeshBasicMaterial({map:skyTex()})); sky.position.set(-3.6,4.4,-5.82); shopGroup.add(sky);
  var hill=ico(1.9,-4.6,2.6,-5.78,0xffe9f0,2); hill.scale.set(1.6,.45,.05); var hill2=ico(1.7,-2.4,2.55,-5.77,0xf8d6e6,2); hill2.scale.set(1.5,.4,.05);
  box(4.8,.22,.34,-3.6,6.1,-5.78,0x8a5a44); box(4.8,.26,.5,-3.6,2.62,-5.7,0x8a5a44); box(.22,3.6,.34,-5.9,4.4,-5.78,0x8a5a44); box(.22,3.6,.34,-1.3,4.4,-5.78,0x8a5a44);
  box(.14,3.2,.2,-3.6,4.4,-5.74,0x8a5a44); box(4.2,.12,.2,-3.6,4.4,-5.74,0x8a5a44);
  box(5.2,.1,.1,-3.6,6.45,-5.6,0x6b4a3e);
  [-1,1].forEach(function(d){ for(var k=0;k<4;k++){ box(.2,3.4-k*.03,.14,-3.6+d*(2.35-k*.2),4.55,-5.5+k*.02*0,k%2?0xd8506a:0xe5607a); } });
  // 출입문 (아래는 나무문, 위는 노을이 보이는 유리)
  var dsky=new THREE.Mesh(new THREE.PlaneGeometry(1.7,2.5),new THREE.MeshBasicMaterial({map:skyTex()})); dsky.position.set(DOOR_X,2.7,-5.62); shopGroup.add(dsky);
  box(1.8,1.45,.1,DOOR_X,.73,-5.62,0xa8683a); box(1.3,.9,.05,DOOR_X,.8,-5.55,0xbd7c4c); box(.12,.1,.1,DOOR_X+.6,1.5,-5.5,0xf2c85a);
  box(.24,4.3,.34,DOOR_X-1.02,2.15,-5.58,0x8a5a44); box(.24,4.3,.34,DOOR_X+1.02,2.15,-5.58,0x8a5a44); box(2.3,.26,.34,DOOR_X,4.3,-5.58,0x8a5a44);
  box(1.8,.1,.16,DOOR_X,2.7,-5.56,0x8a5a44); box(.1,2.5,.16,DOOR_X,2.7,-5.56,0x8a5a44); box(1.8,.12,.16,DOOR_X,1.5,-5.56,0x8a5a44);
  box(2.2,.04,1.1,DOOR_X,.03,-5.1,0xc03a4a);
  var wreath=new THREE.Mesh(new THREE.TorusGeometry(.38,.12,6,16),sm(0x4a9a68)); wreath.position.set(DOOR_X-.45,3.3,-5.45); shopGroup.add(wreath);
  box(.34,.2,.08,DOOR_X-.45,2.9,-5.43,0xe0485a); ico(.06,DOOR_X-.2,3.5,-5.41,0xe0485a,1); ico(.06,DOOR_X-.65,3.1,-5.41,0xe0485a,1);
  // 선반과 병, 책, 컵
  box(3.4,.18,1,1.4,5,-5.4,0x8a5a44); box(3.4,.18,1,1.4,3.2,-5.4,0x8a5a44); box(.12,.5,.7,-.1,4.7,-5.4,0x6b4a3e); box(.12,.5,.7,2.9,4.7,-5.4,0x6b4a3e);
  [0xe5484d,0x3fae7a,0xff8f2d,0x7f8cb0,0xd8506a].forEach(function(c,i){ var y=i%2?5.37:3.57, x=.2+i*.62; latheShape([[.2,-.27],[.3,-.2],[.3,.15],[.18,.25],[.17,.34],[.001,.34]],c,x,y,-5.4,10); cyl(.19,.19,.08,x,y+.37,-5.4,0xf0e0c8,10); });
  [0x9fd3e8,0xffd36a,0xd9a0e8].forEach(function(c,i){ box(.12,.45,.32,.2+i*.16,5.3,-5.55,c); });
  cyl(.16,.13,.26,2.2,5.22,-5.2,0xfff0e0,10); cyl(.16,.13,.26,2.55,5.22,-5.2,0x9fd3e8,10);
  // 벽시계
  var cl=cyl(.62,.62,.12,-7.3,5.2,-3.2,0xf6e6d0,18); cl.rotation.z=PI/2; var cr=new THREE.Mesh(new THREE.TorusGeometry(.62,.07,6,18),sm(0x8a5a44)); cr.rotation.y=PI/2; cr.position.set(-7.24,5.2,-3.2); shopGroup.add(cr);
  box(.05,.42,.05,-7.2,5.36,-3.2,0x3a2f33); box(.05,.05,.3,-7.2,5.2,-3.06,0x3a2f33);
  // 가랜드(작은 전구)
  for(i=0;i<22;i++){ var gx=-7.3+i*.7, gy=7.45-Math.sin(i/21*PI)*.55; ico(.11,gx,gy,-5.5,[0xff6a6a,0xffd36a,0x7fd69a,0x9fc8ff][i%4],1); }
  // 테이블과 의자
  buildTable(-5.4,-1.7,0xe86f6f); buildTable(5.8,-2.6,0xe8858a);
  // 카운터 (내 앞)
  box(15.6,1.5,1.8,0,.75,CZ,0x8a5f43); box(15.9,.22,2.1,0,1.6,CZ,0xdcb48e);
  for(i=0;i<9;i++){ box(1.45,1.05,.05,-6.4+i*1.6,.78,CZ+.92,0xa4764f); box(1.3,.9,.04,-6.4+i*1.6,.78,CZ+.945,0x946a47); }
  var edge=cyl(.11,.11,15.9,0,1.6,CZ+1.05,0xe6c19b,10); edge.rotation.z=PI/2;
  box(15.7,.12,.2,0,.06,CZ+.95,0x6b4a3e);
  var _n0=shopGroup.children.length;
  // 계산기
  box(1.3,.34,1.0,-2.15,1.9,2.15,0x6f6a78); var rk=box(1.2,.12,.8,-2.15,2.1,2.28,0x5a5663); rk.rotation.x=-.25;
  for(var a=0;a<4;a++) for(var b=0;b<3;b++){ var key=box(.2,.06,.17,-2.55+a*.27,2.22+.01*b,2.4-b*.18+0,0xe9e4ee); key.rotation.x=-.25; }
  var scr=box(.9,.5,.08,-2.15,2.55,1.82,0x57535f); scr.rotation.x=-.2; var dsp=box(.7,.3,.04,-2.15,2.56,1.87,0x8fe0b0); dsp.rotation.x=-.2;
  box(.5,.3,.3,-1.6,2.12,1.78,0xf6f2ea);
  // 유리병(동전과 지폐)
  latheShape([[.001,0],[.32,0],[.35,.1],[.37,.6],[.3,.68],[.001,.68]],0xcfe6e8,-.95,1.72,2.15,12).material.transparent=true;
  [[0,.08],[.04,.16],[-.05,.24],[.03,.32]].forEach(function(c,i){ cyl(.22,.22,.06,-.95+c[0],1.74+c[1]*1.1,2.15,0xf3c95a,10); });
  var bill=box(.4,.04,.22,-.95,2.1,2.15,0x8fd0a0); bill.rotation.y=.5;
  cyl(.3,.3,.06,-.95,2.43,2.15,0xe0485a,10);
  // 화분
  var pot=latheShape([[.001,0],[.26,0],[.38,.5],[.34,.5],[.001,.46]],0x8d8a92,1.55,1.7,2.15,10);
  for(i=0;i<5;i++){ var lf=ico(.22,1.55+Math.cos(i*1.26)*.22,2.4+(i%2)*.12,2.15+Math.sin(i*1.26)*.22,0x6fbf73,1); lf.scale.set(.6,1.3,.6); lf.rotation.z=Math.cos(i*1.26)*.5; lf.rotation.x=Math.sin(i*1.26)*.5; }
  ico(.28,1.55,2.55,2.15,0x7fcf85,1);
  // 주문 태블릿과 받침
  var tab=box(1.0,1.3,.08,2.5,2.35,2.1,0x4a4652); tab.rotation.x=-.16; var tsc=box(.88,1.16,.04,2.5,2.36,2.14,0xf6f2f8); tsc.rotation.x=-.16;
  box(.5,.1,.5,2.5,1.75,2.2,0x4a4652);
  // 종, 메뉴판
  var bell=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8,0,TAU,0,PI/2),sm(0xf2c85a,.4)); bell.position.set(3.6,1.72,2.4); shopGroup.add(bell); cyl(.28,.28,.05,3.6,1.72,2.4,0xe0b23c,10); ico(.05,3.6,1.98,2.4,0xe0b23c,1);
  cyl(.2,.17,.3,4.3,1.88,2.2,0xfff0e0,10); box(.5,.35,.04,4.9,1.85,2.3,0xfff0d0).rotation.x=-.3;
  (function(){ var cg=new THREE.Group(), pv=new THREE.Vector3(0,1.7,2.15), list=shopGroup.children.slice(_n0); list.forEach(function(m){ m.position.sub(pv); cg.add(m); }); cg.position.copy(pv); cg.scale.setScalar(.78); shopGroup.add(cg); })();
  // 눈사람 장식
  var sb=new THREE.Mesh(ballGeo,bodyMat); sb.scale.setScalar(.7); sb.position.set(-6.5,.7,-3.6); shopGroup.add(sb);
  var sb2=sb.clone(); sb2.scale.setScalar(.45); sb2.position.set(-6.5,1.75,-3.6); shopGroup.add(sb2);
  ico(.04,-6.62,1.8,-3.18,0x2b2733,0); ico(.04,-6.38,1.8,-3.18,0x2b2733,0);
  var nz=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,6),sm(0xff8f2d)); nz.rotation.x=PI/2; nz.position.set(-6.5,1.72,-3.1); shopGroup.add(nz);
  // 조명: 전구와 갓
  [-4.5,0,4.5].forEach(function(x){ box(.04,1.4,.04,x,7.4,-1.2,0x5a4a44); latheShape([[.12,0],[.5,-.5],[.54,-.55],[.001,.01]].map(function(p){ return [p[0],p[1]]; }),0xe0485a,x,6.7,-1.2,14); ico(.2,x,6.55,-1.2,0xfff0c8,1).material=new THREE.MeshBasicMaterial({color:0xfff0c8}); });
  var lamp=new THREE.PointLight(0xffc89a,1.1,26,1.6); lamp.position.set(0,6.2,0); shopGroup.add(lamp);
  var front=new THREE.PointLight(0xffe4cf,.95,22,1.4); front.position.set(.5,4.6,5.2); shopGroup.add(front);
  var lamp2=new THREE.PointLight(0xffb98a,.9,18,1.6); lamp2.position.set(-3.6,4.4,-3); shopGroup.add(lamp2);
}
function spawnPerson(c){
  if(person){ shopGroup.remove(person.grp); person=null; }
  var grp=makePerson(c.key);
  var from=new THREE.Vector3(DOOR_X,0,-5.0), to=new THREE.Vector3(.2,0,.2);
  var d=to.clone().sub(from), face=Math.atan2(d.x,d.z);
  grp.position.copy(from); grp.rotation.y=face; shopGroup.add(grp);
  person={grp:grp,phase:0,walking:true,turn:0,cust:c,idle:0,from:from,to:to,len:d.length(),prog:0,face:face};
}
function updatePerson(dt){
  if(!person) return;
  var g=person.grp, u=g.userData;
  if(person.walking){
    person.phase+=dt*9; person.prog=Math.min(1,person.prog+dt*3.4/person.len);
    g.position.lerpVectors(person.from,person.to,person.prog);
    var sw=Math.sin(person.phase)*.6;
    u.legL.rotation.x=sw; u.legR.rotation.x=-sw; u.armL.rotation.x=-sw*.8; u.armR.rotation.x=sw*.8;
    u.body.position.y=Math.abs(Math.sin(person.phase))*.1;
    if(person.prog>=1){ person.walking=false; person.turn=0; }
  } else if(person.turn<1){
    person.turn=Math.min(1,person.turn+dt*2.2); g.rotation.y=person.face*(1-easeInOut(person.turn));
    u.legL.rotation.x*=.8; u.legR.rotation.x*=.8; u.armL.rotation.x*=.8; u.armR.rotation.x*=.8; u.body.position.y*=.8;
    if(person.turn>=1){ g.rotation.y=0; onArrive(); }
  } else {
    person.idle+=dt; u.body.position.y=Math.sin(person.idle*2.4)*.03; u.armR.rotation.z=u.az+Math.sin(person.idle*2)*.04;
  }
}
function onArrive(){
  var c=person.cust; if(state.cust!==c||state.mode!=='story') return;
  state.arrived=true; showUi();
  $('shName').textContent=c.name; $('shReq').textContent='부탁: '+c.request; $('shStory').textContent='';
  var txt=c.story, i=0; clearInterval(enterShop.t);
  enterShop.t=setInterval(function(){ i+=2; $('shStory').textContent=txt.slice(0,i); if(i>=txt.length) clearInterval(enterShop.t); },28);
  $('bBegin').onclick=function(){ clearInterval(enterShop.t); $('shStory').textContent=txt; fadeThen(function(){ leaveShop(); }); };
}
function fadeThen(fn){ var f=$('fade'); f.style.opacity=1; setTimeout(function(){ fn(); requestAnimationFrame(function(){ f.style.opacity=0; }); },470); }
function inShop(on){ shopGroup.visible=on; flakes.visible=!on; scene.fog.near=on?80:38; scene.fog.far=on?200:90; canvas.style.filter='saturate('+(on?SHOP_SAT:SCENE_SAT)+')'; renderer.toneMapping=on?THREE.LinearToneMapping:THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=on?.74:.92; sun.intensity=on?.45:1.35; hemi.intensity=on?.5:.72; rimLight.intensity=on?.2:.55; }
function enterShop(c){
  buildShop(); inShop(true); setSelected(null); state.arrived=false;
  cam.az=0; cam.pol=1.294; cam.rad=6.6; cam.target.set(SX,2.6,.5); updateCamera();
  spawnPerson(c);
}
function leaveShop(){ if(person){ shopGroup.remove(person.grp); person=null; } inShop(false); $('shopUi').style.display='none'; startRoll(); }

