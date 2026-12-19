'use strict';
/* ---------- 가게 안 ---------- */
var SX=100, shopBuilt=false, shopGroup=new THREE.Group(); shopGroup.position.set(SX,0,0); scene.add(shopGroup);
function box(w,h,d,x,y,z,col,rough){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,flatShading:true,roughness:rough==null?1:rough})); m.position.set(x,y,z); m.castShadow=false; m.receiveShadow=true; shopGroup.add(m); return m; }
function buildShop(){
  if(shopBuilt) return; shopBuilt=true;
  box(16,.3,12,0,-.15,0,0xa87a55);                 // floor
  box(16,8,.3,0,4,-6,0xe9a99a);                     // back wall
  box(.3,8,12,-8,4,0,0xdf9a8c); box(.3,8,12,8,4,0,0xdf9a8c);
  box(16,.3,12,0,8.1,0,0xd98e80);
  for(var i=0;i<6;i++) box(.12,.02,12,-7+i*2.8,.02,0,0x8f6544);
  // 창문 (밖의 노을과 눈)
  var win=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.2),new THREE.MeshBasicMaterial({color:0xffd9c4})); win.position.set(-3.6,4.4,-5.82); shopGroup.add(win);
  box(4.6,.2,.3,-3.6,6.1,-5.8,0x8a6a56); box(4.6,.2,.3,-3.6,2.7,-5.8,0x8a6a56); box(.2,3.6,.3,-5.9,4.4,-5.8,0x8a6a56); box(.2,3.6,.3,-1.3,4.4,-5.8,0x8a6a56); box(.15,3.2,.2,-3.6,4.4,-5.78,0x8a6a56);
  // 출입문 (손님이 들어오는 곳)
  var dw=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.3),new THREE.MeshBasicMaterial({color:0xfff0e2})); dw.position.set(DOOR_X,2.2,-5.82); shopGroup.add(dw);
  box(.2,4.2,.3,DOOR_X-1,2.1,-5.8,0x8a6a56); box(.2,4.2,.3,DOOR_X+1,2.1,-5.8,0x8a6a56); box(2.2,.22,.3,DOOR_X,4.25,-5.8,0x8a6a56);
  // 선반
  box(3.4,.2,1,1.4,5,-5.4,0x8a6a56); box(3.4,.2,1,1.4,3.2,-5.4,0x8a6a56);
  var cols=[0xe5484d,0x3fae7a,0xff8f2d,0x7f8cb0,0x2b2b36];
  cols.forEach(function(c,i){ var j=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.55,8),new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.8})); j.position.set(.2+i*.62,i%2?5.38:3.58,-5.4); shopGroup.add(j); });
  // 카운터 (내가 서 있는 쪽, 화면 아래)
  box(15.6,1.5,1.8,0,.75,CZ,0x9b7352); box(15.9,.22,2.1,0,1.6,CZ,0xd9b48f);
  box(1.2,.4,.9,-2.1,1.91,2.15,0x6f6a78); box(.9,.4,.08,-2.1,2.28,1.88,0x5a5663).rotation.x=-.3;       // 계산기
  var jar=new THREE.Mesh(new THREE.CylinderGeometry(.34,.3,.6,8),new THREE.MeshStandardMaterial({color:0xcfe6e8,flatShading:true,roughness:.4,transparent:true,opacity:.85})); jar.position.set(-.95,1.9,2.15); shopGroup.add(jar);
  var pot=new THREE.Mesh(new THREE.CylinderGeometry(.38,.3,.5,7),new THREE.MeshStandardMaterial({color:0x8d8a92,flatShading:true})); pot.position.set(1.55,1.85,2.15); shopGroup.add(pot);
  var leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.36,0),new THREE.MeshStandardMaterial({color:0x6fbf73,flatShading:true})); leaf.position.set(1.55,2.35,2.15); leaf.scale.set(1,.8,1); shopGroup.add(leaf);
  box(.9,1.2,.08,2.5,2.2,2.1,0xf3f1f4).rotation.x=-.12;                                                      // 주문 태블릿
  // 눈사람 장식과 전등
  var sb=new THREE.Mesh(ballGeo,bodyMat); sb.scale.setScalar(.7); sb.position.set(-6.4,.7,-3.2); shopGroup.add(sb);
  var sb2=sb.clone(); sb2.scale.setScalar(.45); sb2.position.set(-6.4,1.75,-3.2); shopGroup.add(sb2);
  var lamp=new THREE.PointLight(0xffc89a,1.1,26,1.6); lamp.position.set(0,6.5,0); shopGroup.add(lamp);
  var front=new THREE.PointLight(0xffe4cf,.6,22,1.4); front.position.set(.5,4.6,5.2); shopGroup.add(front);
  var lamp2=new THREE.PointLight(0xffd9c4,.6,18,1.6); lamp2.position.set(-3.6,4.4,-3); shopGroup.add(lamp2);
  [-3,3].forEach(function(x){ var b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshBasicMaterial({color:0xfff0c8})); b.position.set(x,6.7,-1); shopGroup.add(b); box(.04,1.2,.04,x,7.3,-1,0x5a4a44); });
}
var DOOR_X=5.2, CZ=2.9;
var PERSON={
 kid:    {s:.8, skin:0xf2c9a8, coat:0xee4f5a, trim:0xf6e6de, pants:0xd2cbe0, boot:0x6e6a82, cuff:0x8f8ba6, hat:'beanie', hc:0xee4f5a},
 grandma:{s:.95,skin:0xf1d0b6, coat:0xa98ae0, trim:0xe9def8, pants:0xe9e4ee, boot:0x6a5a86, cuff:0x8b7ba6, hat:'bun',    hc:0xe6e4ee},
 earmuff:{s:1.0,skin:0xd9a67f, coat:0x6f8cc4, trim:0xb7c4de, pants:0xdad7d0, boot:0x4a5266, cuff:0x6a7490, hat:'muff',   hc:0xff9a45, hair:0x2f2c3a},
 bear:   {s:.8, skin:0xeabd95, coat:0xb97a48, trim:0xe9cfb2, pants:0xd8d2c6, boot:0x6b4a36, cuff:0x8a6248, hat:'bear',   hc:0x8a5a3c},
 beret:  {s:1.0,skin:0xbf8560, coat:0x5c8fd8, trim:0xaec6e8, pants:0xe6e2da, boot:0x39486a, cuff:0x566a94, hat:'beret',  hc:0xd9506f, hair:0x2b2733},
 oldman: {s:.98,skin:0xc99872, coat:0x7a6fb0, trim:0xbfbbd8, pants:0xd5d2dc, boot:0x3f3a58, cuff:0x5c5880, hat:'stache', hc:0xf1f1f6}
};
var person=null;
function lm(c){ return new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.9}); }
function mesh(g,c,x,y,z){ var m=new THREE.Mesh(g,lm(c)); m.position.set(x,y,z); m.castShadow=true; return m; }
/* 로우폴리 손님: 둥근 얼굴, 아래로 퍼지는 외투, 뾰족한 손, 목 긴 부츠. 얼굴은 눈과 코만. */
function makePerson(key){
  var cf=PERSON[key], g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  var legL=new THREE.Group(), legR=new THREE.Group(); legL.position.set(-.2,1.5,0); legR.position.set(.2,1.5,0);
  [legL,legR].forEach(function(l){
    l.add(mesh(new THREE.CylinderGeometry(.11,.1,.7,5),cf.pants,0,-.3,0));
    l.add(mesh(new THREE.BoxGeometry(.4,.28,.4),cf.cuff,0,-.62,0));
    l.add(mesh(new THREE.CylinderGeometry(.15,.14,.75,5),cf.boot,0,-1,0));
    l.add(mesh(new THREE.BoxGeometry(.3,.14,.5),cf.boot,0,-1.43,.07));
    g.add(l);
  });
  body.add(mesh(new THREE.CylinderGeometry(.5,.74,1.75,7),cf.coat,0,2.4,0));
  body.add(mesh(new THREE.CylinderGeometry(.752,.76,.14,7),cf.trim,0,1.6,0));
  body.add(mesh(new THREE.CylinderGeometry(.3,.4,.26,7),cf.trim,0,3.3,0));
  var armL=new THREE.Group(), armR=new THREE.Group(); armL.position.set(-.52,3.15,0); armR.position.set(.52,3.15,0);
  armL.rotation.z=-.3; armR.rotation.z=.3;
  [armL,armR].forEach(function(a){
    a.add(mesh(new THREE.CylinderGeometry(.14,.19,.95,6),cf.coat,0,-.47,0));
    a.add(mesh(new THREE.BoxGeometry(.34,.24,.34),cf.trim,0,-1,0));
    var hand=mesh(new THREE.ConeGeometry(.08,.38,4),cf.skin,0,-1.3,0); hand.rotation.x=PI; a.add(hand);
    body.add(a);
  });
  var head=new THREE.Group(); head.position.set(0,3.82,0); body.add(head);
  var sk=mesh(new THREE.IcosahedronGeometry(.5,1),cf.skin,0,0,0); sk.scale.set(1,1.04,.96); head.add(sk);
  [-1,1].forEach(function(d){ var e=mesh(new THREE.IcosahedronGeometry(.12,0),cf.skin,d*.5,-.04,0); e.scale.set(.5,1,.8); head.add(e); });
  // 이목구비: 눈 두 개와 코 하나. 모자·머리카락 아랫단(y≈.14)보다 확실히 아래에 둔다
  [-.17,.17].forEach(function(x){ head.add(mesh(new THREE.IcosahedronGeometry(.055,0),0x2b2b36,x,-.03,.465)); });
  var nose=mesh(new THREE.ConeGeometry(.06,.15,4),0xdf8d7c,0,-.13,.5); nose.rotation.x=PI/2; head.add(nose);
  var h=cf.hat, c=cf.hc;
  function cap(col,polar,r){ head.add(mesh(new THREE.SphereGeometry(r||.56,8,6,0,TAU,0,PI*polar),col,0,0,0)); }
  if(h==='beanie'){ cap(c,.42); var rg=mesh(new THREE.TorusGeometry(.53,.075,5,9),0xf6e6de,0,.15,0); rg.rotation.x=PI/2; head.add(rg); head.add(mesh(new THREE.IcosahedronGeometry(.14,0),0xffffff,0,.6,0)); }
  if(h==='bun'){ cap(c,.43); head.add(mesh(new THREE.IcosahedronGeometry(.2,0),c,0,.48,-.3)); var sc2=mesh(new THREE.TorusGeometry(.4,.1,5,10),0xffd2e2,0,3.3,0); sc2.rotation.x=PI/2; body.add(sc2); [-1,1].forEach(function(d){ head.add(mesh(new THREE.BoxGeometry(.12,.36,.3),c,d*.47,-.02,-.1)); }); }
  if(h==='muff'){ cap(cf.hair,.43); var bd=mesh(new THREE.TorusGeometry(.6,.04,4,12,PI),0x3a3550,0,0,0); head.add(bd); [-1,1].forEach(function(d){ var e=mesh(new THREE.CylinderGeometry(.19,.19,.14,10),c,d*.58,0,0); e.rotation.z=PI/2; head.add(e); }); }
  if(h==='bear'){ cap(c,.44); [-1,1].forEach(function(d){ head.add(mesh(new THREE.IcosahedronGeometry(.17,0),c,d*.38,.5,0)); head.add(mesh(new THREE.IcosahedronGeometry(.09,0),0xf3c9a5,d*.38,.5,.1)); }); }
  if(h==='beret'){ cap(cf.hair,.43); [-1,1].forEach(function(d){ head.add(mesh(new THREE.BoxGeometry(.14,.55,.3),cf.hair,d*.49,-.17,-.06)); }); head.add(mesh(new THREE.BoxGeometry(.78,.55,.2),cf.hair,0,-.15,-.4)); var br=mesh(new THREE.CylinderGeometry(.5,.45,.16,10),c,.08,.5,0); br.rotation.z=-.25; head.add(br); head.add(mesh(new THREE.IcosahedronGeometry(.06,0),c,.05,.62,0)); }
  if(h==='stache'){ cap(c,.4); [-1,1].forEach(function(d){ head.add(mesh(new THREE.IcosahedronGeometry(.13,0),c,d*.5,.04,0)); [-1,1].forEach(function(dd){ var m=mesh(new THREE.BoxGeometry(.24,.09,.1),c,d*.13,-.23,.48); m.rotation.z=d*-.25; head.add(m); }); }); }
  g.scale.setScalar(cf.s);
  g.userData={legL:legL,legR:legR,armL:armL,armR:armR,body:body,head:head};
  return g;
}
function spawnPerson(c){
  if(person){ shopGroup.remove(person.grp); person=null; }
  var grp=makePerson(c.key);
  var from=new THREE.Vector3(DOOR_X,0,-5.0), to=new THREE.Vector3(.3,0,.5);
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
    person.idle+=dt; u.body.position.y=Math.sin(person.idle*2.4)*.03; u.armR.rotation.z=.3+Math.sin(person.idle*2)*.04;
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
function inShop(on){ shopGroup.visible=on; flakes.visible=!on; scene.fog.near=on?80:38; scene.fog.far=on?200:90; renderer.toneMappingExposure=on?.68:.92; }
function enterShop(c){
  buildShop(); inShop(true); setSelected(null); state.arrived=false;
  cam.az=0; cam.pol=1.5; cam.rad=7.6; cam.target.set(SX,2.5,-1.6); updateCamera();
  spawnPerson(c);
}
function leaveShop(){ if(person){ shopGroup.remove(person.grp); person=null; } inShop(false); $('shopUi').style.display='none'; startRoll(); }

